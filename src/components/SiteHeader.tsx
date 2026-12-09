"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/context";
import { LanguageSelector } from "./LanguageSelector";
import { SwarmBridge } from "./SwarmBridge";

// Brand line for the whole app (founder's v2 ruling): this is the PFP
// swarm's game. The swarm's face leads — FIB inside a gold ring. The
// TIDElabs probeta does not stamp these pages; TIDElabs signs once,
// discreetly, in the footer: "Built by TIDElabs".
// Chrome copy (nav, footer) is localized in all 17 FIB languages;
// the brand lockup itself — MOON or RUG · PFP SWARM — never changes.

export function SiteHeader({ active }: { active: "game" | "verdict" | "radar" }) {
  const { t, meta } = useLocale();
  const link = (key: string, href: string, label: string) => (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 text-sm whitespace-nowrap ${
        active === key
          ? "bg-card font-bold text-ink outline outline-edge"
          : "text-mute hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <header className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <Link href="/" className="flex items-center gap-2.5 self-start">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/characters/fib.png"
          alt="FIB, of the PFP swarm"
          className="h-10 w-10 -rotate-3 rounded-full object-cover shadow-[3px_3px_0_rgba(0,0,0,0.5)] ring-[3px] ring-[#f2f6ff]"
          width={40}
          height={40}
        />
        <span className="graf-sm font-display text-lg tracking-tight whitespace-nowrap">
          MOON <span className="text-mute">or</span> RUG
        </span>
        <span className={`tag-tape tag-tape-pink ${meta.tagFont ? "text-base" : "font-display text-[11px]"}`}>PFP SWARM</span>
      </Link>
      <div className="flex items-center gap-2 self-start sm:self-auto">
        <nav className="flex items-center gap-1">
          {link("game", "/", t.navPlay)}
          {link("verdict", "/verdict", t.navVerdict)}
          {link("radar", "/radar", t.navRadar)}
        </nav>
        <LanguageSelector />
      </div>
    </header>
  );
}

export function SiteFooter({ hideBridge = false }: { hideBridge?: boolean }) {
  const { t } = useLocale();
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 pb-8 pt-4">
      {/* The bridge strip closes every page — except when the
          game-over screen already carries it (the run's own end),
          so it never appears twice in one view. */}
      {!hideBridge && <SwarmBridge />}
      <p className="mt-8 text-center text-xs text-mute">
        {t.footerLine} · A game by the PFP swarm · Built by TIDElabs ·{" "}
        <a
          href="https://pfpests.xyz"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold underline decoration-dotted underline-offset-2 transition hover:text-ink"
        >
          {t.footerHome}
        </a>
      </p>
    </footer>
  );
}
