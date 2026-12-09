/**
 * The locale set is FIB's own — the house i18n set, verified in
 * ~/workspace/fib/packages/i18n/messages/ (17 message files). MOON OR
 * RUG ships in exactly these languages, no more, no fewer.
 *
 * `graffiti` marks whether the house display treatment (Syne with a
 * hard offset shadow / outline) renders this locale's script safely:
 * Syne and Caveat Brush are Latin faces. For Cyrillic, Arabic, CJK,
 * Thai and Devanagari, titles fall back to the system display stack
 * with NO stroke/shadow treatment (glyphs first, style second) — the
 * layout, colors and sticker system stay identical. Arabic renders
 * LTR inside this game's layout; its copy is translated, the chrome
 * does not mirror.
 */
export interface LocaleMeta {
  code: string;
  /** Name shown in the selector, in the language itself. */
  native: string;
  graffiti: boolean;
  /** Caveat Brush (the hand tag face) covers this script. */
  tagFont: boolean;
}

export const LOCALES: LocaleMeta[] = [
  { code: "en", native: "English", graffiti: true, tagFont: true },
  { code: "es", native: "Español", graffiti: true, tagFont: true },
  { code: "fr", native: "Français", graffiti: true, tagFont: true },
  { code: "de", native: "Deutsch", graffiti: true, tagFont: true },
  { code: "it", native: "Italiano", graffiti: true, tagFont: true },
  { code: "pt", native: "Português", graffiti: true, tagFont: true },
  { code: "id", native: "Bahasa Indonesia", graffiti: true, tagFont: true },
  { code: "tr", native: "Türkçe", graffiti: true, tagFont: true },
  { code: "vi", native: "Tiếng Việt", graffiti: true, tagFont: false },
  { code: "ru", native: "Русский", graffiti: false, tagFont: false },
  { code: "ar", native: "العربية", graffiti: false, tagFont: false },
  { code: "hi", native: "हिन्दी", graffiti: false, tagFont: false },
  { code: "th", native: "ไทย", graffiti: false, tagFont: false },
  { code: "ja", native: "日本語", graffiti: false, tagFont: false },
  { code: "ko", native: "한국어", graffiti: false, tagFont: false },
  { code: "zh", native: "简体中文", graffiti: false, tagFont: false },
  { code: "zh-TW", native: "繁體中文", graffiti: false, tagFont: false },
];

export const DEFAULT_LOCALE = "en";

export function localeMeta(code: string): LocaleMeta {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}

/** Match a browser language tag to our set (exact, then prefix). */
export function matchLocale(tag: string | undefined | null): string {
  if (!tag) return DEFAULT_LOCALE;
  const exact = LOCALES.find((l) => l.code.toLowerCase() === tag.toLowerCase());
  if (exact) return exact.code;
  const prefix = tag.split("-")[0].toLowerCase();
  const byPrefix = LOCALES.find((l) => l.code.split("-")[0].toLowerCase() === prefix);
  return byPrefix ? byPrefix.code : DEFAULT_LOCALE;
}
