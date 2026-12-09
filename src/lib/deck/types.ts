// Moon or Rug — deck types.
//
// TEMPORAL WALL (the deck engine's core guarantee):
// A card is two sealed compartments. CardClues is the PHOTO — everything
// in it is computed exclusively from data that existed at or before
// photoAt. CardOutcome is the FUTURE relative to the photo — it lives
// only on the server, is never shipped by /api/deck, and is released
// per-card by /api/reveal only after the player commits to a call.
// scripts/audit-deck.mjs re-derives both compartments from the raw API
// and fails if any clue disagrees with the pre-photo candles.

export type Outcome = "MOON" | "RUG";

export interface CardClues {
  /** Pool age in hours at photo time (from pool_created_at). */
  poolAgeHours: number;
  /** Total hourly volume (USD) in the 24h BEFORE the photo — size of the "puddle". */
  volumeBeforeUsd: number;
  /** Volatility before the photo: mean hourly (high-low)/close over the prior 24h, 0..1. */
  volatilityBefore: number;
  /** Price (USD) at photo time. Hidden from the player until the reveal. */
  priceAtPhotoUsd: number;
}

export interface CardOutcome {
  verdict: Outcome;
  /** % price change from photo to +24h. */
  changePct: number;
  /** Worst % drawdown at any hourly candle inside the outcome window. */
  maxDrawdownPct: number;
  /** Price at the end of the outcome window (USD). */
  priceAtEndUsd: number;
  /** Closes for the mini-chart: photo close first, then each outcome hour. */
  spark: number[];
}

export interface TokenCard {
  id: string; // pool address
  poolAddress: string;
  tokenAddress: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  /** Unix seconds of the photo moment (T-24h relative to deck build). */
  photoAt: number;
  clues: CardClues;
  outcome: CardOutcome;
}

export interface Deck {
  builtAt: number; // unix seconds
  source: "geckoterminal" | "coingecko";
  cards: TokenCard[];
}

/** What the client is allowed to see before the reveal. */
export type PublicCard = Omit<TokenCard, "outcome">;
