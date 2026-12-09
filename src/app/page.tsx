"use client";

// MOON OR RUG — the playable run.
// Every card is a real Solana token frozen 24h ago (deck pre-cooked on
// the server from CoinGecko Pro data). You call MOON or RUG against a
// burning fuse; the reveal comes from the server only after you commit.
//
// v3: the whole surface speaks the player's language — all 17 FIB
// locales (lib/i18n), numbers and stamps localized through Intl, and
// the verdict card is composed in three formats (wide / square /
// story) in the language the run was played in, ready to share.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { ShuffleScene } from "@/components/ShuffleScene";
import { SwarmBridge } from "@/components/SwarmBridge";
import { Spray } from "@/components/Spray";
import { RevealCard, TokenCard } from "@/components/TokenCard";
import type { CardOutcome, PublicCard } from "@/lib/deck/types";
import { useLocale } from "@/lib/i18n/context";
import type { Dict } from "@/lib/i18n/dict";
import { sfx } from "@/lib/sfx";

type Phase = "loading" | "error" | "intro" | "decide" | "reveal" | "over";
type Guess = "MOON" | "RUG" | "TIMEOUT";

interface Reveal {
  outcome: CardOutcome;
  guess: Guess;
  correct: boolean;
  /** Points are additive and printed on the card — no hidden formula. */
  points: { base: number; speed: number; streakBonus: number; total: number };
}

/** How a correct call pays. Printed verbatim on the verdict card, so
    any score can be re-derived by eye from what the card shows. */
export const SCORE_BASE = 100; // per correct call
export const SCORE_SPEED_MAX = 100; // scaled by fuse left when you call
export const SCORE_STREAK_STEP = 25; // × the streak you brought into the card

function fuseSeconds(streak: number): number {
  return Math.max(4, 10 - streak * 0.4);
}

export interface RunStats {
  correct: number;
  answered: number;
  rugged: number; // called MOON, it was a RUG — the rug got you
  missed: number; // called RUG, it was a MOON — it flew without you
  timeouts: number; // the fuse decided for you
}

/** The run's story, generated from what actually happened in it — the
    same story (and the same creature) on the game-over screen and on
    the shareable card, in the language the run was played in. The art
    always matches the words. */
export function runStory(s: RunStats, t: Dict): {
  art: "/token/token-moon.png" | "/token/token-rug.png" | "/token/token-sweat.png";
  phrase: string;
} {
  const acc = s.answered > 0 ? s.correct / s.answered : 0;
  if (acc >= 0.8)
    return { art: "/token/token-moon.png", phrase: t.storyFlawless };
  if (s.timeouts >= 2 && s.timeouts >= s.rugged && s.timeouts >= s.missed)
    return { art: "/token/token-sweat.png", phrase: t.storyFuse };
  if (s.rugged >= 2 && s.rugged >= s.missed)
    return { art: "/token/token-rug.png", phrase: t.storyRuggedHard };
  if (s.missed >= 2)
    return { art: "/token/token-moon.png", phrase: t.storyTooCareful };
  if (acc >= 0.6)
    return { art: "/token/token-moon.png", phrase: t.storyNoseForming };
  if (acc >= 0.4)
    return { art: "/token/token-sweat.png", phrase: t.storyTraining };
  if (s.rugged >= 1)
    return { art: "/token/token-rug.png", phrase: t.storyRuggedAgain };
  return { art: "/token/token-sweat.png", phrase: t.storyRough };
}

export default function GamePage() {
  const { t, locale, meta } = useLocale();
  // The shell paints instantly: the intro is the first paint and the
  // deck loads behind it (the server answers from its warm photo, so
  // this is normally sub-second). PLAY arms itself when cards land —
  // the player never stares at a loading screen again.
  const [phase, setPhase] = useState<Phase>("intro");
  const [deckReady, setDeckReady] = useState(false);
  // Boot scene: the shuffling deck covers the real wait. It leaves
  // only when the deck is ready AND it has had its minimum moment
  // (~600 ms) — an instant deck must feel intentional, not broken.
  const [bootLeaving, setBootLeaving] = useState(false);
  const [booted, setBooted] = useState(false);
  const [cards, setCards] = useState<PublicCard[]>([]);
  const [deckBuiltAt, setDeckBuiltAt] = useState<number>(0);
  const [pos, setPos] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [basePts, setBasePts] = useState(0);
  const [speedPts, setSpeedPts] = useState(0);
  const [streakPts, setStreakPts] = useState(0);
  const [ruggedCount, setRuggedCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [timeoutCount, setTimeoutCount] = useState(0);
  const [firstRugAt, setFirstRugAt] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(1); // fraction 1 -> 0
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [busy, setBusy] = useState(false);
  const durationRef = useRef(10);
  const deadlineRef = useRef(0);

  useEffect(() => {
    fetch("/api/deck")
      .then((r) => r.json())
      .then((d) => {
        if (!d.cards || d.cards.length === 0) throw new Error("empty deck");
        setCards(d.cards);
        setDeckBuiltAt(d.builtAt);
        setDeckReady(true);
      })
      .catch(() => setPhase("error"));
  }, []);

  useEffect(() => {
    if (!deckReady || bootLeaving || booted) return;
    const wait = Math.max(0, 600 - performance.now());
    const id = setTimeout(() => setBootLeaving(true), wait);
    return () => clearTimeout(id);
  }, [deckReady, bootLeaving, booted]);

  useEffect(() => {
    if (!bootLeaving) return;
    const id = setTimeout(() => setBooted(true), 950);
    return () => clearTimeout(id);
  }, [bootLeaving]);

  const card = cards.length > 0 ? cards[pos % cards.length] : null;

  const startCardTimer = useCallback(
    (forStreak: number) => {
      const secs = fuseSeconds(forStreak);
      durationRef.current = secs;
      deadlineRef.current = Date.now() + secs * 1000;
      setTimeLeft(1);
    },
    [],
  );

  const doReveal = useCallback(
    async (guess: Guess) => {
      if (!card || busy) return;
      setBusy(true);
      try {
        const r = await fetch(`/api/reveal?card=${encodeURIComponent(card.id)}`);
        const d = await r.json();
        const outcome = d.outcome as CardOutcome;
        const correct = guess === outcome.verdict;
        if (outcome.verdict === "MOON") sfx.liftoff();
        else sfx.yoink();
        if (correct && outcome.verdict === "RUG") {
          setFirstRugAt((prev) => prev ?? answered + 1);
        }
        const timeFrac = Math.max(
          0,
          (deadlineRef.current - Date.now()) / (durationRef.current * 1000),
        );
        // Additive scoring — every point on the verdict card can be
        // traced to one of these three printed lines.
        const points = correct
          ? {
              base: SCORE_BASE,
              speed: Math.round(SCORE_SPEED_MAX * timeFrac),
              streakBonus: SCORE_STREAK_STEP * streak,
              total: 0,
            }
          : { base: 0, speed: 0, streakBonus: 0, total: 0 };
        points.total = points.base + points.speed + points.streakBonus;
        if (correct) {
          setScore((s) => s + points.total);
          setBasePts((v) => v + points.base);
          setSpeedPts((v) => v + points.speed);
          setStreakPts((v) => v + points.streakBonus);
          setStreak((s) => {
            const n = s + 1;
            setBestStreak((b) => Math.max(b, n));
            return n;
          });
          setCorrectCount((c) => c + 1);
        } else {
          // Remember HOW the run is going wrong — the story at the end
          // is generated from these, not from a generic phrase pool.
          if (guess === "TIMEOUT") setTimeoutCount((c) => c + 1);
          else if (outcome.verdict === "RUG") setRuggedCount((c) => c + 1);
          else setMissedCount((c) => c + 1);
          setStreak(0);
          setLives((l) => l - 1);
        }
        setAnswered((a) => a + 1);
        setReveal({ outcome, guess, correct, points });
        setPhase("reveal");
      } finally {
        setBusy(false);
      }
    },
    [card, busy, streak, answered],
  );

  // The fuse.
  useEffect(() => {
    if (phase !== "decide") return;
    const iv = setInterval(() => {
      const left = (deadlineRef.current - Date.now()) / (durationRef.current * 1000);
      setTimeLeft(Math.max(0, left));
      if (left <= 0) {
        clearInterval(iv);
        void doReveal("TIMEOUT");
      }
    }, 100);
    return () => clearInterval(iv);
  }, [phase, pos, doReveal]);

  const startRun = () => {
    if (!deckReady || cards.length === 0) return;
    setPos(0);
    setLives(3);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setAnswered(0);
    setBasePts(0);
    setSpeedPts(0);
    setStreakPts(0);
    setRuggedCount(0);
    setMissedCount(0);
    setTimeoutCount(0);
    setFirstRugAt(null);
    setReveal(null);
    startCardTimer(0);
    setPhase("decide");
  };

  const next = () => {
    if (lives <= 0) {
      setPhase("over");
      return;
    }
    setReveal(null);
    setPos((p) => p + 1);
    startCardTimer(streak);
    setPhase("decide");
  };

  const cooked =
    deckBuiltAt > 0
      ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(
          new Date(deckBuiltAt * 1000),
        )
      : "";

  return (
    <div className="flex min-h-screen flex-col">
      {!booted && phase !== "error" && <ShuffleScene leaving={bootLeaving} />}
      <SiteHeader active="game" />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-10">
        {(phase === "decide" || phase === "reveal") && (
          <div className="mb-4 flex w-full max-w-md items-center justify-between font-mono text-sm">
            <span>
              {t.hudScore} <span className="text-base font-bold text-ink">{score}</span>
            </span>
            <span>
              {t.hudStreak} <span className="text-base font-bold text-gold">{streak}×</span>
            </span>
            <span aria-label={`${lives} lives left`} className="text-base tracking-widest">
              {[0, 1, 2].map((i) => (
                <span key={i} className={i < lives ? "text-rug" : "text-edge"}>♥</span>
              ))}
            </span>
          </div>
        )}

        {phase === "loading" && (
          <div className="mt-24 text-center">
            <p className="font-display text-xl">{t.loadingTitle}</p>
            <p className="mt-2 font-mono text-xs text-mute">{t.loadingSub}</p>
          </div>
        )}

        {phase === "error" && (
          <div className="mt-16 flex max-w-md flex-col items-center text-center">
            <div className="art-stage w-36 overflow-hidden rounded-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/token/token-master.png" alt="The token creature shrugs" className="art-blend w-36" width={144} height={144} />
            </div>
            <p className="mt-4 font-display text-2xl">{t.errDeckTitle}</p>
            <p className="mt-2 text-mute">{t.errDeckBody}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-2xl bg-ink px-6 py-3 font-display text-mesa transition hover:brightness-110"
            >
              {t.tryAgain}
            </button>
          </div>
        )}

        {phase === "intro" && (
          <div className="rise relative mt-2 flex w-full max-w-md flex-col items-center text-center">
            <Spray color="#FF2E9A" size={130} className="absolute -left-4 top-24 -z-0 opacity-70" />
            <Spray color="#C8FF1F" size={96} className="absolute -right-2 top-2 opacity-60" />
            <div className="art-stage w-52 -rotate-2 overflow-hidden rounded-3xl border-[3px] border-[#f2f6ff] shadow-[8px_10px_0_rgba(0,0,0,0.45)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/token/token-master.png" alt="The token creature on its rug" className="art-blend w-52" width={208} height={208} />
            </div>
            <h1 className="graf mt-6 font-display text-5xl leading-tight">
              MOON <span className="text-mute">or</span> RUG
            </h1>
            <p className={`tag-tape mt-3 text-[22px] ${meta.tagFont ? "" : "tag-safe text-lg"}`}>
              {t.introTape}
            </p>
            <p className="mt-3 max-w-sm text-mute">{t.introBody}</p>
            <button
              type="button"
              onClick={startRun}
              disabled={!deckReady}
              aria-busy={!deckReady}
              className="sticker-btn mt-6 w-full -rotate-1 rounded-2xl bg-moon py-4 font-display text-xl text-black transition hover:brightness-110 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
            >
              {deckReady ? t.introPlay : t.loadingTitle}
            </button>
            <p className="mt-3 font-mono text-xs text-mute">
              {deckReady ? t.introMeta(cards.length, cooked) : t.loadingSub}
            </p>
            <div className="mt-8 grid w-full gap-3 text-left sm:grid-cols-2">
              <Link href="/verdict" className="rounded-2xl border border-edge bg-card p-4 transition hover:border-gold">
                <p className="font-display">SWARM VERDICT</p>
                <p className="mt-1 text-sm text-mute">{t.introVerdictBody}</p>
              </Link>
              <Link href="/radar" className="rounded-2xl border border-edge bg-card p-4 transition hover:border-gold">
                <p className="font-display">RADAR</p>
                <p className="mt-1 text-sm text-mute">{t.introRadarBody}</p>
              </Link>
            </div>
          </div>
        )}

        {phase === "decide" && card && (
          <TokenCard
            card={card}
            timeFraction={timeLeft}
            secondsLeft={timeLeft * durationRef.current}
            onGuess={(g) => {
              sfx.tick();
              void doReveal(g);
            }}
            disabled={busy}
          />
        )}

        {phase === "reveal" && card && reveal && (
          <div className="flex w-full flex-col items-center">
            <RevealCard
              card={card}
              outcome={reveal.outcome}
              guess={reveal.guess}
              correct={reveal.correct}
              onNext={next}
            />
            <p className="mt-3 text-center font-mono text-sm">
              {reveal.correct ? (
                <span className="text-moon">
                  {t.revealPoints(
                    reveal.points.total,
                    reveal.points.base,
                    reveal.points.speed,
                    reveal.points.streakBonus,
                  )}
                </span>
              ) : (
                <span className="text-rug">{t.revealNoPoints}</span>
              )}
            </p>
          </div>
        )}

        {phase === "over" && (
          <GameOver
            score={score}
            bestStreak={bestStreak}
            correct={correctCount}
            answered={answered}
            firstRugAt={firstRugAt}
            basePts={basePts}
            speedPts={speedPts}
            streakPts={streakPts}
            stats={{
              correct: correctCount,
              answered,
              rugged: ruggedCount,
              missed: missedCount,
              timeouts: timeoutCount,
            }}
            onAgain={startRun}
          />
        )}
      </main>
      <SiteFooter hideBridge={phase === "over"} />
    </div>
  );
}

type CardFormat = "wide" | "square" | "story";
const CARD_SIZES: Record<CardFormat, [number, number]> = {
  wide: [1200, 630],
  square: [1080, 1080],
  story: [1080, 1920],
};

function GameOver({
  score,
  bestStreak,
  correct,
  answered,
  firstRugAt,
  basePts,
  speedPts,
  streakPts,
  stats,
  onAgain,
}: {
  score: number;
  bestStreak: number;
  correct: number;
  answered: number;
  firstRugAt: number | null;
  basePts: number;
  speedPts: number;
  streakPts: number;
  stats: RunStats;
  onAgain: () => void;
}) {
  const { t, meta } = useLocale();
  const [showShareText, setShowShareText] = useState(false);
  const [copied, setCopied] = useState(false);
  // One story for the screen and for the card — generated from the
  // run's real facts, in the language the run was played in, and the
  // creature in the picture is living it.
  const story = runStory(stats, t);

  // The share copy always carries the swarm's home — including
  // for the square card, whose picture has no room left for it.
  const shareText = `${t.shareText(correct, answered, bestStreak)} ${typeof window !== "undefined" ? window.location.origin : ""} · ${t.footerHome}`;

  /** Compose the verdict card in one of the three formats. Every
      format is its own composition — creature as a sticker, the PFP
      seal, the receipt with the derivable score, the run's phrase in
      the swarm's hand, and the dare with the game's own address. */
  const buildCard = async (format: CardFormat): Promise<HTMLCanvasElement | null> => {
    await document.fonts.ready;
    try {
      const syneFace = new FontFace("SyneHouse", "url(/fonts/Syne-ExtraBold.ttf)");
      const tagFace = new FontFace("CaveatTag", "url(/fonts/CaveatBrush.ttf)");
      await Promise.all([syneFace.load(), tagFace.load()]);
      document.fonts.add(syneFace);
      document.fonts.add(tagFace);
    } catch {
      /* fall back to whatever fonts.ready gave us */
    }
    const [W, H] = CARD_SIZES[format];
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const host = window.location.host;

    ctx.fillStyle = "#070B14";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#1E2C47";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    const splat = (cx: number, cy: number, r: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      const dots: [number, number, number][] = [
        [0, 0, 1], [-0.9, -0.4, 0.32], [0.8, -0.6, 0.26], [1.1, 0.3, 0.38],
        [-1.1, 0.5, 0.28], [0.3, 0.9, 0.3], [-0.4, 1.0, 0.2], [0.6, -1.0, 0.18],
      ];
      for (const [dx, dy, dr] of dots) {
        ctx.beginPath();
        ctx.arc(cx + dx * r, cy + dy * r, dr * r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    const loadImg = async (src: string) => {
      const img = new Image();
      img.src = src;
      await img.decode().catch(() => undefined);
      return img.complete && img.naturalWidth > 0 ? img : null;
    };
    const fitText = (text: string, startSize: number, font: (s: number) => string, maxWidth: number) => {
      let size = startSize;
      ctx.font = font(size);
      while (ctx.measureText(text).width > maxWidth && size > 16) {
        size -= 2;
        ctx.font = font(size);
      }
      return text;
    };
    const phraseFont = (s: number) =>
      meta.tagFont ? `400 ${s}px CaveatTag, cursive` : `400 ${s}px sans-serif`;

    const creature = await loadImg(story.art);
    const drawCreature = (x: number, y: number, size: number) => {
      if (!creature) return;
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(x + 14, y + 14, size + 16, size + 16);
      ctx.fillStyle = "#F2F6FF";
      ctx.fillRect(x - 8, y - 8, size + 16, size + 16);
      ctx.drawImage(creature, x, y, size, size);
    };
    const seal = await loadImg("/characters/fib.png");
    const drawSeal = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#0E1626";
      ctx.fill();
      if (seal) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(seal, cx - (r - 6), cy - (r - 6), (r - 6) * 2, (r - 6) * 2);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#D9A441";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 10, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // The label is fitted to the room actually available to the
      // seal's right edge — a clipped brand line is a defect (v3 QA
      // caught it running off the wide and square cards).
      ctx.fillStyle = "#D9A441";
      ctx.textAlign = "center";
      const labelRoom = Math.min(230, (W - cx) * 2 - 28);
      ctx.fillText(
        fitText("PFP SWARM", Math.round(r * 0.36), (s) => `800 ${s}px SyneHouse, sans-serif`, labelRoom),
        cx,
        cy + r + Math.round(r * 0.5),
      );
      ctx.textAlign = "left";
    };
    const drawTitle = (x: number, y: number, size: number) => {
      ctx.font = `800 ${size}px SyneHouse, sans-serif`;
      ctx.fillStyle = "#FF2E9A";
      ctx.fillText("MOON or RUG", x + 5, y + 5);
      ctx.fillStyle = "#E8EEF9";
      ctx.fillText("MOON or RUG", x, y);
    };
    // THE RECEIPT — the score as a printed slip, tilted like a
    // sticker; the figures inside stay dead level and derivable.
    const drawReceipt = (RX: number, RY: number, RW: number) => {
      const RH = 262;
      ctx.save();
      ctx.translate(RX + RW / 2, RY + RH / 2);
      ctx.rotate(-0.0085);
      ctx.translate(-(RX + RW / 2), -(RY + RH / 2));
      ctx.beginPath();
      ctx.roundRect(RX, RY, RW, RH, 16);
      ctx.fillStyle = "#0E1626";
      ctx.fill();
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(217, 164, 65, 0.55)";
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "400 19px 'Space Mono', monospace";
      ctx.fillStyle = "#5B6B8C";
      ctx.textAlign = "center";
      ctx.fillText(`— ${t.receipt} —`, RX + RW / 2, RY + 36);
      ctx.textAlign = "left";
      const row = (y: number, label: string, value: string) => {
        ctx.font = "400 26px 'Space Mono', monospace";
        ctx.fillStyle = "#8FA3C4";
        ctx.fillText(label, RX + 28, y);
        ctx.fillStyle = "#E8EEF9";
        ctx.textAlign = "right";
        ctx.fillText(value, RX + RW - 28, y);
        ctx.textAlign = "left";
      };
      row(RY + 84, t.receiptCalled(correct), `${basePts}`);
      row(RY + 128, t.speedBonusL, `+${speedPts}`);
      row(RY + 172, t.streakBonusL, `+${streakPts}`);
      ctx.beginPath();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = "#1E2C47";
      ctx.lineWidth = 2;
      ctx.moveTo(RX + 28, RY + 196);
      ctx.lineTo(RX + RW - 28, RY + 196);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "800 30px SyneHouse, sans-serif";
      ctx.fillStyle = "#E8EEF9";
      ctx.fillText(t.totalL, RX + 28, RY + 240);
      ctx.font = "700 46px 'Space Mono', monospace";
      ctx.fillStyle = "#C8FF1F";
      ctx.textAlign = "right";
      ctx.fillText(`${score}`, RX + RW - 28, RY + 242);
      ctx.textAlign = "left";
      ctx.restore();
    };

    if (format === "wide") {
      splat(86, 566, 64, "#C8FF1F", 0.2);
      splat(1150, 60, 52, "#FF2E9A", 0.18);
      drawCreature(52, 92, 456);
      drawSeal(1082, 98, 62);
      // Auto-fit: Syne ExtraBold is wide — shrink until the title can
      // never run under the swarm seal at the top-right.
      let titleSize = 56;
      ctx.font = `800 ${titleSize}px SyneHouse, sans-serif`;
      while (ctx.measureText("MOON or RUG").width > 430 && titleSize > 30) {
        titleSize -= 2;
        ctx.font = `800 ${titleSize}px SyneHouse, sans-serif`;
      }
      ctx.fillStyle = "#FF2E9A";
      ctx.fillText("MOON or RUG", 553, 143);
      ctx.fillStyle = "#E8EEF9";
      ctx.fillText("MOON or RUG", 548, 138);
      ctx.font = "400 24px 'Space Mono', monospace";
      ctx.fillStyle = "#8FA3C4";
      ctx.fillText(t.canvasMeta(bestStreak, correct, answered), 548, 178);
      drawReceipt(548, 204, 596);
      if (firstRugAt != null) {
        ctx.fillStyle = "#D9A441";
        ctx.font = "400 24px 'Space Mono', monospace";
        ctx.fillText(t.canvasFirstRug(firstRugAt), 548, 506);
      }
      ctx.fillStyle = "#E8EEF9";
      ctx.fillText(
        fitText(`“${story.phrase}”`, 47, phraseFont, 596),
        548,
        560,
      );
      ctx.fillStyle = "#8FA3C4";
      // The footer line names the swarm's home next to the game's
      // own credits — fitted so it can never reach "built by
      // TIDElabs" on the right.
      ctx.fillText(
        fitText(`${t.canvasFooter} · ${t.canvasHome}`, 23, (s) => `400 ${s}px 'Space Mono', monospace`, 840),
        56,
        596,
      );
      ctx.font = "400 19px 'Space Mono', monospace";
      ctx.fillStyle = "#5B6B8C";
      ctx.textAlign = "right";
      ctx.fillText("built by TIDElabs", 1140, 596);
      ctx.textAlign = "left";
    } else if (format === "square") {
      splat(74, 1000, 58, "#C8FF1F", 0.18);
      splat(1014, 84, 48, "#FF2E9A", 0.16);
      drawTitle(64, 100, 58);
      drawSeal(934, 100, 54);
      drawCreature(330, 190, 420);
      ctx.font = "400 26px 'Space Mono', monospace";
      ctx.fillStyle = "#8FA3C4";
      ctx.textAlign = "center";
      ctx.fillText(t.canvasMeta(bestStreak, correct, answered), 540, 656);
      drawReceipt(140, 682, 800);
      ctx.fillStyle = "#E8EEF9";
      ctx.fillText(fitText(`“${story.phrase}”`, 40, phraseFont, 900), 540, 992);
      ctx.font = "400 20px 'Space Mono', monospace";
      ctx.fillStyle = "#8FA3C4";
      ctx.fillText(
        fitText(`${t.cardDare} MOON OR RUG · ${host}`, 20, (s) => `400 ${s}px 'Space Mono', monospace`, 940),
        540,
        1034,
      );
      // NOTE (bridge): the square composition is full — phrase,
      // dare and border stack to the last pixel — so pfpests.xyz
      // does NOT ride in this picture. It rides in the share copy
      // instead (shareText appends footerHome in every format).
      ctx.textAlign = "left";
    } else {
      // Story 9:16 — the top ~230px and bottom ~360px stay clear of
      // everything that matters (platform UI lives there); only the
      // wall and its spray show through.
      splat(96, 1810, 66, "#C8FF1F", 0.15);
      splat(992, 250, 54, "#FF2E9A", 0.15);
      drawTitle(64, 336, 66);
      drawSeal(918, 326, 62);
      drawCreature(248, 478, 584);
      ctx.font = "400 27px 'Space Mono', monospace";
      ctx.fillStyle = "#8FA3C4";
      ctx.textAlign = "center";
      ctx.fillText(t.canvasMeta(bestStreak, correct, answered), 540, 1150);
      drawReceipt(140, 1184, 800);
      ctx.fillStyle = "#E8EEF9";
      ctx.fillText(fitText(`“${story.phrase}”`, 48, phraseFont, 920), 540, 1522);
      ctx.font = "400 24px 'Space Mono', monospace";
      ctx.fillStyle = "#8FA3C4";
      ctx.fillText(
        fitText(`${t.cardDare} MOON OR RUG · ${host}`, 24, (s) => `400 ${s}px 'Space Mono', monospace`, 940),
        540,
        1580,
      );
      // The swarm's home, under the dare — the story wall has the
      // room the square doesn't.
      ctx.font = "400 22px 'Space Mono', monospace";
      ctx.fillStyle = "#8FA3C4";
      ctx.fillText(
        fitText(t.canvasHome, 22, (s) => `400 ${s}px 'Space Mono', monospace`, 940),
        540,
        1636,
      );
      ctx.textAlign = "left";
    }
    return canvas;
  };

  const downloadCard = async (format: CardFormat) => {
    const canvas = await buildCard(format);
    if (!canvas) return;
    const a = document.createElement("a");
    a.download = `moon-or-rug-${format}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  /** Native share where the browser allows files (mobile, mostly);
      otherwise the honest fallback: the square card downloads and
      the run's text appears ready to copy. Nothing is faked. */
  const shareRun = async () => {
    const canvas = await buildCard("square");
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    if (blob) {
      const file = new File([blob], "moon-or-rug.png", { type: "image/png" });
      const nav = navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
      };
      if (nav.canShare?.({ files: [file] }) && navigator.share) {
        try {
          await navigator.share({ files: [file], text: shareText, title: "MOON OR RUG" });
          return;
        } catch {
          /* dismissed — fall through to the download path */
        }
      }
    }
    await downloadCard("square");
    setShowShareText(true);
  };

  const copyShareText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch {
      /* the text stays visible for a manual copy */
    }
  };

  return (
    <div className="rise mt-6 w-full max-w-md text-center">
      <div className="art-stage mx-auto w-44 overflow-hidden rounded-3xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={story.art} alt="" className="art-blend w-44" width={176} height={176} />
      </div>
      <h2 className={`mt-4 font-display text-4xl ${meta.graffiti ? "graf-lime" : ""}`}>
        {t.runOver}
      </h2>
      <p
        className={`mt-3 leading-tight text-ink/90 ${
          meta.tagFont ? "font-tag text-[24px]" : "font-display text-lg"
        }`}
      >
        “{story.phrase}”
      </p>
      <dl className="mt-5 grid grid-cols-3 gap-3 font-mono">
        <div className="rounded-xl bg-card px-2 py-3 outline outline-edge">
          <dt className="text-[11px] text-mute">{t.hudScore}</dt>
          <dd className="text-xl text-moon">{score}</dd>
        </div>
        <div className="rounded-xl bg-card px-2 py-3 outline outline-edge">
          <dt className="text-[11px] text-mute">{t.statBestStreak}</dt>
          <dd className="text-xl text-gold">{bestStreak}×</dd>
        </div>
        <div className="rounded-xl bg-card px-2 py-3 outline outline-edge">
          <dt className="text-[11px] text-mute">{t.statCalled}</dt>
          <dd className="text-xl">{correct}/{answered}</dd>
        </div>
      </dl>
      <p className="mt-3 font-mono text-xs leading-relaxed text-mute">
        {t.scoreBuilt(correct, SCORE_BASE, basePts, speedPts, streakPts)}
      </p>
      {firstRugAt != null && (
        <p className="mt-2 font-mono text-sm text-gold">{t.firstRugLine(firstRugAt)}</p>
      )}
      <div className="mt-6 grid gap-3">
        <button
          type="button"
          onClick={onAgain}
          className="sticker-btn -rotate-1 rounded-2xl bg-moon py-4 font-display text-xl text-black transition hover:brightness-110"
        >
          {t.againBtn}
        </button>
        <button
          type="button"
          onClick={() => void shareRun()}
          className="sticker-btn rotate-[0.6deg] rounded-2xl border-2 border-gold bg-card py-3.5 font-display text-lg text-gold transition hover:brightness-125"
        >
          {t.shareBtn}
        </button>
        {/* The three formats, each a real composition — pick your wall. */}
        <div className="flex items-stretch justify-center gap-2">
          {(["wide", "square", "story"] as CardFormat[]).map((f, i) => (
            <button
              key={f}
              type="button"
              onClick={() => void downloadCard(f)}
              className={`sticker-btn flex-1 rounded-xl border border-edge bg-mesa px-2 py-2.5 font-mono text-xs text-mute transition hover:border-gold hover:text-ink ${
                i === 0 ? "-rotate-1" : i === 2 ? "rotate-1" : ""
              }`}
            >
              ↓ {f === "wide" ? t.fmtWide : f === "square" ? t.fmtSquare : t.fmtStory}
            </button>
          ))}
        </div>
        {showShareText && (
          <div className="rise rounded-2xl border border-dashed border-gold/60 bg-mesa p-3 text-left">
            <p className="font-mono text-xs leading-relaxed text-ink/90">{shareText}</p>
            <button
              type="button"
              onClick={() => void copyShareText()}
              className="mt-2 rounded-lg bg-gold px-3 py-1.5 font-display text-sm text-black transition hover:brightness-110"
            >
              {copied ? t.copiedNote : t.copyBtn}
            </button>
          </div>
        )}
        <Link href="/verdict" className="py-1 text-sm text-mute underline">
          {t.verdictLink}
        </Link>
        {/* The run ends by pointing home: the bridge strip is the
            last thing on the game-over screen. */}
        <SwarmBridge />
      </div>
    </div>
  );
}
