// Shared number formatting — client-safe (no server imports).
//
// v3 i18n: `makeFmt(locale, dict)` returns formatters that localize
// through Intl — currency, percent (with sign), and UTC stamps all
// follow the active language, including its digits. Age stays a
// compact unit string built from the dictionary's own units.
// The legacy named exports keep the original English behavior for
// the surfaces that still import them directly.

export interface AgeUnits {
  d: string;
  h: string;
  m: string;
  justNow: string;
}

export interface Fmt {
  fmtUsd: (v: number | null) => string;
  fmtPct: (v: number | null, digits?: number) => string;
  /** Compact age from hours: "3d 4h", "5h", "12m" in local units. */
  fmtAge: (hours: number | null) => string;
  fmtStamp: (unixSeconds: number) => string;
  fmtPrice: (v: number | null) => string;
}

export function makeFmt(locale: string, units: AgeUnits): Fmt {
  const usdCompact = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  });
  const usdPlain = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const usdSig = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumSignificantDigits: 3,
  });
  const priceMid = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
  const stampFmt = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  });

  return {
    fmtUsd(v) {
      if (v == null) return "—";
      if (v >= 1000) return usdCompact.format(v);
      if (v >= 0.01) return usdPlain.format(v);
      if (v > 0) return usdSig.format(v);
      return usdPlain.format(0);
    },
    fmtPct(v, digits = 1) {
      if (v == null) return "—";
      return new Intl.NumberFormat(locale, {
        style: "percent",
        signDisplay: "exceptZero",
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(v / 100);
    },
    fmtAge(hours) {
      if (hours == null) return "—";
      if (hours < 1) return units.justNow;
      if (hours < 48) return `${Math.max(1, Math.round(hours))}${units.h}`;
      const d = Math.floor(hours / 24);
      const h = Math.round(hours - d * 24);
      return h > 0 ? `${d}${units.d} ${h}${units.h}` : `${d}${units.d}`;
    },
    fmtStamp(unixSeconds) {
      return `${stampFmt.format(new Date(unixSeconds * 1000))} UTC`;
    },
    fmtPrice(v) {
      if (v == null) return "—";
      if (v >= 0.01) return priceMid.format(v);
      if (v > 0) return usdSig.format(v);
      return usdPlain.format(0);
    },
  };
}

const enFmt = makeFmt("en", { d: "d", h: "h", m: "m", justNow: "just now" });

export const fmtUsd = enFmt.fmtUsd;
export const fmtPct = enFmt.fmtPct;
export const fmtPrice = enFmt.fmtPrice;
export const fmtStamp = enFmt.fmtStamp;

/** Legacy long-form age ("3 days") — kept for the report surfaces. */
export function fmtAge(hours: number | null): string {
  if (hours == null) return "—";
  if (hours < 24) return `${Math.max(1, Math.round(hours))} hours`;
  const days = hours / 24;
  if (days < 30) return `${days.toFixed(days < 3 ? 1 : 0)} days`;
  return `${(days / 30).toFixed(1)} months`;
}
