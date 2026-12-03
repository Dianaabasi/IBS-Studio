export type TranslationId = "KJV" | "BSB" | "WEB" | "ASV" | "BBE" | "DARBY";

export interface TranslationMeta {
  id: TranslationId;
  apiCode: "kjv" | "bsb" | "web" | "asv" | "bbe" | "darby";
  name: string;
  shortDesc: string;
  year: string;
  type: "Formal Equivalence" | "Contemporary" | "Literal Study" | "Simplified";
}

export const SUPPORTED_TRANSLATIONS: TranslationMeta[] = [
  {
    id: "KJV",
    apiCode: "kjv",
    name: "King James Version",
    shortDesc: "Classic, reverent Elizabethan cadence (1611/1769)",
    year: "1769",
    type: "Formal Equivalence",
  },
  {
    id: "BSB",
    apiCode: "bsb",
    name: "Berean Standard Bible",
    shortDesc: "Modern, clear, and accurate contemporary English",
    year: "2023",
    type: "Contemporary",
  },
  {
    id: "WEB",
    apiCode: "web",
    name: "World English Bible",
    shortDesc: "Readable modern English public-domain translation",
    year: "2000",
    type: "Contemporary",
  },
  {
    id: "ASV",
    apiCode: "asv",
    name: "American Standard Version",
    shortDesc: "Literal formal accuracy with modernized punctuation",
    year: "1901",
    type: "Formal Equivalence",
  },
  {
    id: "BBE",
    apiCode: "bbe",
    name: "Bible in Basic English",
    shortDesc: "Clear, accessible ~1,000-word vocabulary for plain reading",
    year: "1965",
    type: "Simplified",
  },
  {
    id: "DARBY",
    apiCode: "darby",
    name: "Darby Bible",
    shortDesc: "Close literal rendering suited for inductive word study",
    year: "1890",
    type: "Literal Study",
  },
];

const LEGACY_TRANSLATION_MAP: Record<string, TranslationId> = {
  KJV: "KJV",
  BSB: "BSB",
  WEB: "WEB",
  ASV: "ASV",
  BBE: "BBE",
  DARBY: "DARBY",
  YLT: "DARBY",
  NKJV: "ASV",
  NIV: "BSB",
  TPT: "WEB",
  ERV: "BBE",
};

export function normalizeTranslationId(raw?: string | null): TranslationId {
  if (!raw) return "KJV";
  return LEGACY_TRANSLATION_MAP[raw.toUpperCase()] || "KJV";
}

export function getTranslationMeta(id: TranslationId): TranslationMeta {
  return (
    SUPPORTED_TRANSLATIONS.find((tr) => tr.id === id) ||
    SUPPORTED_TRANSLATIONS[0]
  );
}
