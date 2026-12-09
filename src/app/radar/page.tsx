"use client";

// Radar — the game's training, minus the game. Paste a Solana token
// address, get the plain-language live read with the real figures.

import { useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { TokenAvatar } from "@/components/TokenAvatar";
import type { RadarRead } from "@/lib/radar/radar";
import { useLocale } from "@/lib/i18n/context";

export default function RadarPage() {
  const { t, fmt } = useLocale();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [read, setRead] = useState<RadarRead | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = token.trim();
    if (!t) return;
    setLoading(true);
    setError(null);
    setRead(null);
    try {
      const r = await fetch(`/api/radar?token=${encodeURIComponent(t)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Something went wrong");
      setRead(d as RadarRead);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const verdictColor =
    read?.verdict === "LOOKS CALM"
      ? "text-moon border-moon"
      : read?.verdict === "HANDLE WITH CARE"
        ? "text-gold border-gold"
        : "text-rug border-rug";

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="radar" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12">
        <div className="mx-auto max-w-md">
          <div className="text-center">
            <h1 className="graf font-display text-5xl">RADAR</h1>
            <p className="mt-3 text-mute">{t.radarBody}</p>
          </div>

          <form onSubmit={submit} className="mt-6">
            <input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder={t.pastePlaceholder}
              className="w-full rounded-2xl border border-edge bg-card px-4 py-4 font-mono text-sm outline-none placeholder:text-mute/60 focus:border-gold"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-3 w-full rounded-2xl bg-ink py-4 font-display text-lg text-mesa transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? t.radarLoading : t.radarCheckBtn}
            </button>
          </form>
          {error && <p className="mt-3 text-center text-sm text-rug">{error}</p>}

          {read && (
            <article className="rise sticker-card-r mt-8 rounded-3xl bg-card p-5">
              <div className="flex items-center gap-3">
                <TokenAvatar imageUrl={read.imageUrl} symbol={read.symbol} size={48} />
                <div>
                  <p className="font-display text-xl leading-tight">{read.name}</p>
                  <p className="font-mono text-xs text-mute">${read.symbol} · Solana</p>
                </div>
                <span className={`stamp ml-auto rounded-lg border-[3px] px-2.5 py-1 font-display text-base bg-mesa/70 ${verdictColor}`}>
                  {read.verdict}
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3 font-mono text-sm">
                <div className="rounded-xl bg-mesa px-3 py-2">
                  <dt className="text-[11px] text-mute">{t.statPoolAge}</dt>
                  <dd>{fmt.fmtAge(read.poolAgeHours)}</dd>
                </div>
                <div className="rounded-xl bg-mesa px-3 py-2">
                  <dt className="text-[11px] text-mute">{t.statLiquidityShort}</dt>
                  <dd>{fmt.fmtUsd(read.liquidityUsd)}</dd>
                </div>
                <div className="rounded-xl bg-mesa px-3 py-2">
                  <dt className="text-[11px] text-mute">{t.statBuysSells}</dt>
                  <dd>{read.buys24h} / {read.sells24h}</dd>
                </div>
                <div className="rounded-xl bg-mesa px-3 py-2">
                  <dt className="text-[11px] text-mute">{t.statMove24}</dt>
                  <dd className={read.change24hPct >= 0 ? "text-moon" : "text-rug"}>
                    {fmt.fmtPct(read.change24hPct)}
                  </dd>
                </div>
              </dl>

              <ul className="mt-5 space-y-2.5 text-[15px] leading-snug text-ink/90">
                {read.notes.map((n, i) => (
                  <li key={i} className="border-l-2 border-edge pl-3">{n}</li>
                ))}
              </ul>

              <Link
                href={`/verdict?token=${read.tokenAddress}`}
                className="mt-6 block rounded-2xl border border-edge py-3 text-center font-display transition hover:border-gold"
              >
                {t.tryCouncil}
              </Link>
            </article>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
