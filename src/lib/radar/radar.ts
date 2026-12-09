// Moon or Rug — Radar mode.
//
// Paste a Solana token address -> plain-language live read in seconds:
// pool age, current liquidity, recent buy/sell pressure, price swings.
// Unlike game cards, Radar looks at the PRESENT, so current data
// (reserve_in_usd, transaction windows) is allowed here. Every figure
// comes from a live CoinGecko Pro call; every note cites its figure.

import { tokenInfo, tokenPools } from "../cg";
import { fmtAge, fmtPct, fmtUsd } from "../format";

export interface RadarRead {
  tokenAddress: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  poolAddress: string;
  poolAgeHours: number;
  liquidityUsd: number;
  buys24h: number;
  sells24h: number;
  change24hPct: number;
  verdict: "LOOKS CALM" | "HANDLE WITH CARE" | "SMELLS LIKE A RUG";
  notes: string[];
}

export async function readToken(tokenAddress: string): Promise<RadarRead> {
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
  const createdMs = a.pool_created_at ? Date.parse(a.pool_created_at) : Date.now();
  const poolAgeHours = Math.max(0, (Date.now() - createdMs) / 3_600_000);
  const liquidityUsd = Number(a.reserve_in_usd ?? 0);
  const tx = a.transactions?.h24 ?? { buys: 0, sells: 0 };
  const change24hPct = Number(a.price_change_percentage?.h24 ?? 0);

  const notes: string[] = [];
  let risk = 0;

  if (poolAgeHours < 24) {
    notes.push(`This pool was born ${fmtAge(poolAgeHours)} ago. Most rugs happen in the first day of a token's life.`);
    risk += 2;
  } else if (poolAgeHours < 72) {
    notes.push(`The pool is ${fmtAge(poolAgeHours)} old — past the newborn hours, not yet battle-tested.`);
    risk += 1;
  } else {
    notes.push(`The pool is ${fmtAge(poolAgeHours)} old. It has survived the phase where most tokens die.`);
  }

  if (liquidityUsd < 25_000) {
    notes.push(`Only ${fmtUsd(liquidityUsd)} sits in the pool. Selling even a modest bag would move the price hard.`);
    risk += 2;
  } else if (liquidityUsd < 100_000) {
    notes.push(`${fmtUsd(liquidityUsd)} of liquidity — workable, but big exits still splash.`);
    risk += 1;
  } else {
    notes.push(`${fmtUsd(liquidityUsd)} of liquidity in the main pool. Room to get in and out.`);
  }

  if (tx.sells > tx.buys * 1.25 && tx.sells > 20) {
    notes.push(`${tx.sells} sells vs ${tx.buys} buys in the last 24h. More people are heading for the door than coming in.`);
    risk += 2;
  } else if (tx.buys >= tx.sells) {
    notes.push(`${tx.buys} buys vs ${tx.sells} sells in the last 24h. Buyers are still showing up.`);
  } else {
    notes.push(`${tx.buys} buys vs ${tx.sells} sells in the last 24h — sellers slightly ahead.`);
    risk += 1;
  }

  notes.push(
    `Price moved ${fmtPct(change24hPct)} in the last 24h. ${change24hPct <= -30 ? "That is crash territory, not a dip." : change24hPct >= 100 ? "That is a vertical move — euphoria and gravity in the same room." : "A move, not a mania."}`,
  );
  if (change24hPct <= -30 || change24hPct >= 200) risk += 1;

  const verdict =
    risk >= 4
      ? "SMELLS LIKE A RUG"
      : risk >= 2
        ? "HANDLE WITH CARE"
        : "LOOKS CALM";

  return {
    tokenAddress,
    name: info.name,
    symbol: info.symbol,
    imageUrl: info.image_url,
    poolAddress: a.address,
    poolAgeHours,
    liquidityUsd,
    buys24h: tx.buys,
    sells24h: tx.sells,
    change24hPct,
    verdict,
    notes,
  };
}
