import { NextResponse, after } from "next/server";
import { getDeck, pendingRefresh } from "@/lib/deck/cache";

// Serves the pre-built deck (without outcomes — those stay server-side
// until the reveal endpoint lands; scaffold returns the full deck shape
// minus outcome for now).
export async function GET() {
  const deck = await getDeck();
  // If this request kicked off a background re-cook (cold instance or
  // stale deck), keep the function alive until it lands so the next
  // request serves the fresh deck instead of re-cooking from zero.
  const pending = pendingRefresh();
  if (pending) {
    after(async () => {
      await pending.catch(() => undefined);
    });
  }
  return NextResponse.json({
    builtAt: deck.builtAt,
    source: deck.source,
    cards: deck.cards.map(({ outcome: _outcome, ...card }) => card),
  });
}
