"use client";

/**
 * The language wall: the selector is a piece of the same wall the
 * game lives on — every language a hand-lettered tape tag, slapped
 * at a slight angle. The active language's tag is lime; the rest
 * alternate paper and pink. Visible from the first screen (it sits
 * in the header), one tap to open, one tap to switch.
 */
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import { LOCALES } from "@/lib/i18n/locales";

export function LanguageSelector() {
  const { locale, meta, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="tag-chip inline-flex items-center gap-1.5 rounded-md border border-edge bg-mesa px-2.5 py-1.5 font-display text-xs tracking-wide text-ink transition hover:border-gold"
      >
        <span aria-hidden>🌐</span>
        <span className={meta.tagFont ? "font-tag text-base leading-none" : ""}>
          {meta.native}
        </span>
        <span aria-hidden className={`text-[9px] text-mute transition-transform ${open ? "rotate-180" : ""}`}>▼</span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Language"
          className="rise absolute right-0 top-full z-50 mt-3 w-[19rem] max-w-[86vw] rounded-2xl border-2 border-edge bg-mesa p-3 shadow-[10px_12px_0_rgba(0,0,0,0.45)]"
        >
          <div className="flex flex-wrap gap-x-1.5 gap-y-2.5">
            {LOCALES.map((l, i) => {
              const active = l.code === locale;
              return (
                <button
                  key={l.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLocale(l.code);
                    setOpen(false);
                  }}
                  className={`px-2.5 py-1 text-[19px] leading-tight transition hover:scale-105 ${
                    active
                      ? "bg-moon text-black shadow-[3px_3px_0_rgba(0,0,0,0.5)]"
                      : i % 3 === 2
                        ? "tag-tape-pink text-white"
                        : "tag-tape"
                  } ${l.tagFont ? "font-tag" : "font-display text-[13px]"}`}
                  style={{ transform: `rotate(${i % 2 === 0 ? -1.4 : 1.2}deg)` }}
                >
                  {l.native}
                </button>
              );
            })}
          </div>
          <p className="mt-3 font-mono text-[10px] leading-relaxed text-mute">
            17 languages — the FIB set. MOON, RUG and the pests keep
            their names in all of them.
          </p>
        </div>
      )}
    </div>
  );
}
