// In-memory deck cache. Cards must be instant during a run, so the deck
// is pre-built on the server and refreshed on an interval — the game
// never waits on the CoinGecko API mid-play. A disk copy survives server
// restarts so the first request after a reboot is not a full rebuild.
//
// Cold-start rule (the fix for "the game takes forever to appear"):
// a request NEVER waits for a cook while anything servable exists.
// Priority: fresh in-memory deck -> disk deck (local/dev convenience)
// -> the bundled warm photo (.deck-warm.json — a real engine-built
// deck snapshot shipped with the repo, outcomes included, so reveals
// work from the very first card). A stale deck is served instantly
// while ONE background refresh re-cooks; the deck route keeps that
// refresh alive with next/server `after()` on serverless, where the
// gitignored .deck-cache.json does not exist and the old code made
// the first visitor wait for the full ~60-90s cook.

import { buildDeck, loadDiskDeck } from "./buildDeck";
import type { Deck } from "./types";
import warmSeedJson from "../../../.deck-warm.json";

const warmSeed = warmSeedJson as unknown as Deck;

let cached: Deck | null = null;
let building: Promise<Deck> | null = null;

function refreshMs(): number {
  const minutes = Number(process.env.DECK_REFRESH_MINUTES ?? 60);
  return (Number.isFinite(minutes) && minutes > 0 ? minutes : 60) * 60_000;
}

function fresh(deck: Deck): boolean {
  return Date.now() - deck.builtAt * 1000 < refreshMs();
}

function kickRefresh(): void {
  if (building) return;
  building = (async () => {
    const deck = await buildDeck();
    if (deck.cards.length > 0) cached = deck;
    return cached ?? deck;
  })().finally(() => {
    building = null;
  });
  // The background path must never surface an unhandled rejection —
  // but a failed cook leaves a trace in the server log, not silence.
  building.catch((err) => {
    console.error("[deck] background refresh failed:", err);
  });
}

/** The in-flight background cook, if any. Route handlers hand it to
    `after()` so a serverless function stays alive until it lands and
    the next request on the instance serves the fresh deck. */
export function pendingRefresh(): Promise<Deck> | null {
  return building;
}

export async function getDeck(): Promise<Deck> {
  if (cached && fresh(cached)) return cached;
  if (!cached) {
    const disk = await loadDiskDeck();
    if (disk) cached = disk;
    else if (warmSeed.cards.length > 0) cached = warmSeed;
  }
  if (cached) {
    if (!fresh(cached)) kickRefresh(); // serve now, cook behind
    return cached;
  }
  // Nothing servable at all (no disk deck, empty seed): cook
  // synchronously rather than deal an empty table.
  kickRefresh();
  return building as Promise<Deck>;
}
