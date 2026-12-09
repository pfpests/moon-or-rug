"use client";

// BOOT SCENE — the deck getting shuffled (founder, 2026-12-09:
// "como un mazo animado, con las cartas barajándose, algo visual,
// bien montado"). Not a spinner and not a fake progress bar: the
// loading screen IS this game's deck being prepared — stack, split,
// riffle, gather, cut, loop — while the creature presides over it
// and the swarm's lines rotate underneath. It paints with the very
// first frame (it is part of the shell), covers exactly the real
// wait for the deck, and leaves as a montage: one last gather, the
// deck shrinks back, the first game card stamps in over it, and the
// wall fades. With prefers-reduced-motion it is a still fan of
// cards, the creature, and a single line.

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import { Spray } from "./Spray";

/** Deterministic jitter — identical in the prerender and at
    hydration, so the choreography never jumps on mount. */
function rnd(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const N = 12;

function CardFace() {
  // A miniature of the real game card: square scene on top, its
  // name strip underneath — never a cropped slice of the creature.
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border-[3px] border-[#f2f6ff] bg-card shadow-[5px_6px_0_rgba(0,0,0,0.45)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/token/token-master.png"
        alt=""
        className="h-[92px] w-full object-cover"
        width={92}
        height={92}
      />
      <div className="flex flex-1 items-center justify-center bg-mesa font-display text-[8px] tracking-[0.18em] text-ink">
        MOON OR RUG
      </div>
    </div>
  );
}

function CardBack() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border-[3px] border-[#f2f6ff] shadow-[5px_6px_0_rgba(0,0,0,0.45)]"
      style={{
        background:
          "repeating-linear-gradient(45deg, #0d1730 0 10px, #0a1122 10px 20px)",
      }}
    >
      <Spray color="#FF2E9A" size={46} className="absolute -right-2 -top-2 opacity-50" />
      <Spray color="#C8FF1F" size={38} className="absolute -bottom-2 -left-2 opacity-40" />
      <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold font-display text-[11px] text-gold">
        M·R
      </span>
    </div>
  );
}

export function ShuffleScene({ leaving }: { leaving: boolean }) {
  const { t } = useLocale();
  const lines = useMemo(
    () => [t.loadingTitle, t.loadingShuffle, t.loadingFreeze],
    [t],
  );
  const [lineIdx, setLineIdx] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) return;
    const iv = setInterval(
      () => setLineIdx((i) => (i + 1) % lines.length),
      1600,
    );
    return () => clearInterval(iv);
  }, [lines.length]);

  const cards = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const leftHalf = i % 2 === 0;
        return {
          i,
          face: i === N - 1 || i % 5 === 3,
          sx: (leftHalf ? -1 : 1) * (84 + rnd(i, 1) * 18),
          sr: (leftHalf ? -1 : 1) * (6 + rnd(i, 2) * 8),
          jrot: (rnd(i, 3) - 0.5) * 3.2,
          cutx: i >= N - 5 ? 66 : 0, // the top half makes the cut
          ly: leftHalf ? -54 : -28, // halves riffle at different heights
          delay: (i - N / 2) * 26,
          z: i + 1,
        };
      }),
    [],
  );

  return (
    <div
      data-shuffle-scene
      className={`shuffle-root fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-mesa ${
        leaving ? "shuffle-leaving" : ""
      }`}
      aria-hidden={leaving}
    >
      <Spray color="#FF2E9A" size={150} className="absolute -left-6 top-16 opacity-50" />
      <Spray color="#C8FF1F" size={120} className="absolute -right-4 bottom-24 opacity-40" />

      {/* The creature presides over its own deck — the character
          itself, not another card: no sticker border, the intro's
          own stage treatment. */}
      <div className="relative z-10 -mb-9">
        <div className="art-stage breathe w-32 overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/token/token-master.png"
            alt="The token creature sniffing over the deck"
            className="art-blend w-32"
            width={128}
            height={128}
          />
        </div>
        <span aria-hidden className="spark" style={{ left: "58%", top: "-6%", animationDelay: "0.2s" }} />
        <span aria-hidden className="spark" style={{ left: "70%", top: "2%", animationDelay: "0.55s", animationDuration: "0.75s" }} />
        <span aria-hidden className="spark" style={{ left: "48%", top: "-10%", animationDelay: "0.8s", animationDuration: "1.05s" }} />
      </div>

      {/* The deck itself, mid-shuffle. */}
      <div className="shuffle-deck relative h-[240px] w-[360px]">
        {cards.map((c) => (
          <div
            key={c.i}
            className="shuffle-card h-32 w-[92px]"
            style={
              {
                zIndex: c.z,
                animationDelay: reduced ? undefined : `${c.delay}ms`,
                transform: reduced
                  ? `translateX(${(c.i - (N - 1) / 2) * 15}px) rotate(${(c.i - (N - 1) / 2) * 4.5}deg)`
                  : undefined,
                animation: reduced ? "none" : undefined,
                "--sx": `${c.sx}px`,
                "--ly": `${c.ly}px`,
                "--sr": `${c.sr}deg`,
                "--jrot": `${c.jrot}deg`,
                "--cutx": `${c.cutx}px`,
              } as React.CSSProperties
            }
          >
            {c.face ? <CardFace /> : <CardBack />}
          </div>
        ))}

        {/* The exit stamp: the first game card, slapped over the deck. */}
        <div
          className="shuffle-hero absolute left-1/2 top-1/2 z-30 h-[154px] w-[110px]"
          style={{ marginLeft: -55, marginTop: -77 }}
        >
          <CardFace />
        </div>
      </div>

      {/* The swarm talks while it shuffles — real lines, no fake %. */}
      <p
        key={reduced ? 0 : lineIdx}
        className="rise mt-1 max-w-md px-6 text-center font-display text-xl leading-snug"
      >
        {reduced ? lines[0] : lines[lineIdx]}
      </p>
      <p className="mt-2 font-mono text-[11px] tracking-[0.3em] text-mute">
        MOON OR RUG
      </p>
    </div>
  );
}
