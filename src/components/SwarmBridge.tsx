"use client";

import { useLocale } from "@/lib/i18n/context";
import { Spray } from "./Spray";

// THE TRAFFIC BRIDGE — every experience in this app ends by
// pointing at the swarm's home: this game is one corner of
// pfpests.xyz, and the strip says so in the swarm's own voice,
// with the SWARM ARCADE as the second door. External links open
// in a new tab with noopener — the game stays open behind you.

export function SwarmBridge() {
  const { t, meta } = useLocale();
  return (
    <section className="rise relative mx-auto mt-10 w-full max-w-md -rotate-[0.5deg] overflow-hidden rounded-3xl border-[3px] border-[#f2f6ff] bg-card p-5 text-center shadow-[8px_10px_0_rgba(0,0,0,0.45)]">
      <Spray color="#FF2E9A" size={84} className="absolute -right-3 -top-3 opacity-60" />
      <Spray color="#C8FF1F" size={64} className="absolute -bottom-2 -left-2 opacity-50" />
      <p className={`tag-tape relative text-[21px] ${meta.tagFont ? "" : "tag-safe text-base"}`}>
        {t.bridgeTitle}
      </p>
      <p className="relative mt-3 text-sm leading-relaxed text-mute">{t.bridgeBody}</p>
      <div className="relative mt-4 grid gap-2.5">
        <a
          href="https://pfpests.xyz"
          target="_blank"
          rel="noopener noreferrer"
          className="sticker-btn -rotate-1 whitespace-nowrap rounded-2xl bg-moon py-3 font-display text-base text-black transition hover:brightness-110"
        >
          {t.bridgeEnter} →
        </a>
        <a
          href="https://pfpests.xyz/arcade.html"
          target="_blank"
          rel="noopener noreferrer"
          className="sticker-btn rotate-[0.6deg] rounded-2xl border-2 border-pink bg-mesa py-2.5 font-display text-base text-pink transition hover:brightness-125"
        >
          {t.bridgeArcade}
        </a>
      </div>
    </section>
  );
}
