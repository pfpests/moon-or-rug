// The verdict rule — a pure function, publicly documented in the
// README, unit-checked by scripts/check-verdict-rule.mjs and audited
// against live data by scripts/audit-deck.mjs.
//
// Given ONLY the outcome window's numbers (which the player never sees
// before calling), the rule is total and deterministic:
//   RUG  if the worst hourly low is <= -40% vs the photo close,
//        OR the window closes <= -30%.
//   MOON if the window closes >= +25% and no RUG condition fired.
//   Otherwise the outcome is not clear enough to be a card at all.

export const VERDICT_THRESHOLDS = {
  rugDrawdownPct: -40,
  rugClosePct: -30,
  moonClosePct: 25,
} as const;

export type OutcomeVerdict = "MOON" | "RUG" | null;

export function classifyOutcome(
  changePct: number,
  maxDrawdownPct: number,
): OutcomeVerdict {
  if (
    maxDrawdownPct <= VERDICT_THRESHOLDS.rugDrawdownPct ||
    changePct <= VERDICT_THRESHOLDS.rugClosePct
  ) {
    return "RUG";
  }
  if (changePct >= VERDICT_THRESHOLDS.moonClosePct) {
    return "MOON";
  }
  return null;
}
