import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export interface AiChapterIntro {
  title: string;
  bigIdea: string;
  keyVerse: {
    reference: string;
    text: string;
  };
  chapterFlow: {
    verses: string;
    summary: string;
  }[];
  christocentricConnection: string;
}

export interface AiChapterIbs {
  observationQuestions: string[];
  keyTerms: {
    term: string;
    meaning: string;
  }[];
  suggestedSpacepets: {
    letter: string;
    title: string;
    prompt: string;
  }[];
}

export interface AiChapterContext {
  historicalEra: string;
  originalAudience: string;
  geographicalSetting: string;
  culturalCustoms: string[];
}

export interface CachedChapterGuide {
  bookSlug: string;
  chapter: number;
  intro?: AiChapterIntro;
  ibs?: AiChapterIbs;
  context?: AiChapterContext;
  updatedAt?: string;
}

export type AiGuideTab = "intro" | "ibs" | "context";

function guideDocId(bookSlug: string, chapter: number): string {
  return `${bookSlug.toLowerCase()}-${chapter}`;
}

function localKey(uid: string, bookSlug: string, chapter: number): string {
  return `ibs_guide_${uid}_${guideDocId(bookSlug, chapter)}`;
}

function readLocalGuide(
  uid: string,
  bookSlug: string,
  chapter: number
): CachedChapterGuide | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(localKey(uid, bookSlug, chapter));
    if (!raw) return null;
    return JSON.parse(raw) as CachedChapterGuide;
  } catch {
    return null;
  }
}

function writeLocalGuide(
  uid: string,
  bookSlug: string,
  chapter: number,
  partial: Partial<CachedChapterGuide>
): void {
  if (typeof window === "undefined") return;
  try {
    const existing = readLocalGuide(uid, bookSlug, chapter) || {
      bookSlug,
      chapter,
    };
    const merged: CachedChapterGuide = {
      ...existing,
      ...partial,
      bookSlug,
      chapter,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(localKey(uid, bookSlug, chapter), JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
}

export async function getCachedChapterGuide(
  uid: string,
  bookSlug: string,
  chapter: number
): Promise<CachedChapterGuide | null> {
  const docId = guideDocId(bookSlug, chapter);
  try {
    const ref = doc(db, "users", uid, "chapterGuides", docId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as CachedChapterGuide;
      writeLocalGuide(uid, bookSlug, chapter, data);
      return data;
    }
  } catch (err) {
    console.warn("Firestore chapter guide read fallback to local cache:", err);
  }
  return readLocalGuide(uid, bookSlug, chapter);
}

export async function saveCachedChapterGuideSection<T extends AiGuideTab>(
  uid: string,
  bookSlug: string,
  chapter: number,
  tab: T,
  payload: T extends "intro"
    ? AiChapterIntro
    : T extends "ibs"
    ? AiChapterIbs
    : AiChapterContext
): Promise<void> {
  const partial: Partial<CachedChapterGuide> = {
    bookSlug,
    chapter,
    [tab]: payload,
    updatedAt: new Date().toISOString(),
  };

  writeLocalGuide(uid, bookSlug, chapter, partial);

  try {
    const ref = doc(db, "users", uid, "chapterGuides", guideDocId(bookSlug, chapter));
    await setDoc(ref, partial, { merge: true });
  } catch (err) {
    console.warn("Could not write chapter guide to Firestore (deploy firestore.rules if needed):", err);
  }
}
