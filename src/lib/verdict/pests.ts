// The council of ten. Order is fixed (CANON order). Art is the OFFICIAL
// simple sheet of each pest, served from /characters/<id>.png — placed
// as-is in the UI, never redrawn, never substituted.

export interface PestMeta {
  id: string;
  name: string;
  signal: string;
  /** One-line declared rule, shown publicly. The vote is computed from it. */
  rule: string;
}

export const PESTS: PestMeta[] = [
  { id: "fib", name: "FIB", signal: "MOMENTUM", rule: "Rides the 24h move: green means buy, red means sell." },
  { id: "jack", name: "JACK", signal: "HOLDERS", rule: "If the top 10 wallets (minus the pool itself) hold over 30%, too few hands hold the rug." },
  { id: "skeeter", name: "SKEETER", signal: "SELL PRESSURE", rule: "Counts real buys vs sells in the last 24h. More sellers than buyers, he feeds elsewhere." },
  { id: "gadfly", name: "GADFLY", signal: "LIQUIDITY", rule: "Wants at least $50k parked in the main pool. Less than that and you can't leave when you want." },
  { id: "vespa", name: "VESPA", signal: "VOLATILITY", rule: "If the average hourly swing tops 8%, it's a rollercoaster, not an investment." },
  { id: "dros", name: "DROS", signal: "POOL AGE", rule: "Trusts pools that survived their first 3 days. Younger than that, she waits." },
  { id: "magpie", name: "MAGPIE", signal: "THE CROWD", rule: "Watches CoinGecko's trending Solana pools. Shiny and rising: in. Shiny and falling: the crowd is leaving." },
  { id: "hover", name: "HOVER", signal: "TREND", rule: "Compares price with its own 7-day average. Above the line is health, below is drift." },
  { id: "midge", name: "MIDGE", signal: "TURNOVER", rule: "24h trading volume vs market size. Under 25% changing hands means nobody cares." },
  { id: "cicada", name: "CICADA", signal: "VOLUME BURST", rule: "Compares today's trading noise with yesterday's. Louder than yesterday is a buy to her ears." },
];

export type VoteKind = "BUY" | "SELL" | "NO_DATA";

export interface PestVote {
  pestId: string;
  vote: VoteKind;
  /** The real figure the vote came from, formatted. Empty when NO_DATA. */
  figure: string;
  /** One plain-language line citing the figure. */
  reason: string;
}

export interface TokenAnalytics {
  tokenAddress: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  priceUsd: number | null;
  change24hPct: number | null;
  fdvUsd: number | null;
  marketCapUsd: number | null;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  poolAgeHours: number | null;
  buys24h: number | null;
  sells24h: number | null;
  top10HoldersPct: number | null;
  /** Hourly closes, last ~48h, for the chart. */
  spark: number[];
  flags: string[];
  fetchedAt: number;
}

export interface VerdictReport {
  analytics: TokenAnalytics;
  votes: PestVote[];
  tally: { buy: number; sell: number; noData: number };
  verdict: "BUY" | "SELL" | "NO_CALL";
  verdictLine: string;
  whyBuy: string[];
  whySell: string[];
}
