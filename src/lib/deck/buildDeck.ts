// Moon or Rug — deck engine.
//
// The deck is built BACKWARDS in time from real CoinGecko Pro data:
//   1. Candidate Solana pools come from trending + top-by-24h-volume.
//   2. For each pool we pull hourly OHLCV (up to ~100 candles).
//   3. The "photo" is the candle 24h before the last full candle.
//      Clues are computed ONLY from candles at or before the photo
//      (anti-leak rule) plus the pool's creation timestamp.
//   4. The outcome is what the NEXT 24 hourly candles actually did.
//   5. Only cards with a CLEAR outcome survive the verdict rule.
//
// Verdict rule (public — mirrors the README, do not change silently):
//   RUG  if the worst hourly low in the outcome window is <= -40% vs the
//        photo close, OR the window closes <= -30%.
//   MOON if the window closes >= +25% and no RUG condition fired.
//   Anything else is discarded — no coin-flip cards.
//
// The deck is pre-cooked once and cached (memory + disk) so a run never
// waits on the API. Source of truth: CoinGecko Pro onchain endpoints,
// key stays server-side (see ../cg.ts).

import { promises as fs } from "node:fs";
import path from "node:path";
import {
  baseTokenAddress,
  busyPools,
  poolOhlcv,
  topPools,
  trendingPools,
  type CgPool,
  type PoolBundle,
} from "../cg";
import type { Deck, TokenCard } from "./types";
import { classifyOutcome } from "./verdictRule";

const TARGET_CARDS = 100;
const MAX_CANDIDATES = 400;
const CONCURRENCY = 4;
const DISK_CACHE = path.join(process.cwd(), ".deck-cache.json");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Candidate {
  pool: CgPool;
  bundle: PoolBundle;
}

async function gatherCandidates(): Promise<Candidate[]> {
  const bundles: PoolBundle[] = [];
  bundles.push(await trendingPools());
  for (const page of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    bundles.push(await topPools(page));
    await sleep(300);
  }
  // Transaction-count ranking is where the memecoins live.
  for (const page of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    bundles.push(await busyPools(page));
    await sleep(300);
  }
  const byToken = new Map<string, Candidate>();
  for (const bundle of bundles) {
    for (const pool of bundle.pools) {
      const token = baseTokenAddress(pool);
      if (!token) continue;
      const cand: Candidate = { pool, bundle };
      const prev = byToken.get(token);
      const vol = Number(pool.attributes.volume_usd?.h24 ?? 0);
      const prevVol = prev
        ? Number(prev.pool.attributes.volume_usd?.h24 ?? 0)
        : -1;
      if (!prev || vol > prevVol) byToken.set(token, cand);
    }
  }
  // Highest 24h volume first: those pools have the deepest candle history.
  return [...byToken.values()]
    .sort(
      (a, b) =>
        Number(b.pool.attributes.volume_usd?.h24 ?? 0) -
        Number(a.pool.attributes.volume_usd?.h24 ?? 0),
    )
    .slice(0, MAX_CANDIDATES);
}

function buildCards(cand: Candidate, candles: number[][]): TokenCard[] {
  // A card needs a photo candle, 24 outcome candles after it, and at
  // least 6 clue candles up to the photo. Scan day-sized windows back
  // across the last week of candles: most pools only had ONE wild day,
  // and the anti-leak rule holds identically for every window. A pool
  // may yield up to 2 cards — ideally one MOON and one RUG — so a single
  // token can tell both stories without repeating itself in a run.
  const clear: TokenCard[] = [];
  // Never build on the two freshest candles: the current hour is still
  // forming and the previous one still gets revised by late trades.
  // An outcome is only dealt once it is SETTLED data — that is what
  // makes every card reproducible by scripts/audit-deck.mjs.
  const last = candles.length - 3;
  // 12h steps across the last two weeks of candles: a wild day doesn't
  // care where our window boundary falls. The stamp on the card always
  // shows the photo's real date, however far back it sits.
  for (let endIdx = last; endIdx >= last - 13 * 24; endIdx -= 12) {
    const card = buildCardAt(cand, candles, endIdx);
    if (card) clear.push(card);
  }
  if (clear.length === 0) return [];
  const first = clear[0];
  const opposite = clear.find((c) => c.outcome.verdict !== first.outcome.verdict);
  return opposite ? [first, opposite] : [first];
}

function buildCardAt(
  cand: Candidate,
  candles: number[][],
  endIdx: number,
): TokenCard | null {
  const photoIdx = endIdx - 24;
  if (photoIdx < 5) return null;
  const outcomeCandles = candles.slice(photoIdx + 1, endIdx + 1);
  if (outcomeCandles.length < 24) return null;
  const photo = candles[photoIdx];
  const clueCandles = candles.slice(Math.max(0, photoIdx - 23), photoIdx + 1);
  if (clueCandles.length < 6) return null;

  const photoClose = photo[4];
  if (!photoClose || photoClose <= 0) return null;
  const endClose = outcomeCandles[outcomeCandles.length - 1][4];
  const changePct = (endClose / photoClose - 1) * 100;
  let maxDrawdownPct = 0;
  for (const c of outcomeCandles) {
    const dd = (c[3] / photoClose - 1) * 100;
    if (dd < maxDrawdownPct) maxDrawdownPct = dd;
  }

  const verdict = classifyOutcome(changePct, maxDrawdownPct);
  if (!verdict) return null;

  const volumeBeforeUsd = clueCandles.reduce((s, c) => s + (c[5] ?? 0), 0);
  const volatilityBefore =
    clueCandles.reduce(
      (s, c) => s + (c[4] > 0 ? (c[2] - c[3]) / c[4] : 0),
      0,
    ) / clueCandles.length;

  const createdAt = cand.pool.attributes.pool_created_at
    ? Date.parse(cand.pool.attributes.pool_created_at) / 1000
    : null;
  const photoAt = photo[0];
  const poolAgeHours = createdAt ? Math.max(0, (photoAt - createdAt) / 3600) : 0;

  const tokenAddr = baseTokenAddress(cand.pool);
  if (!tokenAddr) return null;
  const tokenMeta = cand.bundle.tokensByAddress.get(tokenAddr);
  const symbol = tokenMeta?.symbol ?? cand.pool.attributes.name.split(" / ")[0] ?? "TOKEN";
  const name = tokenMeta?.name ?? cand.pool.attributes.name;

  return {
    id: `${cand.pool.attributes.address}@${photoAt}`,
    poolAddress: cand.pool.attributes.address,
    tokenAddress: tokenAddr,
    name,
    symbol,
    imageUrl: tokenMeta?.image_url ?? null,
    photoAt,
    clues: {
      poolAgeHours,
      volumeBeforeUsd,
      volatilityBefore,
      priceAtPhotoUsd: photoClose,
    },
    outcome: {
      verdict,
      changePct,
      maxDrawdownPct,
      priceAtEndUsd: endClose,
      spark: [photoClose, ...outcomeCandles.map((c) => c[4])],
    },
  };
}

export async function buildDeck(): Promise<Deck> {
  const candidates = await gatherCandidates();
  const cards: TokenCard[] = [];
  let cursor = 0;

  async function worker() {
    while (cursor < candidates.length && cards.length < TARGET_CARDS) {
      const cand = candidates[cursor++];
      try {
        const candles = await poolOhlcv(
          cand.pool.attributes.address,
          "hour",
          400,
        );
        cards.push(...buildCards(cand, candles));
      } catch {
        // A pool that fails to load simply never becomes a card.
      }
      await sleep(250);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  // Shuffle so MOON and RUG cards interleave unpredictably.
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  const deck: Deck = {
    builtAt: Math.floor(Date.now() / 1000),
    source: "coingecko",
    cards,
  };
  try {
    await fs.writeFile(DISK_CACHE, JSON.stringify(deck));
  } catch {
    // Disk cache is a convenience, not a requirement.
  }
  return deck;
}

export async function loadDiskDeck(): Promise<Deck | null> {
  try {
    const raw = await fs.readFile(DISK_CACHE, "utf8");
    const deck = JSON.parse(raw) as Deck;
    if (deck && Array.isArray(deck.cards) && deck.cards.length > 0) return deck;
  } catch {
    // No disk cache yet.
  }
  return null;
}
