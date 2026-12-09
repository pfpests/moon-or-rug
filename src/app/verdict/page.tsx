"use client";

// SWARM VERDICT — paste a Solana contract, the ten pests vote.
// Every vote is computed on the server from its declared rule on real
// CoinGecko Pro data; every cell shows the figure the vote came from.
// A pest with no data says NO DATA. The official art of each pest is
// placed as-is.

import { useEffect, useRef, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Spray } from "@/components/Spray";
import { TokenAvatar } from "@/components/TokenAvatar";
import { Sparkline } from "@/components/Sparkline";
import { PESTS, type VerdictReport } from "@/lib/verdict/pests";
import { useLocale } from "@/lib/i18n/context";

export default function VerdictPage() {
  const { t, fmt, locale, meta } = useLocale();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<VerdictReport | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const t = token.trim();
    if (!t) return;
    setLoading(true);
    setError(null);
    setReport(null);
    try {
      const r = await fetch(`/api/verdict?token=${encodeURIComponent(t)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Something went wrong");
      setReport(d as VerdictReport);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const voteOf = (id: string) => report?.votes.find((v) => v.pestId === id);

  // Arriving from Radar with ?token= prefilled: convene automatically.
  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    const t = new URLSearchParams(window.location.search).get("token");
    if (t) {
      setToken(t);
      void (async () => {
        setLoading(true);
        try {
          const r = await fetch(`/api/verdict?token=${encodeURIComponent(t)}`);
          const d = await r.json();
          if (!r.ok) throw new Error(d.error ?? "Something went wrong");
          setReport(d as VerdictReport);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
          setLoading(false);
        }
      })();
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader active="verdict" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="graf font-display text-5xl leading-tight">SWARM VERDICT</h1>
          <p className={`tag-tape mt-3 text-[21px] ${meta.tagFont ? "" : "tag-safe text-base"}`}>
            {t.verdictTape}
          </p>
          <p className="mt-3 text-mute">{t.verdictBody}</p>
          <form onSubmit={submit} className="mt-6 flex gap-2">
            <input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder={t.pastePlaceholder}
              className="min-w-0 flex-1 rounded-2xl border border-edge bg-card px-4 py-3.5 font-mono text-sm outline-none placeholder:text-mute/60 focus:border-gold"
            />
            <button
              type="submit"
              disabled={loading}
              className="shrink-0 rounded-2xl bg-gold px-5 py-3.5 font-display text-base text-black transition hover:brightness-110 disabled:opacity-50"
            >
              {t.conveneBtn}
            </button>
          </form>
          {error && <p className="mt-3 text-sm text-rug">{error}</p>}
          {loading && (
            <p className="mt-3 font-mono text-xs text-mute">{t.verdictLoading}</p>
          )}
        </div>

        {report && (
          <div className="rise mt-12">
            {/* Token identity */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-center sm:text-left">
              <TokenAvatar imageUrl={report.analytics.imageUrl} symbol={report.analytics.symbol} size={64} />
              <div>
                <p className="font-display text-3xl leading-tight">{report.analytics.name}</p>
                <p className="font-mono text-xs text-mute">
                  ${report.analytics.symbol} · {report.analytics.tokenAddress.slice(0, 6)}…{report.analytics.tokenAddress.slice(-4)}
                </p>
              </div>
            </div>

            {/* THE TALLY — the council's scoreboard, dominant on the
                page: huge Syne numbers and the verdict stamped over
                them like a seal on the acta. */}
            <div className="mt-10 text-center">
              <p className="font-mono text-[11px] tracking-[0.3em] text-mute">{t.councilVoted}</p>
              {/* mt-9: the stamp hangs 36px above the numbers — it
                  needs its own air or it eats the heading (QA v3). */}
              <div className="relative mt-9 inline-block">
                <p className="font-display text-7xl leading-none tracking-tight sm:text-8xl">
                  <span className="text-moon">{report.tally.buy}</span>
                  <span className="mx-3 text-mute">–</span>
                  <span className="text-rug">{report.tally.sell}</span>
                </p>
                <Spray
                  color={report.verdict === "BUY" ? "#C8FF1F" : report.verdict === "SELL" ? "#FF3B30" : "#D9A441"}
                  size={104}
                  className="splat-in absolute -right-10 -top-14 sm:-right-16"
                />
                <span
                  className={`stamp absolute -right-4 -top-9 rotate-[-8deg] rounded-lg border-4 bg-mesa/80 px-3 py-1 font-display text-2xl sm:-right-10 ${
                    report.verdict === "BUY"
                      ? "border-moon text-moon"
                      : report.verdict === "SELL"
                        ? "border-rug text-rug"
                        : "border-gold text-gold"
                  }`}
                >
                  {report.verdict === "NO_CALL" ? "NO CALL" : report.verdict}
                </span>
              </div>
              <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-mute">{report.verdictLine}</p>
            </div>

            {/* The council row — the pests, bigger: this row is the
                product's face, it gets the room to prove it. */}
            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {PESTS.map((pest, i) => {
                const v = voteOf(pest.id);
                return (
                  <div
                    key={pest.id}
                    className={`rise rounded-3xl border-2 bg-card p-4 text-center shadow-[6px_7px_0_rgba(0,0,0,0.4)] ${
                      v?.vote === "NO_DATA" ? "border-dashed border-edge/70" : "border-edge"
                    }`}
                    style={{ animationDelay: `${i * 120}ms` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/characters/${pest.id}.png`}
                      alt={`${pest.name}, member of the swarm council`}
                      className="mx-auto h-28 w-28 rounded-2xl border-2 border-[#f2f6ff]/70 object-cover shadow-[4px_5px_0_rgba(0,0,0,0.45)]"
                      style={{ transform: `rotate(${i % 2 === 0 ? -1.2 : 1.2}deg)` }}
                      width={112}
                      height={112}
                    />
                    <p className="mt-3 font-display text-base">{pest.name}</p>
                    <p className="font-mono text-[10px] tracking-wide text-mute">{pest.signal}</p>
                    <p
                      className={`mx-auto mt-3 w-fit rounded-full px-4 py-1.5 font-display text-base ${
                        v?.vote === "BUY"
                          ? "bg-moon text-black"
                          : v?.vote === "SELL"
                            ? "bg-rug text-white"
                            : "bg-edge text-mute"
                      }`}
                    >
                      {v?.vote === "NO_DATA" ? t.noData : v?.vote ?? "…"}
                    </p>
                    {v?.figure && <p className="mt-2.5 font-mono text-sm">{v.figure}</p>}
                    <p className="mt-2 text-[13px] leading-relaxed text-mute">{v?.reason}</p>
                    {v?.vote === "NO_DATA" && (
                      <p className="mt-2 font-mono text-[10px] tracking-wide text-mute/70">
                        {t.shrugLine}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* The acta: analytics — with air. A record you can read
                at arm's length: bigger type, wider gaps, clear bands. */}
            <section className="mt-14 rounded-3xl border border-edge bg-card p-6 sm:p-10">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-2xl">{t.recordTitle}</h2>
                <span className="font-mono text-[11px] text-mute">
                  {t.dataPulled(
                    new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(
                      new Date(report.analytics.fetchedAt * 1000),
                    ),
                  )}
                </span>
              </div>

              <div className="mt-6">
                <Sparkline data={report.analytics.spark} height={96} />
                <p className="mt-1.5 font-mono text-[11px] text-mute">{t.sparkHours}</p>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-4 font-mono text-sm sm:grid-cols-4">
                <Stat label={t.statPrice} value={fmt.fmtPrice(report.analytics.priceUsd)} />
                <Stat label={t.statMove24} value={fmt.fmtPct(report.analytics.change24hPct)} tone={report.analytics.change24hPct != null ? (report.analytics.change24hPct >= 0 ? "moon" : "rug") : undefined} />
                <Stat label={t.statLiquidity} value={fmt.fmtUsd(report.analytics.liquidityUsd)} />
                <Stat label={t.statVolume24} value={fmt.fmtUsd(report.analytics.volume24hUsd)} />
                <Stat label={t.statFdv} value={fmt.fmtUsd(report.analytics.fdvUsd)} />
                <Stat label={t.statPoolAge} value={fmt.fmtAge(report.analytics.poolAgeHours)} />
                <Stat label={t.statBuysSells} value={report.analytics.buys24h != null ? `${report.analytics.buys24h} / ${report.analytics.sells24h}` : "—"} />
                <Stat label={t.statTop10} value={report.analytics.top10HoldersPct != null ? fmt.fmtPct(report.analytics.top10HoldersPct, 1).replace("+", "") : "—"} />
              </dl>

              {report.analytics.flags.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {report.analytics.flags.map((f) => (
                    <span key={f} className="rounded-full border border-rug/60 px-3 py-1 font-mono text-[11px] text-rug">
                      ⚠ {f}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-12">
                <div>
                  <h3 className="font-display text-lg text-moon">{t.whyBuy}</h3>
                  {report.whyBuy.length === 0 ? (
                    <p className="mt-3 text-[15px] leading-relaxed text-mute">{t.nobodyCase}</p>
                  ) : (
                    <ul className="mt-3 list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-ink/90">
                      {report.whyBuy.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  )}
                </div>
                <div>
                  <h3 className="font-display text-lg text-rug">{t.whySell}</h3>
                  {report.whySell.length === 0 ? (
                    <p className="mt-3 text-[15px] leading-relaxed text-mute">{t.nobodyCase}</p>
                  ) : (
                    <ul className="mt-3 list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-ink/90">
                      {report.whySell.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  )}
                </div>
              </div>

              <details className="mt-10 text-sm leading-relaxed text-mute">
                <summary className="cursor-pointer font-display text-ink">{t.rulesTitle}</summary>
                <ul className="mt-3 space-y-1.5">
                  {PESTS.map((p) => (
                    <li key={p.id}>
                      <span className="font-mono text-xs">{p.name} · {p.signal}:</span> {p.rule}
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "moon" | "rug" }) {
  return (
    <div className="rounded-xl bg-mesa px-3.5 py-3">
      <dt className="text-[10px] tracking-wide text-mute">{label}</dt>
      <dd className={`mt-1 text-base ${tone === "moon" ? "text-moon" : tone === "rug" ? "text-rug" : ""}`}>{value}</dd>
    </div>
  );
}
