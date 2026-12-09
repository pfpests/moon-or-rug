"use client";

/**
 * Locale state for the whole app. Detection order on first mount:
 * the player's saved choice (localStorage) → their browser language
 * matched against the FIB set → English. The choice persists; the
 * selector lives in the header, visible from the first screen.
 * Initial render is English so server and first client paint agree.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { makeFmt, type Fmt } from "../format";
import { DICTS, type Dict } from "./dict";
import { DEFAULT_LOCALE, localeMeta, matchLocale, type LocaleMeta } from "./locales";

export interface LocaleCtx {
  locale: string;
  meta: LocaleMeta;
  t: Dict;
  fmt: Fmt;
  setLocale: (code: string) => void;
}

const Ctx = createContext<LocaleCtx | null>(null);
const STORAGE_KEY = "mor-locale";

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<string>(DEFAULT_LOCALE);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      /* private mode — detection only */
    }
    const initial = saved && DICTS[saved] ? saved : matchLocale(navigator.language);
    if (initial !== DEFAULT_LOCALE) setLocaleState(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((code: string) => {
    if (!DICTS[code]) return;
    setLocaleState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<LocaleCtx>(() => {
    const t = DICTS[locale] ?? DICTS[DEFAULT_LOCALE];
    return {
      locale,
      meta: localeMeta(locale),
      t,
      fmt: makeFmt(locale, { d: t.ageD, h: t.ageH, m: t.ageM, justNow: t.justNow }),
      setLocale,
    };
  }, [locale, setLocale]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLocale(): LocaleCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLocale outside LocaleProvider");
  return ctx;
}
