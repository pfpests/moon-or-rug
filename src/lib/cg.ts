// CoinGecko Pro API client — SERVER ONLY.
//
// The Analyst key lives in process.env.COINGECKO_API_KEY and never leaves
// the server: this module must only be imported from route handlers /
// server libs, never from client components.
//
// Cloudflare note (house lesson, verified 2026-12-08): CoinGecko sits
// behind Cloudflare, which rejects default/library user agents with a
// 403 that LOOKS like an auth failure. Always send a browser UA.

const BASE = "https://pro-api.coingecko.com/api/v3";
const BROWSER_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

export const NETWORK = "solana";

function apiKey(): string {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) throw new Error("COINGECKO_API_KEY is not set on the server");
  return key;
}

export async function cgGet<T>(path: string, attempt = 0): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      "User-Agent": BROWSER_UA,
      Accept: "application/json",
      "x-cg-pro-api-key": apiKey(),
    },
    cache: "no-store",
  });
  if (res.status === 429 && attempt < 3) {
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    return cgGet<T>(path, attempt + 1);
  }
  if (!res.ok) {
    throw new Error(`CoinGecko ${res.status} on ${path.split("?")[0]}`);
  }
  return (await res.json()) as T;
}

// ---- Shapes (only the fields we actually read) ----

export interface CgPoolAttrs {
  address: string;
  name: string;
  pool_created_at: string | null;
  base_token_price_usd: string;
  reserve_in_usd: string;
  fdv_usd: string | null;
  market_cap_usd: string | null;
  price_change_percentage: Record<string, string>;
  volume_usd: Record<string, string>;
  transactions: Record<
    string,
    { buys: number; sells: number; buyers: number; sellers: number }
  >;
}

export interface CgPool {
  id: string;
  attributes: CgPoolAttrs;
  relationships?: {
    base_token?: { data?: { id: string } };
    quote_token?: { data?: { id: string } };
  };
}

export interface CgTokenAttrs {
  address: string;
  name: string;
  symbol: string;
  image_url: string | null;
  price_usd: string | null;
  fdv_usd: string | null;
  market_cap_usd: string | null;
  total_reserve_in_usd: string | null;
  volume_usd: Record<string, string> | null;
}

interface ListResponse<T> {
  data: T[];
  included?: { id: string; attributes: CgTokenAttrs }[];
}

export interface PoolBundle {
  pools: CgPool[];
  tokensByAddress: Map<string, CgTokenAttrs>;
}

function bundle(resp: ListResponse<CgPool>): PoolBundle {
  const tokensByAddress = new Map<string, CgTokenAttrs>();
  for (const inc of resp.included ?? []) {
    const attrs = inc.attributes;
    if (attrs?.address) tokensByAddress.set(attrs.address, attrs);
  }
  return { pools: resp.data ?? [], tokensByAddress };
}

export function baseTokenAddress(pool: CgPool): string | null {
  const id = pool.relationships?.base_token?.data?.id;
  if (!id) return null;
  return id.replace(/^solana_/, "");
}

export async function trendingPools(): Promise<PoolBundle> {
  return bundle(
    await cgGet<ListResponse<CgPool>>(
      `/onchain/networks/${NETWORK}/trending_pools?include=base_token&page=1`,
    ),
  );
}

export async function topPools(page: number): Promise<PoolBundle> {
  return bundle(
    await cgGet<ListResponse<CgPool>>(
      `/onchain/networks/${NETWORK}/pools?sort=h24_volume_usd_desc&include=base_token&page=${page}`,
    ),
  );
}

export async function busyPools(page: number): Promise<PoolBundle> {
  return bundle(
    await cgGet<ListResponse<CgPool>>(
      `/onchain/networks/${NETWORK}/pools?sort=h24_tx_count_desc&include=base_token&page=${page}`,
    ),
  );
}

/** Hourly OHLCV, ascending by timestamp: [ts, o, h, l, c, volumeUsd]. */
export async function poolOhlcv(
  poolAddress: string,
  timeframe: "hour" | "day",
  limit: number,
): Promise<number[][]> {
  const resp = await cgGet<{
    data: { attributes: { ohlcv_list: number[][] } };
  }>(
    `/onchain/networks/${NETWORK}/pools/${poolAddress}/ohlcv/${timeframe}?aggregate=1&limit=${limit}&currency=usd`,
  );
  const list = resp.data?.attributes?.ohlcv_list ?? [];
  return [...list].sort((a, b) => a[0] - b[0]);
}

export async function tokenInfo(
  tokenAddress: string,
): Promise<CgTokenAttrs | null> {
  const resp = await cgGet<{ data: { attributes: CgTokenAttrs } }>(
    `/onchain/networks/${NETWORK}/tokens/${tokenAddress}`,
  );
  return resp.data?.attributes ?? null;
}

export async function tokenPools(tokenAddress: string): Promise<CgPool[]> {
  const resp = await cgGet<ListResponse<CgPool>>(
    `/onchain/networks/${NETWORK}/tokens/${tokenAddress}/pools?page=1`,
  );
  return resp.data ?? [];
}

export interface TopHolder {
  rank: number;
  label: string | null;
  percentage: number;
}

export async function topHolders(
  tokenAddress: string,
): Promise<TopHolder[] | null> {
  try {
    const resp = await cgGet<{
      data: {
        attributes: {
          holders: { rank: number; label: string | null; percentage: string | number }[];
        };
      };
    }>(`/onchain/networks/${NETWORK}/tokens/${tokenAddress}/top_holders`);
    const holders = resp.data?.attributes?.holders;
    if (!holders) return null;
    // The API ships percentage as a string — normalize before any math.
    return holders.map((h) => ({
      rank: h.rank,
      label: h.label,
      percentage: Number(h.percentage),
    }));
  } catch {
    return null;
  }
}

/** Symbols (uppercase) currently in CoinGecko's classic trending search. */
export async function trendingSearchSymbols(): Promise<Set<string>> {
  const resp = await cgGet<{
    coins: { item: { symbol: string } }[];
  }>("/search/trending");
  return new Set((resp.coins ?? []).map((c) => c.item.symbol.toUpperCase()));
}
