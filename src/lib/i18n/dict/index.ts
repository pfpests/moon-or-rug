import type { Dict } from "./en";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { de } from "./de";
import { it } from "./it";
import { pt } from "./pt";
import { id } from "./id";
import { tr } from "./tr";
import { vi } from "./vi";
import { ru } from "./ru";
import { ar } from "./ar";
import { hi } from "./hi";
import { th } from "./th";
import { ja } from "./ja";
import { ko } from "./ko";
import { zh } from "./zh";
import { zhTW } from "./zh-TW";

export type { Dict };

/** All 17 FIB locales, fully translated. Keyed by locale code. */
export const DICTS: Record<string, Dict> = {
  en,
  es,
  fr,
  de,
  it,
  pt,
  id,
  tr,
  vi,
  ru,
  ar,
  hi,
  th,
  ja,
  ko,
  zh,
  "zh-TW": zhTW,
};
