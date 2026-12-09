// Unit check for the pure verdict rule (src/lib/deck/verdictRule.ts).
// Run: node scripts/check-verdict-rule.mjs
// (Node's native type stripping loads the .ts source directly.)

import { classifyOutcome, VERDICT_THRESHOLDS } from "../src/lib/deck/verdictRule.ts";

const cases = [
  // [changePct, maxDrawdownPct, expected]
  [25, 0, "MOON"],        // exactly at the MOON threshold
  [24.9, 0, null],        // just under: not a card
  [120, -39.9, "MOON"],   // huge rise, dip stayed above the rug line
  [120, -40, "RUG"],      // dip touched -40%: the rug rule wins over the rise
  [-30, -10, "RUG"],      // closed exactly at the rug close threshold
  [-29.9, -10, null],     // a bad day, but not a clear rug
  [0, -55, "RUG"],        // flat close, but it cratered on the way
  [10, -20, null],        // noise: discarded
  [-45, -60, "RUG"],      // unambiguous rug
];

let failed = 0;
for (const [chg, dd, expected] of cases) {
  const got = classifyOutcome(chg, dd);
  const ok = got === expected;
  if (!ok) failed++;
  console.log(
    `${ok ? "ok  " : "FAIL"} classify(change=${chg}, drawdown=${dd}) = ${got} (expected ${expected})`,
  );
}
console.log(`thresholds: ${JSON.stringify(VERDICT_THRESHOLDS)}`);
if (failed) {
  console.error(`${failed} case(s) failed`);
  process.exit(1);
}
console.log("verdict rule: all cases pass");
