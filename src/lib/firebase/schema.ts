/**
 * IBS Studio — Firestore Schema & Type Definitions
 * Designed with multi-tenant `communityId` scoping from day one.
 */

export type Role = "ADMIN" | "LEADER" | "MEMBER";

export interface Community {
  id: string; // e.g. "grace-fellowship"
  name: string;
  slug: string;
  inviteCode: string;
  description?: string;
  logoUrl?: string;
  primaryColor?: string;
  createdAt: string;
  settings?: {
    defaultTranslation?: string;
    requireInviteCode?: boolean;
    allowPublicNotes?: boolean;
  };
}

export interface UserProfile {
  id: string;
  communityId: string;
  email: string;
  displayName: string;
  role: Role;
  photoUrl?: string;
  currentStreak?: number;
  completedStudiesCount?: number;
  createdAt: string;
}

export type Testament = "OT" | "NT";

export interface Genre {
  id: string; // e.g. "epistle"
  name: string;
  description: string;
  readingTips: string;
  color: string;
  iconName: string;
}

export interface LiteraryMode {
  id: string; // e.g. "didactic"
  name: string;
  meaning: string;
  readingImplication: string;
}

export interface Book {
  slug: string; // e.g. "philippians"
  name: string;
  testament: Testament;
  bookOrder: number;
  genreId: string;
  defaultToneModeId?: string;
  author: string;
  dateWritten: string;
  setting: string;
  purpose: string;
  outline: string[];
  readingTip: string;
  chapterCount: number;
}

export interface Chapter {
  id: string; // e.g. "philippians-1"
  bookSlug: string;
  chapterNumber: number;
  toneModeId?: string;
  summary: string;
  verseCount: number;
}

export interface StrongsWord {
  id: string; // e.g. "G2842"
  strongsNumber: string;
  language: "hebrew" | "greek";
  lemma: string;
  transliteration: string;
  pronunciation: string;
  shortDefinition: string;
  fullDefinition: string;
  kjvDefinition?: string;
  biblicalOccurrences: number;
}

export interface VerseWord {
  text: string;
  strongsId?: string; // Links to StrongsWord
  isPunctuation?: boolean;
  isKeyTerm?: boolean;
}

export interface Verse {
  id: string; // e.g. "philippians-1-3"
  chapterId: string;
  verseNumber: number;
  translation: string;
  text: string;
  words?: VerseWord[];
}

export type ContextCategory = "HISTORICAL" | "CULTURAL" | "GEOGRAPHICAL";

export interface ContextNote {
  id: string;
  chapterId: string;
  verseRange: string;
  category: ContextCategory;
  title: string;
  content: string;
}

export interface SpacepetsApplication {
  letter: "S" | "P" | "A" | "C" | "E" | "P" | "E" | "T" | "S";
  title: string;
  prompt: string;
  applicable: boolean;
  takeaway?: string;
  examplePassage?: string;
}

export interface FullAnalysis {
  id: string;
  chapterId: string;
  communityId: string;
  status: "DRAFT" | "PUBLISHED";
  authorName?: string;
  observation: {
    overview: string;
    facts: string[];
    characters: string[];
    repeatedKeywords: string[];
    literaryStructure: string;
    paraphrase?: string;
  };
  interpretation: {
    authorIntent: string;
    historicalCulturalInsights: string;
    keyTheologicalThemes: string[];
    lexiconHighlights: {
      strongsNumber: string;
      word: string;
      meaning: string;
    }[];
  };
  application: {
    summary: string;
    spacepets: SpacepetsApplication[];
  };
}
