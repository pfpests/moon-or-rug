/**
 * The dictionary contract + the English master. Every locale file
 * implements Dict in full — a missing key is a type error, not a
 * silent English fallback. MOON, RUG, BUY, SELL and the pest names
 * are brand/trading terms and are never translated (they live in the
 * components, not in these dictionaries).
 */
export interface Dict {
  navPlay: string;
  navVerdict: string;
  navRadar: string;
  footerLine: string;
  bridgeTitle: string;
  bridgeBody: string;
  bridgeEnter: string;
  bridgeArcade: string;
  footerHome: string;
  canvasHome: string;
  // — the game: intro / loading / error —
  introTape: string;
  introBody: string;
  introPlay: string;
  introMeta: (deckSize: number, cooked: string) => string;
  introVerdictBody: string;
  introRadarBody: string;
  loadingTitle: string;
  loadingSub: string;
  loadingFreeze: string;
  loadingShuffle: string;
  errDeckTitle: string;
  errDeckBody: string;
  tryAgain: string;
  // — the game: HUD —
  hudScore: string;
  hudStreak: string;
  // — the game: the card —
  frozen: string;
  speechCalm: string;
  speechWild: string;
  speechMid: string;
  speechPanic: string;
  precision: (vol: string, age: string, swing: string) => string;
  // — the game: the reveal —
  happenedNext: string;
  closedAt: (stamp: string) => string;
  revCalledMoon: string;
  revCalledRug: string;
  revTimeoutLine: string;
  revMissedMoon: string;
  revMissedRug: string;
  sparkRealNext: string;
  photoL: string;
  itDidL: string;
  worstDipL: string;
  nextToken: string;
  revealPoints: (total: number, base: number, speed: number, streakBonus: number) => string;
  revealNoPoints: string;
  // — the game: run over / receipt / share —
  runOver: string;
  statBestStreak: string;
  statCalled: string;
  scoreBuilt: (correct: number, base: number, basePts: number, speedPts: number, streakPts: number) => string;
  firstRugLine: (n: number) => string;
  receipt: string;
  receiptCalled: (n: number) => string;
  speedBonusL: string;
  streakBonusL: string;
  totalL: string;
  againBtn: string;
  shareBtn: string;
  downloadBtn: string;
  fmtWide: string;
  fmtSquare: string;
  fmtStory: string;
  copyBtn: string;
  copiedNote: string;
  verdictLink: string;
  shareText: (called: number, total: number, bestStreak: number) => string;
  cardMyScore: string;
  cardDare: string;
  canvasMeta: (bestStreak: number, correct: number, answered: number) => string;
  canvasFirstRug: (n: number) => string;
  canvasFooter: string;
  // — the run story (verdict-card phrase, from the run's real facts) —
  storyFlawless: string;
  storyFuse: string;
  storyRuggedHard: string;
  storyTooCareful: string;
  storyNoseForming: string;
  storyTraining: string;
  storyRuggedAgain: string;
  storyRough: string;
  // — age units —
  ageD: string;
  ageH: string;
  ageM: string;
  justNow: string;
  // — verdict page chrome —
  verdictTape: string;
  verdictBody: string;
  pastePlaceholder: string;
  conveneBtn: string;
  verdictLoading: string;
  errInvalid: string;
  errNoData: string;
  errGeneric: string;
  councilVoted: string;
  noData: string;
  actaHeading: string;
  snapshotL: string;
  sparkCaption: string;
  whyBuy: string;
  whySell: string;
  verdictFooter: string;
  shrugLine: string;
  recordTitle: string;
  dataPulled: (time: string) => string;
  sparkHours: string;
  statPrice: string;
  statMove24: string;
  statLiquidity: string;
  statLiquidityShort: string;
  statVolume24: string;
  statFdv: string;
  statPoolAge: string;
  statBuysSells: string;
  statTop10: string;
  nobodyCase: string;
  rulesTitle: string;
  // — radar page chrome —
  radarBody: string;
  radarCheckBtn: string;
  radarLoading: string;
  radarHeading: string;
  radarCleared: string;
  radarWalkAway: string;
  radarMixed: string;
  passedL: string;
  failedL: string;
  tryCouncil: string;
}

export const en: Dict = {
  navPlay: "Play",
  navVerdict: "Verdict",
  navRadar: "Radar",
  footerLine: "Real onchain data by CoinGecko · every figure on this page came from a live API call · not financial advice — a game and a lens, not a crystal ball.",
  bridgeTitle: "this is just one corner of the swarm",
  bridgeBody: "Games, an arcade, a council of pests and a lot more noise onchain. The nest is bigger than this game — come see the whole wall.",
  bridgeEnter: "Enter pfpests.xyz",
  bridgeArcade: "SWARM ARCADE · 20 swarm games",
  footerHome: "the whole swarm lives at pfpests.xyz",
  canvasHome: "the swarm lives at pfpests.xyz",
  introTape: "smell it before it rugs you!",
  introBody:
    "Every card is a real Solana token, frozen exactly as it looked a day or a few ago. Read the creature — the puddle it stands in, the beard it grew, the fuse on its head — and call what the next 24 hours did to it, before the fuse burns out. Then we show you if you were right.",
  introPlay: "▶ Play a run",
  introMeta: (n, cooked) =>
    `${n} real tokens in the deck${cooked ? ` · cooked ${cooked}` : ""} · 3 lives · the fuse gets shorter as your streak grows`,
  introVerdictBody:
    "Paste any Solana contract and the ten pests vote BUY or SELL, numbers on the table.",
  introRadarBody: "The quick plain-language check before you buy a token. Same data, no game.",
  loadingTitle: "The swarm is sniffing tokens…",
  loadingSub:
    "freezing real Solana pools at their photo moment, checking what the next 24 hours did — no shortcuts, no fake cards",
  loadingFreeze: "Freezing the photo moment…",
  loadingShuffle: "Shuffling real memecoins…",
  errDeckTitle: "The deck didn't load.",
  errDeckBody:
    "The server builds the deck from live CoinGecko data, and right now it can't reach it. The creature shrugs — we'd rather serve nothing than serve fake cards.",
  tryAgain: "Try again",
  hudScore: "SCORE",
  hudStreak: "STREAK",
  frozen: "FROZEN",
  speechCalm: "Take your time. Smell me.",
  speechWild: "I don't feel so good…",
  speechMid: "The fuse is literally burning, friend.",
  speechPanic: "CALL IT. CALL IT NOW.",
  precision: (vol, age, swing) =>
    `vol ${vol} the day before · pool born ${age} ago · swing ${swing}/h`,
  happenedNext: "WHAT HAPPENED NEXT",
  closedAt: (stamp) => `closed ${stamp}`,
  revCalledMoon: "You called it. It flew.",
  revCalledRug: "You smelled it. The rug pulled.",
  revTimeoutLine: "The fuse ran out — and here's what it did.",
  revMissedMoon: "It flew without you. The calm ones do that.",
  revMissedRug: "It rugged. The clues were sweating for a reason.",
  sparkRealNext: "the real next 24 hours, hour by hour",
  photoL: "photo",
  itDidL: "IT DID",
  worstDipL: "WORST DIP ON THE WAY",
  nextToken: "Next token →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} points · ${base} base + ${speed} speed + ${sb} streak`,
  revealNoPoints: "No points — a life burns.",
  runOver: "RUN OVER",
  statBestStreak: "BEST STREAK",
  statCalled: "CALLED",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `how the score is built: ${c} right × ${base} base = ${bp} · speed +${sp} · streak +${stp}`,
  firstRugLine: (n) => `First rug smelled on card ${n}. The nose remembers.`,
  receipt: "RUN RECEIPT",
  receiptCalled: (n) => `${n} called right × 100`,
  speedBonusL: "speed bonus",
  streakBonusL: "streak bonus",
  totalL: "TOTAL",
  againBtn: "One more run",
  shareBtn: "Share my run",
  downloadBtn: "Download my verdict card (PNG)",
  fmtWide: "Wide",
  fmtSquare: "Square 1:1",
  fmtStory: "Story 9:16",
  copyBtn: "Copy text",
  copiedNote: "Copied — paste it anywhere.",
  verdictLink: "Now check a real token with the Swarm Verdict →",
  shareText: (c, t, s) =>
    `I called ${c} of ${t} · best streak ${s}× · the swarm is watching 👁 Play MOON OR RUG`,
  cardMyScore: "MY SWARM SCORE",
  cardDare: "Think you can call it?",
  canvasMeta: (bs, c, a) => `best streak ${bs}× · called ${c} of ${a}`,
  canvasFirstRug: (n) => `first rug smelled on card ${n}`,
  canvasFooter: "real Solana tokens · data by CoinGecko · a PFP swarm game",
  storyFlawless: "The rugs never stood a chance.",
  storyFuse: "The fuse doesn't wait — and neither did the tokens.",
  storyRuggedHard: "Rugged hard — and the nose remembers every one.",
  storyTooCareful: "Too careful. The moons flew without you.",
  storyNoseForming: "A nose for rugs is forming.",
  storyTraining: "The swarm is still training this one.",
  storyRuggedAgain: "Rugged again. The nose is learning the hard way.",
  storyRough: "A rough run. The nose keeps the receipts.",
  ageD: "d",
  ageH: "h",
  ageM: "m",
  justNow: "just now",
  verdictTape: "ten pests. ten signals. one vote.",
  verdictBody:
    "Paste any Solana token contract. Ten pests read ten different signals — real CoinGecko data, fixed rules, no vibes — and vote BUY or SELL where everyone can check their numbers.",
  pastePlaceholder: "Paste a Solana token address…",
  conveneBtn: "Convene the swarm",
  verdictLoading:
    "The swarm is sniffing… pulling live pools, candles, holders and trades from CoinGecko — a few seconds.",
  errInvalid: "That doesn't look like a Solana address. Paste the token's contract address.",
  errNoData: "CoinGecko has no usable market for that token — no pool data to vote on.",
  errGeneric: "The council couldn't deliberate just now. Try again in a moment.",
  councilVoted: "THE COUNCIL HAS VOTED",
  noData: "NO DATA",
  actaHeading: "THE FULL REPORT — EVERY NUMBER BEHIND THE VOTE",
  snapshotL: "MARKET SNAPSHOT",
  sparkCaption: "PRICE · LAST 7 DAYS (HOURLY, COINGECKO)",
  whyBuy: "WHY BUY",
  whySell: "WHY SELL",
  verdictFooter:
    "Every figure on this page comes from CoinGecko at the moment you asked. Votes are the swarm's game, not financial advice.",
  shrugLine: "🤷 AN HONEST SHRUG — NO DATA, NO VOTE",
  recordTitle: "THE RECORD",
  dataPulled: (time) => `data pulled ${time} · CoinGecko`,
  sparkHours: "hourly closes, last ~48h",
  statPrice: "PRICE",
  statMove24: "24H MOVE",
  statLiquidity: "LIQUIDITY (MAIN POOL)",
  statLiquidityShort: "LIQUIDITY",
  statVolume24: "24H VOLUME",
  statFdv: "FULLY DILUTED VALUE",
  statPoolAge: "POOL AGE",
  statBuysSells: "BUYS / SELLS 24H",
  statTop10: "TOP 10 HOLDERS",
  nobodyCase: "Nobody on the council made the case. That silence is data too.",
  rulesTitle: "The council's rules (fixed, public)",
  radarBody:
    "Thinking of buying a Solana token? Paste its address and get the plain-language read the game trains you for — pool age, liquidity, and who's heading for the door.",
  radarCheckBtn: "Read this token",
  radarLoading: "Reading…",
  radarHeading: "THE SWARM'S PRE-FLIGHT CHECK",
  radarCleared: "CLEARED BY THE SWARM",
  radarWalkAway: "THE SWARM SAYS: WALK AWAY",
  radarMixed: "MIXED BAG — READ THE FAILURES",
  passedL: "PASSED",
  failedL: "FAILED",
  tryCouncil: "Put it to the full council →",
};
