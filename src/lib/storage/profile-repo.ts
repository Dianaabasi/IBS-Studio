import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import {
  isValidAudioVoice,
  type AudioVoiceId,
} from "@/lib/bible-data/audio-voices";

export type { AudioVoiceId };

export type StudyFocusOption =
  | "Personal Devotions"
  | "Small Group Teaching"
  | "Exegetical Preaching"
  | "Academic Research";

export type ReaderFontSize = "sm" | "base" | "lg" | "xl";
export type ReaderFontFamily = "serif" | "sans";
export type AudioSpeedOption = 0.85 | 1 | 1.25 | 1.5;

export interface ChapterBookmark {
  bookSlug: string;
  chapterNumber: number;
  savedAt: string;
}

export interface UserProfilePrefs {
  displayName: string;
  bio?: string;
  church: string;
  studyFocus: StudyFocusOption;
  preferredTranslation: string;
  readerFontSize?: ReaderFontSize;
  readerFontFamily?: ReaderFontFamily;
  audioSpeed?: AudioSpeedOption;
  audioVoice?: AudioVoiceId;
  bookmarkedChapters?: ChapterBookmark[];
  updatedAt?: string;
}

const VALID_FONT_SIZES = new Set<ReaderFontSize>(["sm", "base", "lg", "xl"]);
const VALID_FONT_FAMILIES = new Set<ReaderFontFamily>(["serif", "sans"]);
const VALID_AUDIO_SPEEDS = new Set<number>([0.85, 1, 1.25, 1.5]);

export function parseChapterBookmarks(raw: unknown): ChapterBookmark[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: ChapterBookmark[] = [];

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const bookSlug = typeof obj.bookSlug === "string" ? obj.bookSlug.trim() : "";
    const chapterNumber =
      typeof obj.chapterNumber === "number" && Number.isInteger(obj.chapterNumber)
        ? obj.chapterNumber
        : 0;
    const savedAt =
      typeof obj.savedAt === "string" ? obj.savedAt : new Date().toISOString();

    if (!bookSlug || chapterNumber < 1) continue;
    const key = `${bookSlug}:${chapterNumber}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ bookSlug, chapterNumber, savedAt });
  }

  return result;
}

export async function getUserProfilePrefs(
  uid: string
): Promise<Partial<UserProfilePrefs> | null> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data() as Record<string, unknown>;

  return {
    displayName: typeof data.displayName === "string" ? data.displayName : undefined,
    bio: typeof data.bio === "string" ? data.bio : undefined,
    church: typeof data.church === "string" ? data.church : undefined,
    studyFocus:
      typeof data.studyFocus === "string"
        ? (data.studyFocus as StudyFocusOption)
        : undefined,
    preferredTranslation:
      typeof data.preferredTranslation === "string"
        ? data.preferredTranslation
        : undefined,
    readerFontSize:
      typeof data.readerFontSize === "string" &&
      VALID_FONT_SIZES.has(data.readerFontSize as ReaderFontSize)
        ? (data.readerFontSize as ReaderFontSize)
        : undefined,
    readerFontFamily:
      typeof data.readerFontFamily === "string" &&
      VALID_FONT_FAMILIES.has(data.readerFontFamily as ReaderFontFamily)
        ? (data.readerFontFamily as ReaderFontFamily)
        : undefined,
    audioSpeed:
      typeof data.audioSpeed === "number" && VALID_AUDIO_SPEEDS.has(data.audioSpeed)
        ? (data.audioSpeed as AudioSpeedOption)
        : undefined,
    audioVoice: isValidAudioVoice(data.audioVoice) ? data.audioVoice : undefined,
    bookmarkedChapters: parseChapterBookmarks(data.bookmarkedChapters),
  };
}

export async function saveUserProfilePrefs(
  uid: string,
  prefs: Partial<UserProfilePrefs>
): Promise<void> {
  const ref = doc(db, "users", uid);
  await setDoc(
    ref,
    {
      ...prefs,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function saveBookmarkedChapters(
  uid: string,
  bookmarks: ChapterBookmark[]
): Promise<void> {
  const ref = doc(db, "users", uid);
  await setDoc(
    ref,
    {
      bookmarkedChapters: bookmarks,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}
