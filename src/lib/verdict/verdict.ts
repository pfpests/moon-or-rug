// SWARM VERDICT — the council engine (server only).
//
// Paste a Solana token address and the ten pests vote BUY or SELL, each
// from its own DECLARED rule (see pests.ts) computed on real CoinGecko
// Pro data. A pest whose signal has no data votes NO_DATA and says so —
// no invented figures, ever. The analytics block and the why-buy /
// why-sell columns are generated from the same numbers the votes used.

import {
  poolOhlcv,
  tokenInfo,
  tokenPools,
  topHolders,
  trendingPools,
  baseTokenAddress,
  type CgPool,
} from "../cg";
import type { PestVote, VerdictReport } from "./pests";

import { fmtAge, fmtPct, fmtUsd } from "../format";

export { fmtAge, fmtPct, fmtUsd };

const num = (v: string | null | undefined): number | null => {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const noData = (pestId: string, why: string): PestVote => ({
  pestId,
  vote: "NO_DATA",
  figure: "",
  reason: why,
});

export async function buildVerdict(tokenAddress: string): Promise<VerdictReport> {
  const [info, pools] = await Promise.all([
    tokenInfo(tokenAddress),
    tokenPools(tokenAddress),
  ]);
  if (!info || pools.length === 0) {
    throw new Error("Token not found on Solana pools");
  }
  const main = [...pools].sort(
    (a, b) =>
      Number(b.attributes.reserve_in_usd ?? 0) -
      Number(a.attributes.reserve_in_usd ?? 0),
  )[0];
  const a = main.attributes;

  const [hourly, daily, holders, trending] = await Promise.all([
    poolOhlcv(main.attributes.address, "hour", 100).catch(() => [] as number[][]),
    poolOhlcv(main.attributes.address, "day", 10).catch(() => [] as number[][]),
    topHolders(tokenAddress),
    trendingPools().catch(() => null),
  ]);

  const priceUsd = num(info.price_usd) ?? num(a.base_token_price_usd);
  const change24hPct = num(a.price_change_percentage?.h24);
  const liquidityUsd = num(a.reserve_in_usd);
  const volume24hUsd = num(info.volume_usd?.h24) ?? num(a.volume_usd?.h24);
  const fdvUsd = num(info.fdv_usd) ?? num(a.fdv_usd);
  const marketCapUsd = num(info.market_cap_usd) ?? num(a.market_cap_usd);
  const tx24 = a.transactions?.h24;
  const createdMs = a.pool_created_at ? Date.parse(a.pool_created_at) : null;
  const poolAgeHours = createdMs ? (Date.now() - createdMs) / 3_600_000 : null;

  // Top-10 holder concentration, excluding the pool's own LP wallet.
  let top10Pct: number | null = null;
  if (holders && holders.length > 0) {
    top10Pct = holders
      .slice(0, 10)
      .filter((h) => (h.label ?? "").toUpperCase() !== "LP")
      .reduce((s, h) => s + (h.percentage ?? 0), 0);
  }

  const votes: PestVote[] = [];
  const push = (v: PestVote) => votes.push(v);

  // FIB — momentum (24h price change of the main pool)
  if (change24hPct == null) push(noData("fib", "No 24h price move on record."));
  else
    push({
      pestId: "fib",
      vote: change24hPct >= 0 ? "BUY" : "SELL",
      figure: fmtPct(change24hPct),
      reason:
        change24hPct >= 0
          ? `Up ${fmtPct(change24hPct)} in 24h — momentum is green, FIB rides it.`
          : `Down ${fmtPct(change24hPct)} in 24h — FIB doesn't catch falling knives.`,
    });

  // JACK — holder concentration (top 10, ex-LP)
  if (top10Pct == null) push(noData("jack", "Holder data didn't come back for this token."));
  else
    push({
      pestId: "jack",
      vote: top10Pct <= 30 ? "BUY" : "SELL",
      figure: `${top10Pct.toFixed(1)}% in top 10`,
      reason:
        top10Pct <= 30
          ? `Top 10 wallets hold ${top10Pct.toFixed(1)}% — spread out enough for JACK.`
          : `Top 10 wallets hold ${top10Pct.toFixed(1)}% — a few hands could pull this rug.`,
    });

  // SKEETER — sell pressure (buys vs sells, 24h, main pool)
  if (!tx24) push(noData("skeeter", "No trade counts on record for the main pool."));
  else {
    const sell = tx24.sells > tx24.buys;
    push({
      pestId: "skeeter",
      vote: sell ? "SELL" : "BUY",
      figure: `${tx24.buys} buys · ${tx24.sells} sells`,
      reason: sell
        ? `${tx24.sells} sells against ${tx24.buys} buys in 24h — the exits are busier than the doors in.`
        : `${tx24.buys} buys against ${tx24.sells} sells in 24h — buyers are still walking in.`,
    });
  }

  // GADFLY — liquidity of the main pool
  if (liquidityUsd == null) push(noData("gadfly", "No liquidity figure on record."));
  else
    push({
      pestId: "gadfly",
      vote: liquidityUsd >= 50_000 ? "BUY" : "SELL",
      figure: fmtUsd(liquidityUsd),
      reason:
        liquidityUsd >= 50_000
          ? `${fmtUsd(liquidityUsd)} parked in the pool — you can actually leave when you want.`
          : `Only ${fmtUsd(liquidityUsd)} in the pool — try selling size into that and watch the price fall.`,
    });

  // VESPA — volatility (mean hourly range, last 24 candles)
  const last24 = hourly.slice(-24);
  if (last24.length < 12) push(noData("vespa", "Not enough hourly candles to measure the swings."));
  else {
    const vol =
      last24.reduce((s, c) => s + (c[4] > 0 ? (c[2] - c[3]) / c[4] : 0), 0) /
      last24.length;
    const pct = vol * 100;
    push({
      pestId: "vespa",
      vote: pct <= 8 ? "BUY" : "SELL",
      figure: `${pct.toFixed(1)}% hourly swing`,
      reason:
        pct <= 8
          ? `Average hourly swing is ${pct.toFixed(1)}% — lively, not lethal. VESPA approves.`
          : `Average hourly swing is ${pct.toFixed(1)}% — that's a rollercoaster wearing a token costume.`,
    });
  }

  // DROS — pool age
  if (poolAgeHours == null) push(noData("dros", "The pool's birthday isn't on record."));
  else
    push({
      pestId: "dros",
      vote: poolAgeHours >= 72 ? "BUY" : "SELL",
      figure: fmtAge(poolAgeHours),
      reason:
        poolAgeHours >= 72
          ? `The pool is ${fmtAge(poolAgeHours)} old — it survived the newborn phase.`
          : `The pool is only ${fmtAge(poolAgeHours)} old — DROS waits for day three, always.`,
    });

  // MAGPIE — the crowd (CoinGecko trending Solana pools)
  if (!trending) push(noData("magpie", "The trending list didn't load."));
  else {
    const inTrending = trending.pools.some(
      (p: CgPool) => baseTokenAddress(p) === tokenAddress,
    );
    if (!inTrending) push(noData("magpie", "Not on CoinGecko's trending Solana pools right now."));
    else
      push({
        pestId: "magpie",
        vote: (change24hPct ?? 0) >= 0 ? "BUY" : "SELL",
        figure: "Trending on CoinGecko",
        reason:
          (change24hPct ?? 0) >= 0
            ? "It's on the trending list and still rising — the crowd found something shiny."
            : "It's trending but falling — the crowd is dropping the shiny thing. MAGPIE flies.",
      });
  }

  // HOVER — trend vs 7-day average of daily closes
  const dailyCloses = daily.map((c) => c[4]).filter((v) => v > 0);
  if (priceUsd == null || dailyCloses.length < 4)
    push(noData("hover", "Not enough daily history to draw the 7-day line."));
  else {
    const prev7 = dailyCloses.slice(-8, -1);
    const mean = prev7.reduce((s, v) => s + v, 0) / prev7.length;
    const above = priceUsd >= mean;
    const diffPct = mean > 0 ? (priceUsd / mean - 1) * 100 : 0;
    push({
      pestId: "hover",
      vote: above ? "BUY" : "SELL",
      figure: `${fmtPct(diffPct)} vs 7-day avg`,
      reason: above
        ? `Price sits ${fmtPct(diffPct)} above its 7-day average — the trend breathes easy.`
        : `Price sits ${fmtPct(diffPct)} against its 7-day average — drifting below its own line.`,
    });
  }

  // MIDGE — turnover (24h volume vs market size)
  const size = marketCapUsd ?? fdvUsd;
  if (volume24hUsd == null || size == null || size <= 0)
    push(noData("midge", "Volume or market size missing — no ratio, no vote."));
  else {
    const ratio = volume24hUsd / size;
    push({
      pestId: "midge",
      vote: ratio >= 0.25 ? "BUY" : "SELL",
      figure: `${(ratio * 100).toFixed(0)}% of size traded`,
      reason:
        ratio >= 0.25
          ? `${(ratio * 100).toFixed(0)}% of the token's size changed hands in 24h — people care.`
          : `Only ${(ratio * 100).toFixed(0)}% of its size traded in 24h — a ghost town with a price tag.`,
    });
  }

  // CICADA — volume burst (last 24h of hourly volume vs the 24h before)
  if (hourly.length < 40) push(noData("cicada", "Not enough hourly history to compare the noise."));
  else {
    const recent = hourly.slice(-24).reduce((s, c) => s + (c[5] ?? 0), 0);
    const prior = hourly.slice(-48, -24).reduce((s, c) => s + (c[5] ?? 0), 0);
    if (prior <= 0) push(noData("cicada", "Yesterday was silent — no baseline to compare."));
    else {
      const ratio = recent / prior;
      push({
        pestId: "cicada",
        vote: ratio >= 1 ? "BUY" : "SELL",
        figure: `${ratio.toFixed(2)}× yesterday's volume`,
        reason:
          ratio >= 1
            ? `Trading noise is ${ratio.toFixed(2)}× yesterday's — CICADA hears a crowd gathering.`
            : `Trading noise fell to ${ratio.toFixed(2)}× yesterday's — the song is fading.`,
      });
    }
  }

  const buy = votes.filter((v) => v.vote === "BUY").length;
  const sell = votes.filter((v) => v.vote === "SELL").length;
  const noDataCount = votes.filter((v) => v.vote === "NO_DATA").length;

  let verdict: VerdictReport["verdict"] = "NO_CALL";
  let verdictLine = "";
  if (buy + sell < 4) {
    verdictLine = `Only ${buy + sell} of the ten pests had real data to vote on. The council won't call what it can't see.`;
  } else if (buy > sell) {
    verdict = "BUY";
    verdictLine = `The council leans in, ${buy} to ${sell}. Not a promise — a read, with every number on the table.`;
  } else if (sell > buy) {
    verdict = "SELL";
    verdictLine = `The council steps back, ${sell} to ${buy}. The numbers below are the whole argument.`;
  } else {
    verdictLine = `Dead heat, ${buy} to ${sell}. When the swarm splits like this, the honest answer is: not yet.`;
  }

  const flags: string[] = [];
  if (poolAgeHours != null && poolAgeHours < 24) flags.push("Pool under a day old");
  if (liquidityUsd != null && liquidityUsd < 25_000) flags.push("Thin liquidity");
  if (top10Pct != null && top10Pct > 30) flags.push("Top 10 hold over 30%");
  if (change24hPct != null && change24hPct <= -30) flags.push("Down 30%+ in 24h");

  const byPest = new Map(votes.map((v) => [v.pestId, v]));
  const whyBuy = votes.filter((v) => v.vote === "BUY").map((v) => v.reason);
  const whySell = votes.filter((v) => v.vote === "SELL").map((v) => v.reason);
  void byPest;

  return {
    analytics: {
      tokenAddress,
      name: info.name,
      symbol: info.symbol,
      imageUrl: info.image_url,
      priceUsd,
      change24hPct,
      fdvUsd,
      marketCapUsd,
      liquidityUsd,
      volume24hUsd,
      poolAgeHours,
      buys24h: tx24?.buys ?? null,
      sells24h: tx24?.sells ?? null,
      top10HoldersPct: top10Pct,
      spark: hourly.slice(-48).map((c) => c[4]),
      flags,
      fetchedAt: Math.floor(Date.now() / 1000),
    },
    votes,
    tally: { buy, sell, noData: noDataCount },
    verdict,
    verdictLine,
    whyBuy,
    whySell,
  };
}
