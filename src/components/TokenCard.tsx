"use client";

// The game card. Design law (DISENO.md §3): the clues are SEEN, not read.
//
// v3 (founder: "the designs have to be better") — the v2 card still
// listed the clues as three widget rows under the creature's portrait.
// Now THE SCENE IS THE DATA:
// - The PUDDLE is the floor of the scene: a sheet of water under the
//   creature's rug whose width, depth and shine scale with the
//   day-before volume. The creature literally stands in a damp patch
//   or in a pool.
// - The BEARD grows ON the creature: three age variants of the same
//   master (clean-shaven / golden beard / long grey beard), chosen by
//   the pool's real age — <7d · 7–90d · >90d, the DISENO scale.
// - The FUSE is two things at once: the flame on the creature's head
//   swells with volatility (glow + sparks + an SVG flame in screen
//   blend over the painted one), and the TIMER is a burning cord
//   draped across the top of the scene — the char front eats the rope
//   as your seconds burn, with the seconds pill riding the corner.
// Under the scene, ONE thin mono line of exact figures: the precision
// reading for whoever wants numbers. Scene first, figures after.

import type { CardOutcome, PublicCard } from "@/lib/deck/types";
import { useLocale } from "@/lib/i18n/context";
import { Sparkline } from "./Sparkline";
import { Spray } from "./Spray";
import { TokenAvatar } from "./TokenAvatar";

export function DataChip() {
  return (
    <span className="tag-chip inline-flex shrink-0 items-center gap-1.5 rounded-md border border-gold/60 bg-mesa px-2.5 py-1 font-mono text-[10px] tracking-wide whitespace-nowrap text-gold">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
      DATA · COINGECKO
    </span>
  );
}

/** The creature's age, worn on its face. DISENO.md §3 scale:
    <7 days clean-shaven · 7–90 days golden beard · >90 days grey. */
export function ageArt(poolAgeHours: number): string {
  const days = poolAgeHours / 24;
  if (days < 7) return "/token/token-master.png";
  if (days < 90) return "/token/token-beard.png";
  return "/token/token-old.png";
}

/** Log-scaled 0..1 puddle size from the day-before volume.
    $1k → ~0 · $10M+ → 1 (the v2 meter's scale, kept). */
function puddleFrac(volumeUsd: number): number {
  return Math.min(1, Math.max(0, (Math.log10(Math.max(volumeUsd, 1000)) - 3) / 4));
}

/** 0..1 wildness from pre-photo volatility (the v2 fuse scale, kept). */
function wildFrac(volatility: number): number {
  return Math.min(1, volatility / 0.15);
}

const FLAME_PATH =
  "M12 1.8c.9 3.2-.6 4.9-1.9 6.6C8.7 10.2 7.5 12 7.5 14.6a4.6 4.6 0 0 0 9 0c0-1.5-.6-2.6-1.3-3.9-.5 1-1.1 1.6-2 2.1.5-2.9.3-6.6-1.2-11z";
const FLAME_CORE =
  "M12 12.6c.5 1 .9 1.8.9 2.7a1.9 1.9 0 0 1-3.8 0c0-1 .4-1.8.9-2.7.4-.8.8-1.4 1-2.2.2.8.6 1.4 1 2.2z";

/** The flame on the creature's head, swollen by volatility. It sits in
    screen blend over the painted flame so the two read as one fire;
    around it, a warm halo and a crown of sparks — all sized by data. */
function HeadFlame({ frac, panic }: { frac: number; panic: boolean }) {
  const size = 40 + frac * 62;
  const flameColor = panic ? "#FF5A2E" : frac < 0.3 ? "#FFD23E" : frac < 0.65 ? "#FF9E2E" : "#FF5A2E";
  const sparks = [
    { left: "51%", top: "3.5%", d: "0.8s", dl: "0s", s: 7 },
    { left: "63%", top: "2%", d: "1.15s", dl: "0.3s", s: 6 },
    { left: "68%", top: "6%", d: "0.65s", dl: "0.55s", s: 5 },
    { left: "47%", top: "7%", d: "1.3s", dl: "0.15s", s: 5 },
    { left: "59%", top: "0.5%", d: "0.95s", dl: "0.7s", s: 6 },
    { left: "71%", top: "11%", d: "1.05s", dl: "0.45s", s: 4 },
  ].slice(0, 2 + Math.round(frac * 4));
  return (
    <>
      {/* halo — the fire's light on the scene, sized by wildness */}
      <div
        aria-hidden
        className="glow-pulse pointer-events-none absolute rounded-full"
        style={{
          left: "58%",
          top: "9%",
          width: 90 + frac * 150,
          height: 90 + frac * 150,
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(circle, rgba(255,170,40,0.5) 0%, rgba(255,120,30,0.18) 45%, transparent 70%)",
          mixBlendMode: "screen",
        }}
      />
      {/* the flame itself, breathing with the data */}
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="fuse-flame pointer-events-none absolute"
        style={{
          left: "58%",
          top: "9.5%",
          width: size,
          height: size,
          transform: "translate(-50%, -88%)",
          mixBlendMode: "screen",
          opacity: 0.45 + frac * 0.55,
          filter: `drop-shadow(0 0 ${6 + frac * 10}px ${flameColor})`,
        }}
      >
        <path d={FLAME_PATH} fill={flameColor} />
        <path d={FLAME_CORE} fill="#FFF3C4" />
      </svg>
      {sparks.map((s, i) => (
        <span
          key={i}
          aria-hidden
          className="spark"
          style={{
            left: s.left,
            top: s.top,
            width: s.s,
            height: s.s,
            animationDuration: s.d,
            animationDelay: s.dl,
          }}
        />
      ))}
    </>
  );
}

/** The timer as a burning cord draped over the scene: the rope sags,
    the char front advances as the seconds burn, a flame rides the
    front. The unburnt rope is drawn with a dash window that closes
    from the left as timeFraction falls. */
function BurningCord({ timeFraction, panic }: { timeFraction: number; panic: boolean }) {
  const burnt = 1 - timeFraction;
  // Point on the sagging rope (quadratic M0,5 Q160,24 320,5) at burnt.
  const fx = burnt * 100;
  const fy = ((1 - burnt) ** 2 * 5 + 2 * (1 - burnt) * burnt * 24 + burnt ** 2 * 5) / 26;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 h-7">
      <svg viewBox="0 0 320 26" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {/* charred rope, full length */}
        <path d="M0 5 Q160 24 320 5" fill="none" stroke="#241A10" strokeWidth="3.5" strokeLinecap="round" />
        {/* unburnt rope: only the segment ahead of the flame */}
        <path
          d="M0 5 Q160 24 320 5"
          fill="none"
          stroke="#9A7448"
          strokeWidth="3.5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${timeFraction * 100} 100`}
          strokeDashoffset={-burnt * 100}
        />
      </svg>
      {/* the burn front */}
      <svg
        viewBox="0 0 24 24"
        className="fuse-flame absolute"
        style={{
          left: `${fx}%`,
          top: `${fy * 100}%`,
          width: panic ? 26 : 20,
          height: panic ? 26 : 20,
          transform: "translate(-50%, -82%)",
          filter: `drop-shadow(0 0 6px ${panic ? "#FF5A2E" : "#FFB02E"})`,
        }}
      >
        <path d={FLAME_PATH} fill={panic ? "#FF5A2E" : "#FFB02E"} />
        <path d={FLAME_CORE} fill="#FFF3C4" />
      </svg>
    </div>
  );
}

/** The staged scene: spotlight, the creature wearing its age, its fuse
    swollen by volatility, the puddle it stands in sized by volume,
    the timer burning overhead. Every visual is a number in costume. */
function Scene({
  card,
  timeFraction,
  secondsLeft,
}: {
  card: PublicCard;
  timeFraction: number;
  secondsLeft: number;
}) {
  const { clues } = card;
  const wild = clues.volatilityBefore >= 0.07;
  const panic = secondsLeft <= 3;
  const vFrac = wildFrac(clues.volatilityBefore);
  const pFrac = puddleFrac(clues.volumeBeforeUsd);
  return (
    <div className="scene-v3 relative mx-5 mt-2 overflow-hidden rounded-2xl">
      <BurningCord timeFraction={timeFraction} panic={panic} />
      {/* seconds pill — rides the scene corner, always whole */}
      <span
        className={`absolute right-3 top-8 z-20 shrink-0 rounded-full border bg-mesa/85 px-2.5 py-0.5 font-mono text-sm font-bold backdrop-blur-[2px] ${
          panic ? "border-rug text-rug" : "border-edge text-ink"
        }`}
      >
        {secondsLeft.toFixed(0)}s
      </span>

      <div className={`breathe ${wild || panic ? "shake" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ageArt(clues.poolAgeHours)}
          alt="The token creature, wearing its age — its puddle and its fuse are its data"
          className="art-blend mx-auto aspect-square w-full object-cover"
          width={400}
          height={400}
        />
      </div>

      <HeadFlame frac={vFrac} panic={panic} />

      {/* Sweat: a CSS layer, so it never fights the beard — it falls
          when the token is wild, and pours when the fuse is nearly out. */}
      {(wild || panic) && (
        <>
          <span aria-hidden className="sweat-drop" style={{ left: "29%", top: "27%" }} />
          <span aria-hidden className="sweat-drop" style={{ left: "55%", top: "23%", animationDelay: "0.28s" }} />
          <span aria-hidden className="sweat-drop" style={{ left: "72%", top: "28%", animationDelay: "0.55s" }} />
          {panic && (
            <>
              <span aria-hidden className="sweat-drop" style={{ left: "38%", top: "24%", animationDelay: "0.12s" }} />
              <span aria-hidden className="sweat-drop" style={{ left: "64%", top: "25%", animationDelay: "0.4s" }} />
            </>
          )}
        </>
      )}

      {/* Contact shadow — the creature stands ON this floor. */}
      <div
        aria-hidden
        className="absolute bottom-[5%] left-1/2 h-5 -translate-x-1/2 rounded-[50%] bg-black/55 blur-[6px]"
        style={{ width: "62%" }}
      />
      {/* THE PUDDLE — the floor itself. Width, depth and shine are the
          day-before volume on the house log scale: a damp patch for a
          quiet pool, a small lake for a frenzy. */}
      <div
        aria-hidden
        className="absolute bottom-[3.5%] left-1/2 -translate-x-1/2 rounded-[50%]"
        style={{
          width: `${34 + pFrac * 62}%`,
          height: 14 + pFrac * 30,
          background:
            "radial-gradient(ellipse at 50% 32%, rgba(150,205,255,0.75) 0%, rgba(70,130,220,0.55) 45%, rgba(30,70,150,0.25) 78%, transparent 100%)",
          opacity: 0.35 + pFrac * 0.6,
        }}
      />
      <div
        aria-hidden
        className="puddle-shine absolute bottom-[6%] left-1/2 -translate-x-1/2 rounded-[50%]"
        style={{
          width: `${18 + pFrac * 34}%`,
          height: 5 + pFrac * 7,
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(220,240,255,0.8) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}

export function TokenCard({
  card,
  timeFraction,
  secondsLeft,
  onGuess,
  disabled,
}: {
  card: PublicCard;
  timeFraction: number; // 1 -> 0 as the fuse burns
  secondsLeft: number;
  onGuess: (g: "MOON" | "RUG") => void;
  disabled: boolean;
}) {
  const { clues } = card;
  const wild = clues.volatilityBefore >= 0.07;
  const { t, fmt, meta } = useLocale();

  return (
    <article className="card-in sticker-card w-full max-w-md overflow-hidden rounded-3xl bg-card">
      <header className="px-5 pt-4">
        <div className="flex items-center gap-3">
          <TokenAvatar imageUrl={card.imageUrl} symbol={card.symbol} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg leading-tight">{card.name}</p>
            <p className="truncate font-mono text-xs text-mute">${card.symbol} · Solana</p>
          </div>
        </div>
        {/* The frozen stamp gets its own slap-line: sharing a row with
            the name starved both (QA v3 caught names cut to "ST…"). */}
        <div className="mt-2 flex justify-end">
          <span className="tag-chip shrink-0 rounded-md border border-edge bg-mesa px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-mute">
            {t.frozen} · {fmt.fmtStamp(card.photoAt)}
          </span>
        </div>
      </header>

      {/* The creature talks — in marker, in your language. What it
          says depends on your fuse. Scripts Caveat can't write fall
          back to the display face: the joke survives, the glyphs win. */}
      <p
        className={`mx-5 mt-3 w-fit max-w-full -rotate-1 rounded-2xl rounded-bl-sm bg-mesa px-3.5 py-1.5 leading-tight text-ink/95 ${
          meta.tagFont ? "font-tag text-[22px]" : "py-2 font-display text-[15px]"
        }`}
      >
        {timeFraction > 0.66
          ? wild
            ? t.speechWild
            : t.speechCalm
          : timeFraction > 0.33
            ? t.speechMid
            : t.speechPanic}
      </p>

      <Scene card={card} timeFraction={timeFraction} secondsLeft={secondsLeft} />

      {/* The precision reading: one thin mono line under the scene.
          The scene already told you; this is for checking its work. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pt-3">
        <p className="min-w-44 flex-1 font-mono text-[11px] leading-relaxed text-mute">
          {t.precision(
            fmt.fmtUsd(clues.volumeBeforeUsd),
            fmt.fmtAge(clues.poolAgeHours),
            fmt.fmtPct(clues.volatilityBefore * 100),
          )}
        </p>
        <DataChip />
      </div>

      <div className="grid grid-cols-2 gap-3 p-5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onGuess("MOON")}
          className="sticker-btn -rotate-1 rounded-2xl bg-moon py-4 font-display text-xl text-black transition-transform duration-75 hover:brightness-110 active:scale-95 active:brightness-125 disabled:opacity-50"
        >
          🌕 MOON
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onGuess("RUG")}
          className="sticker-btn rotate-1 rounded-2xl bg-rug py-4 font-display text-xl text-white transition-transform duration-75 hover:brightness-110 active:scale-95 active:brightness-125 disabled:opacity-50"
        >
          RUG 🧶
        </button>
      </div>
    </article>
  );
}

export function RevealCard({
  card,
  outcome,
  guess,
  correct,
  onNext,
}: {
  card: PublicCard;
  outcome: CardOutcome;
  guess: "MOON" | "RUG" | "TIMEOUT";
  correct: boolean;
  onNext: () => void;
}) {
  const moon = outcome.verdict === "MOON";
  const { t, fmt } = useLocale();
  return (
    <article className="rise sticker-card-r w-full max-w-md overflow-hidden rounded-3xl bg-card">
      <p className="px-5 pt-4 font-mono text-[11px] tracking-wide text-mute">
        {t.happenedNext} · {t.closedAt(fmt.fmtStamp(card.photoAt + 86400))}
      </p>
      <div className="scene-v3 relative mx-5 mt-3 overflow-hidden rounded-2xl">
        {/* The gag, staged: the creature AS YOU SAW IT — beard and all —
            crossfades into its fate while the scene animation plays
            the three beats. RUG: yank, the suspended look-down beat,
            gravity fall + dust. MOON: squash, stretch liftoff, hover. */}
        <div className={`relative mx-auto aspect-square w-full ${moon ? "moon-scene" : "rug-scene"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ageArt(card.clues.poolAgeHours)}
            alt=""
            className="xfade-out art-blend absolute inset-0 h-full w-full object-cover"
            width={400}
            height={400}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={moon ? "/token/token-moon.png" : "/token/token-rug.png"}
            alt={moon ? "The token took off on its green candle" : "The rug was pulled"}
            className="xfade-in art-blend absolute inset-0 h-full w-full object-cover"
            width={400}
            height={400}
          />
          {moon && (
            <>
              <span aria-hidden className="spark" style={{ left: "60%", top: "2%", animationDelay: "0.35s" }} />
              <span aria-hidden className="spark" style={{ left: "52%", top: "6%", animationDelay: "0.5s", animationDuration: "0.7s" }} />
              <span aria-hidden className="spark" style={{ left: "70%", top: "7%", animationDelay: "0.62s", animationDuration: "1.05s" }} />
              {/* The spray trail: lime mist the liftoff leaves behind. */}
              {[
                { l: "30%", b: "16%", s: 13, dl: "0.3s" },
                { l: "44%", b: "10%", s: 18, dl: "0.42s" },
                { l: "58%", b: "14%", s: 11, dl: "0.52s" },
                { l: "38%", b: "22%", s: 9, dl: "0.6s" },
                { l: "52%", b: "20%", s: 14, dl: "0.68s" },
                { l: "66%", b: "9%", s: 8, dl: "0.75s" },
              ].map((d, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="spray-dot"
                  style={{ left: d.l, bottom: d.b, width: d.s, height: d.s, animationDelay: d.dl }}
                />
              ))}
            </>
          )}
        </div>
        {!moon && (
          <>
            {/* The peel: the sticker's corner lifts as the rug yanks. */}
            <span aria-hidden className="peel-flap" />
            <span aria-hidden className="dust absolute bottom-8 left-[16%] h-12 w-12 rounded-full bg-[#8FA3C4]/40 blur-md" style={{ animationDelay: "0.68s" }} />
            <span aria-hidden className="dust absolute bottom-12 left-[26%] h-7 w-7 rounded-full bg-[#8FA3C4]/30 blur-sm" style={{ animationDelay: "0.78s" }} />
          </>
        )}
        {/* The stamp lands on a splat of its own color. */}
        <Spray
          color={moon ? "#C8FF1F" : "#FF3B30"}
          size={118}
          className="splat-in absolute right-0 top-0"
        />
        <span
          className={`stamp absolute right-4 top-4 rounded-lg border-4 px-3 py-1 font-display text-2xl ${
            moon ? "border-moon text-moon" : "border-rug text-rug"
          } bg-mesa/70`}
        >
          {outcome.verdict}
        </span>
      </div>

      <div className="px-5 pb-5 pt-4">
        <p className="font-display text-xl leading-snug">
          {correct
            ? guess === "MOON"
              ? t.revCalledMoon
              : t.revCalledRug
            : guess === "TIMEOUT"
              ? t.revTimeoutLine
              : moon
                ? t.revMissedMoon
                : t.revMissedRug}
        </p>

        <div className="mt-4">
          <Sparkline data={outcome.spark} positive={moon} height={84} draw />
          <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-mute">
            <span>{t.photoL}: {fmt.fmtPrice(card.clues.priceAtPhotoUsd)}</span>
            <span className="text-ink/60">{t.sparkRealNext}</span>
            <span>+24h: {fmt.fmtPrice(outcome.priceAtEndUsd)}</span>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 font-mono text-sm">
          <div className="rounded-xl bg-mesa px-3 py-2">
            <dt className="text-[11px] text-mute">{t.itDidL}</dt>
            <dd className={moon ? "text-moon" : "text-rug"}>{fmt.fmtPct(outcome.changePct)}</dd>
          </div>
          <div className="rounded-xl bg-mesa px-3 py-2">
            <dt className="text-[11px] text-mute">{t.worstDipL}</dt>
            <dd>{fmt.fmtPct(outcome.maxDrawdownPct)}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={onNext}
          className="mt-5 w-full rounded-2xl bg-ink py-3.5 font-display text-lg text-mesa transition hover:brightness-110 active:scale-[0.99]"
        >
          {t.nextToken}
        </button>
      </div>
    </article>
  );
}
