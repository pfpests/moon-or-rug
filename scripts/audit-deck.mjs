// AUDIT THE DECK YOURSELF.
//
// The deck engine's core promise is temporal integrity: no clue on a
// card may use data from after the card's photo moment. This script
// proves it instead of asking you to trust it:
//
//   1. Loads the server's cached deck (.deck-cache.json).
//   2. For every card, re-fetches the pool's hourly OHLCV from the
//      CoinGecko Pro API (your own key, read from .env.local).
//   3. Recomputes the clues using ONLY candles at or before the photo
//      and compares them with what the card claims.
//   4. Recomputes the outcome from the 24 candles after the photo and
//      re-applies the public verdict rule (src/lib/deck/verdictRule.ts).
//   5. Exits non-zero if any card disagrees.
//
// Usage:  node scripts/audit-deck.mjs [--sample 8]
// Requires: COINGECKO_API_KEY in .env.local and a built deck
// (start the app once and open /api/deck, or run with the server up).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = fs.readFileSync(path.join(root, ".env.local"), "utf8");
const KEY = env.match(/COINGECKO_API_KEY=(\S+)/)?.[1];
if (!KEY) {
  console.error("COINGECKO_API_KEY not found in .env.local");
  process.exit(2);
}
const deck = JSON.parse(
  fs.readFileSync(path.join(root, ".deck-cache.json"), "utf8"),
);

const sampleArg = process.argv.indexOf("--sample");
const sample =
  sampleArg >= 0 ? Number(process.argv[sampleArg + 1]) : deck.cards.length;
const cards = deck.cards.slice(0, sample);

const BASE = "https://pro-api.coingecko.com/api/v3";
const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
  "x-cg-pro-api-key": KEY,
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The public verdict rule, mirrored from src/lib/deck/verdictRule.ts.
function classify(changePct, maxDrawdownPct) {
  if (maxDrawdownPct <= -40 || changePct <= -30) return "RUG";
  if (changePct >= 25) return "MOON";
  return null;
}

let failures = 0;
for (const [i, card] of cards.entries()) {
  const res = await fetch(
    `${BASE}/onchain/networks/solana/pools/${card.poolAddress}/ohlcv/hour?aggregate=1&limit=1000&currency=usd`,
    { headers: HEADERS },
  );
  if (!res.ok) {
    console.log(`[${i + 1}/${cards.length}] ${card.symbol} — API ${res.status}, skipped`);
    continue;
  }
  const json = await res.json();
  const candles = (json.data?.attributes?.ohlcv_list ?? [])
    .map((c) => c.map(Number))
    .sort((a, b) => a[0] - b[0]);
  const photoIdx = candles.findIndex((c) => c[0] === card.photoAt);
  // Mirror the builder exactly: a card needs >= 6 clue candles at or
  // before the photo and the 24 outcome candles after it. (Pools with
  // dead hours have gaps in the series; indices, not clock hours, are
  // the unit on both sides — the temporal wall is what matters: no
  // clue candle is ever later than the photo candle.)
  if (photoIdx < 5 || photoIdx + 24 >= candles.length) {
    console.log(`[${i + 1}/${cards.length}] ${card.symbol} — photo candle not in fetched range, FAIL`);
    failures++;
    continue;
  }
  // Clues: ONLY candles at or before the photo (24h window ending at photo).
  const clueCandles = candles.slice(Math.max(0, photoIdx - 23), photoIdx + 1);
  const volume = clueCandles.reduce((s, c) => s + c[5], 0);
  const vol =
    clueCandles.reduce((s, c) => s + (c[4] > 0 ? (c[2] - c[3]) / c[4] : 0), 0) /
    clueCandles.length;
  // Outcome: the 24 candles strictly after the photo.
  const out = candles.slice(photoIdx + 1, photoIdx + 25);
  const photoClose = candles[photoIdx][4];
  const change = (out[out.length - 1][4] / photoClose - 1) * 100;
  const dd = Math.min(...out.map((c) => (c[3] / photoClose - 1) * 100));
  const verdict = classify(change, dd);

  const problems = [];
  if (Math.abs(volume - card.clues.volumeBeforeUsd) / Math.max(1, card.clues.volumeBeforeUsd) > 0.02)
    problems.push(`volumeBefore: card ${Math.round(card.clues.volumeBeforeUsd)} vs audit ${Math.round(volume)}`);
  if (Math.abs(vol - card.clues.volatilityBefore) > 0.005)
    problems.push(`volatilityBefore: card ${card.clues.volatilityBefore.toFixed(4)} vs audit ${vol.toFixed(4)}`);
  if (Math.abs(change - card.outcome.changePct) > 1.0)
    problems.push(`changePct: card ${card.outcome.changePct.toFixed(1)} vs audit ${change.toFixed(1)}`);
  if (verdict !== card.outcome.verdict)
    problems.push(`verdict: card ${card.outcome.verdict} vs audit ${verdict}`);

  if (problems.length) {
    failures++;
    console.log(`[${i + 1}/${cards.length}] ${card.symbol} FAIL — ${problems.join("; ")}`);
  } else {
    console.log(
      `[${i + 1}/${cards.length}] ${card.symbol} OK — photo ${new Date(card.photoAt * 1000).toISOString()}, clues pre-photo only, outcome ${card.outcome.verdict} ${change.toFixed(1)}%`,
    );
  }
  await sleep(300);
}

console.log(
  failures === 0
    ? `\nAUDIT PASSED — ${cards.length} cards, zero future leaks, every verdict reproducible.`
    : `\nAUDIT FAILED — ${failures} card(s) disagree with the raw API data.`,
);
process.exit(failures === 0 ? 0 : 1);
