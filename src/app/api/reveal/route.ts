import { NextResponse } from "next/server";
import { getDeck } from "@/lib/deck/cache";

// GET /api/reveal?card=<pool address>
// Outcomes live only on the server until the player commits to a call —
// the deck endpoint never ships them, so nobody can peek at the answer.
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("card");
  if (!id) {
    return NextResponse.json({ error: "Missing ?card=" }, { status: 400 });
  }
  const deck = await getDeck();
  const card = deck.cards.find((c) => c.id === id);
  if (!card) {
    return NextResponse.json({ error: "Card not in deck" }, { status: 404 });
  }
  return NextResponse.json({
    id: card.id,
    symbol: card.symbol,
    outcome: card.outcome,
    priceAtPhotoUsd: card.clues.priceAtPhotoUsd,
  });
}
