import { NextResponse } from "next/server";
import { buildVerdict } from "@/lib/verdict/verdict";

// GET /api/verdict?token=<solana token address>
// SWARM VERDICT: the council of ten votes on real CoinGecko Pro data.
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim();
  if (!token || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(token)) {
    return NextResponse.json(
      { error: "That doesn't look like a Solana token address." },
      { status: 400 },
    );
  }
  try {
    const report = await buildVerdict(token);
    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "We couldn't find that token on Solana pools. Check the address and try again." },
      { status: 404 },
    );
  }
}
