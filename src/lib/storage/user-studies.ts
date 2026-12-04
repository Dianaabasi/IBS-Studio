export interface StudyOutlineSection {
  id: string;
  startVerse: number;
  endVerse: number;
  title: string;
}

export interface StudyCrossReference {
  id: string;
  reference: string;
  insight: string;
}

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

  // Observation stage ("What does it say?")
  observations: {
    // Structure & Flow
    genre?: string;
    outlineSections?: StudyOutlineSection[];
    contrastsComparisons?: string;
    causeAndEffect?: string;
    connectors?: string;

    // 5 W's & Key Verbs
    characters?: string; // Who (kept compatible with existing saved studies)
    what?: string;
    when?: string;
    where?: string;
    why?: string;
    keyVerbsCommands?: string;
    repeatedThemes?: string;

    // Questions & Additional Notes
    questions?: string[];
    facts?: string; // Additional observations & general textual facts
    paraphrase?: string; // Stage 1 first impressions / paraphrase
  };

  // Interpretation stage ("What does it mean?")
  interpretations: {
    contextBefore?: string;
    contextAfter?: string;
    contextReflection?: string;
    authorIntent?: string;
    wordStudyNotes?: string;
    crossReferences?: StudyCrossReference[];
    mainIdea?: string;
    christConnection?: string;
  };

  // Application stage (SPACEPETS)
  spacepetsAnswers: Record<string, { applied: boolean; note: string }>;

  // Personal notes & AI pastoral review
  keyTakeaway?: string;
  aiReviewSummary?: string;
}

export const LEGACY_STUDIES_STORAGE_KEY = "ibs_studio_saved_studies";
