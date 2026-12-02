export interface UserStudyNote {
  id: string;
  userId: string;
  bookSlug: string;
  bookName: string;
  chapterNumber: number;
  updatedAt: string;
  createdAt: string;
  status: "in-progress" | "completed";
  mode: "guided" | "analysis";
  
  // Observation stage
  observations: {
    characters?: string;
    repeatedThemes?: string;
    facts?: string;
    paraphrase?: string;
  };

  // Interpretation stage
  interpretations: {
    authorIntent?: string;
    wordStudyNotes?: string;
    contextReflection?: string;
  };

  // Application stage (SPACEPETS)
  spacepetsAnswers: Record<string, { applied: boolean; note: string }>;

  // Personal notes & summary
  keyTakeaway?: string;
}

const STORAGE_KEY = "ibs_studio_saved_studies";

const DEFAULT_STARTER_STUDIES: UserStudyNote[] = [
  {
    id: "demo-study-phil-1",
    userId: "demo-user-123",
    bookSlug: "philippians",
    bookName: "Philippians",
    chapterNumber: 1,
    status: "in-progress",
    mode: "guided",
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    observations: {
      characters: "Paul and Timothy writing to all the saints, overseers, and deacons in Philippi.",
      repeatedThemes: "Joy (4x), Prayer, Gospel, Partnership (koinonia), Day of Christ Jesus.",
      facts: "Paul is chained in Roman custody, yet his prayers are filled with celebration rather than self-pity.",
      paraphrase: "Every time you come to mind, I thank God with joy. Your unwavering gospel support from day one gives me absolute confidence that God will finish the good work He began in you.",
    },
    interpretations: {
      authorIntent: "Paul wants to strengthen a worried church and show that God's mission cannot be halted by prison bars.",
      wordStudyNotes: "Koinōnia (G2842) - shared sacrificial partnership. Not passive spectatorship, but active co-laboring in grace.",
      contextReflection: "Writing to retired Roman soldiers who understand loyalty and battle hardship.",
    },
    spacepetsAnswers: {
      P: {
        applied: true,
        note: "Claim Philippians 1:6 when I feel spiritually inadequate. God is the author and finisher of my faith.",
      },
      A: {
        applied: true,
        note: "Replace anxiety about uncertain future events with gratitude for God's faithful past track record.",
      },
      T: {
        applied: true,
        note: "Righteousness is not self-manufactured; it is the supernatural fruit that comes through Jesus Christ.",
      },
    },
    keyTakeaway: "God never abandons a project He began. My growth in grace is anchored in His character, not my strength.",
  },
];

export function getLocalUserStudies(userId?: string): UserStudyNote[] {
  void userId;
  if (typeof window === "undefined") return DEFAULT_STARTER_STUDIES;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STARTER_STUDIES));
      return DEFAULT_STARTER_STUDIES;
    }
    const parsed: UserStudyNote[] = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.error("Error reading studies from localStorage", err);
    return DEFAULT_STARTER_STUDIES;
  }
}

export function saveUserStudy(study: UserStudyNote): void {
  if (typeof window === "undefined") return;

  try {
    const current = getLocalUserStudies();
    const existingIndex = current.findIndex(
      (s) => s.bookSlug === study.bookSlug && s.chapterNumber === study.chapterNumber
    );

    let updated: UserStudyNote[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = {
        ...updated[existingIndex],
        ...study,
        updatedAt: new Date().toISOString(),
      };
    } else {
      updated = [
        {
          ...study,
          id: study.id || `study-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        ...current,
      ];
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error saving user study", err);
  }
}

export function getStudyForChapter(
  bookSlug: string,
  chapterNumber: number
): UserStudyNote | null {
  const studies = getLocalUserStudies();
  return (
    studies.find(
      (s) =>
        s.bookSlug.toLowerCase() === bookSlug.toLowerCase() &&
        s.chapterNumber === chapterNumber
    ) || null
  );
}

export const saveLocalUserStudy = saveUserStudy;
