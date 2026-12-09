![MOON OR RUG — the token creature on its rug, between its MOON and RUG fates](docs/banner-hero.png)

# MOON OR RUG

**Smell the rug before it pulls.** A 60-second game about the only skill memecoin trading really tests: calling what happens *next*, with only what was knowable *then*.

<p align="center">
  <a href="https://moonorrug.pfpests.xyz"><strong>▶ &nbsp;PLAY IT LIVE&nbsp; — &nbsp;https://moonorrug.pfpests.xyz</strong></a>
</p>

<p align="center">
  <img alt="Data: CoinGecko API" src="https://img.shields.io/badge/Data-CoinGecko_API-8DC63F?style=flat-square">
  <img alt="Chain: Solana" src="https://img.shields.io/badge/Chain-Solana-9945FF?style=flat-square">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square">
  <img alt="17 languages" src="https://img.shields.io/badge/Languages-17-FF2E9A?style=flat-square">
  <img alt="Deck audited — zero future leaks" src="https://img.shields.io/badge/Deck-audited_·_zero_future_leaks-C8FF1F?style=flat-square">
</p>

A **PFP SWARM** game ([pfpests.xyz](https://pfpests.xyz)), built by TIDElabs for the **Superteam Earn "Long Tail" Hackathon (CoinGecko × Solana)** — Consumer Apps track. Everything in this repo was built during the hackathon window (from 1 December 2026). Not financial advice — a game, not a crystal ball.

---

## What is this?

Every card is a **real Solana memecoin, frozen at a moment in its past**. You see only the clues that existed at that moment — and you call it: **MOON** or **RUG**, against a burning fuse. Then the game shows you what the token actually did in the 24 hours that followed, draws its real chart under the reveal, and scores you on accuracy, streak and speed.

Three lives. One deck of real tokens. No fake cards, no invented data: every figure on every screen came from a live CoinGecko API call.

## How it works — the deck engine

The game's core guarantee is **temporal integrity**: a card can never leak the future into its clues.

```
        CLUES (the photo)           OUTCOME (sealed)
   ─────────────────────┬──────────────────────────────┬───────► time
   24 hourly candles    │  photo candle          24 hourly candles
   ending at the photo  │  (stamped on card)     after the photo
   volume · volatility  │                        change · worst dip
```

1. **Candidates** — Solana pools from CoinGecko: trending pools, top pools by 24h volume, most-transacted pools (paginated, de-duplicated by token, main pool per token).
2. **Windows** — for each pool we fetch up to 400 hourly OHLCV candles and scan outcome windows backwards in 12h steps (up to ~13 days). A window is a *photo* (one candle) plus the 24 candles after it. The two freshest candles are never used: the current hour is still forming and the previous one still gets revised by late trades. **An outcome is only dealt once it is settled data.**
3. **The verdict rule (public, frozen)** — a pure function (`src/lib/deck/verdictRule.ts`), unit-checked by `scripts/check-verdict-rule.mjs`:
   - **RUG** if the worst dip inside the window is **≤ −40%**, or the window closes **≤ −30%**.
   - **MOON** if the window closes **≥ +25%** and the RUG rule didn't fire.
   - Anything else is **discarded** — the deck never deals a coin flip.
4. **The temporal wall in code** — a card is two sealed compartments (`CardClues` / `CardOutcome` in `src/lib/deck/types.ts`). `/api/deck` ships clues only; the outcome is released per-card by `/api/reveal` **after** the player commits to a call.
5. **Serving** — the deck is pre-cooked once per TTL (60 min, `DECK_REFRESH_MINUTES`) into a server cache (memory + disk). Gameplay never waits on the API; if the API is down, the last good deck keeps serving and the app shows its age. A request **never waits for a cook while anything servable exists**: the repo ships a bundled warm photo (`.deck-warm.json`, a real engine-built deck snapshot) that a cold instance serves instantly — reveals included — while one background refresh re-cooks (kept alive on serverless by `next/server` `after()`). The game shell likewise paints instantly and arms its PLAY button when the deck lands.

### The scene IS the data

The clues are not a list under the picture — **the creature and its stage carry the numbers**. One master image (a golden coin-bomb standing on its own rug) is the single source for every state — neutral, sweating, MOON liftoff, RUG fall, and the two age variants (golden beard for pools 7–90 days old, long grey beard past 90 days) — all derived from that master, never redrawn from text.

- **The puddle is the floor.** The water sheet under the rug scales with the token's prior-day volume (log scale: ~$1k is a damp patch, $10M+ is a pool).
- **The beard is the age.** The app picks the master / golden-beard / grey-beard variant from the pool's real age.
- **The fuse is the volatility — and the timer.** The flame on the creature's head scales with the pre-photo hourly swing, and a burning cord across the top of the scene consumes itself in the seconds you have left.
- **Sweat is panic and wildness** — it appears on very volatile cards and in the last 3 seconds.

Under the scene sits one thin mono line with the exact figures (volume, age, swing). Scene first, precision second. The skin is the swarm's graffiti/sticker language — sticker cards with hard shadows on a spray-flecked navy wall, tape tags, hand-lettered asides — and **numbers never wear the costume**: every figure stays in clean mono on a calm ground.

## Audit it yourself

Don't trust the deck. Re-derive it:

```bash
node scripts/check-verdict-rule.mjs   # unit-checks the frozen verdict rule (9/9)
node scripts/audit-deck.mjs           # re-fetches every pool with YOUR key and
                                      # recomputes every clue and outcome;
                                      # exits non-zero if any card disagrees
```

The last full audit reproduced **33/33 cards with zero future leaks**. Deck size is whatever the rule honestly yields on the day's settled data — the rule is never loosened to pad the deck.

## Gallery

<table>
  <tr>
    <td width="50%"><img src="screenshots/14-decide-desktop.png" alt="The game on desktop: a frozen card with its scene-clues"><br><em>A frozen card — the scene carries the clues.</em></td>
    <td width="50%"><img src="screenshots/03-decide-idx1-young-bigpuddle-mobile.png" alt="A young token standing in a big volume puddle, mobile"><br><em>A young token in a big-volume puddle.</em></td>
  </tr>
  <tr>
    <td><img src="screenshots/05-reveal-rug-mobile.png" alt="The RUG reveal with the token's real chart"><br><em>The reveal: the real chart draws under the gag.</em></td>
    <td><img src="screenshots/09-card-square.png" alt="The shareable verdict card, square format"><br><em>The verdict card — every run becomes a shareable receipt.</em></td>
  </tr>
</table>

## Run it locally

```bash
npm install
cp .env.example .env.local   # paste your CoinGecko Pro/Analyst API key
npm run build && npm run start   # http://localhost:3000
```

- `COINGECKO_API_KEY` is **required** and **server-side only**: read by route handlers and the deck engine, never sent to the browser, never logged. `.env*` is gitignored.
- Optional: `DECK_REFRESH_MINUTES` (default `60`); `NEXT_PUBLIC_SITE_URL` — the deployed origin, used as `metadataBase` for Open Graph.
- Pages: `/` the game · `/radar` the plain-language token read · `/verdict` a one-line council teaser (the full council lives in the sister project, below).
- Deploy: Vercel, root directory = repository root, Next.js preset auto-detected. The deck cache also writes `.deck-cache.json` as a warm-start convenience; on serverless it is best-effort — the real cold-start mechanism is the bundled `.deck-warm.json` seed plus stale-while-revalidate (see Serving, above).

## How CoinGecko API is used

CoinGecko's onchain data **is** the product — there is no other data source:

- `onchain/networks/solana/trending_pools`, `.../pools` (sorted by 24h volume / transactions) → deck candidates.
- `onchain/networks/solana/pools/{pool}/ohlcv/hour` → the photo, the clues, the outcome, the sparklines.
- `onchain/networks/solana/tokens/{token}` + `.../pools` → token identity, price, liquidity, FDV for the Radar.
- All calls are server-side with a browser User-Agent (CoinGecko's CDN rejects default library agents), with 429 backoff, short server caches, and graceful degradation. Data by CoinGecko, attributed on every surface that shows it.

## How Solana is used

- Every token, pool and price in the game is a **real onchain Solana asset**; contract addresses are validated as base58 Solana addresses before any lookup.
- The swarm's public Solana wallet is the project's onchain identity.
- **Roadmap (not shipped, stated honestly):** the shareable verdict card as a **Solana Action (Blink)** so a result post on X carries a "play your run" button, and wallet-signed best streaks (memo transaction). The game is fully playable as a guest today; the PNG verdict card already downloads from the game-over screen.

## Sharing — the verdict card in three formats

The game-over screen composes the run's verdict card from the run itself, in three formats, each with its own layout (not a crop): **wide 1200×630**, **square 1080×1080** (feed) and **story 1080×1920** (safe zones respected). Every format carries the creature as a sticker, the score as a typographic **RUN RECEIPT** (base + speed + streak lines anyone can re-derive), the gold PFP swarm seal, a story phrase generated from the run's real stats, and the dare — *think you can call it?* The **Share** button uses the Web Share API with the square card as a file where the browser allows it; where it doesn't, it downloads the card and shows the run's share text ready to copy. Open Graph / Twitter meta are complete.

## Languages — the FIB set of 17

The game ships in the same 17 locales as the house's FIB project (`ar, de, en, es, fr, hi, id, it, ja, ko, pt, ru, th, tr, vi, zh, zh-TW`): a language wall on the first screen, detection from saved choice → browser language → English. All UI text, card speeches, run stories, share copy and the verdict card render in the active language; numbers, percents, ages and UTC stamps are formatted per locale with `Intl`.

Typography honesty: the graffiti display treatment is Latin-script. Latin locales get the full treatment; Vietnamese keeps the display face without the hand-lettered tags; Cyrillic, Arabic, Devanagari, Thai, Japanese, Korean and Chinese fall back to the platform display stack without the outline treatment, so no glyph ever renders as tofu. MOON and RUG are the game's proper nouns and are never translated.

**One honest boundary:** the analytical prose generated server-side (the Radar's notes) stays in English in this version. The chrome, the numbers and everything the game itself says are localized.

## Roadmap — launchpad mode & live tracking (designed, not shipped)

Two extensions are designed but **not** in this build, for one auditable reason:

- **"Newborns of the launchpad" mode** (pump.fun births: photo at ~5 minutes of life, outcome at +6h, its own pure verdict rule) needs birth-time history. pump.fun's frontend API is blocked for server-side requests (Cloudflare 530/403, recorded in the house's own swarm-desk notes), and GeckoTerminal's `new_pools` cannot page back the ~6h of Solana births (thousands of pools) the mode needs. The one proven birth feed is a forward-only WebSocket: a watcher records births as they happen, snapshots each coin at minute ~5 and again at +6h, and only then does a card exist. Even built today, its first auditable card could not be dealt for 6 hours — so it ships as a worker plus this same audit, not as a shortcut around it.
- **Live tracking ("the swarm has an eye on it")** is the same watcher: periodic snapshots of watched coins, a transparent potential score (a pure, tested function over named signals only — volume velocity, holder/buy growth, incoming liquidity, age — never "the AI says it goes up"), and a strip showing each watched coin's real evolution since it was marked. It is a separate surface from the game's clues by law: nothing observed after a card's photo may ever leak into that card.

## Sister project

**[SWARM VERDICT](https://github.com/pfpests/-swarm-verdict)** — the swarm's council chamber (Analytics track): paste any Solana contract and ten pests vote BUY or SELL from declared rules over live CoinGecko data, with the full audited record. Live at **[verdict.pfpests.xyz](https://verdict.pfpests.xyz)**.

---

<p align="center">
  <strong>PFP SWARM</strong> · <a href="https://pfpests.xyz">pfpests.xyz</a> · built by TIDElabs<br>
  <em>Data by CoinGecko. Not financial advice.</em>
</p>
