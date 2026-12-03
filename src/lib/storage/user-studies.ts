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

export const LEGACY_STUDIES_STORAGE_KEY = "ibs_studio_saved_studies";
