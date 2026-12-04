"use client";

import { useState, useEffect, useMemo, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { ALL_BIBLE_BOOKS, getBookBySlug } from "@/lib/bible-data/books-catalog";
import {
  SUPPORTED_TRANSLATIONS,
  normalizeTranslationId,
  type TranslationId,
} from "@/lib/bible-data/translations";
import { SPACEPETS_FRAMEWORK } from "@/lib/bible-data/spacepets";
import { getStudy, saveStudy } from "@/lib/storage/studies-repo";
import type {
  StudyCrossReference,
  StudyOutlineSection,
  UserStudyNote,
} from "@/lib/storage/user-studies";
import {
  getCachedChapterGuide,
  saveCachedChapterGuideSection,
  saveCachedWordStudy,
  type AiChapterContext,
  type AiStudioFullAnalysis,
  type LiveWordLexiconEntry,
} from "@/lib/storage/chapter-guides-repo";
import { FormattedAiText } from "@/components/bible/FormattedAiText";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  CheckIcon,
  CompassIcon,
  EyeIcon,
  HelpCircleIcon,
  LandmarkIcon,
  LayersIcon,
  ListOrderedIcon,
  LoaderIcon,
  RefreshIcon,
  SaveIcon,
  SearchIcon,
  SparklesIcon,
  TagIcon,
  UsersIcon,
  WandIcon,
  XIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PillTabs } from "@/components/ui/PillTabs";

interface StudyPageProps {
  params: Promise<{ bookSlug: string; chapterNum: string }>;
}

interface LiveVerse {
  verse: number;
  text: string;
}

const GENRE_PRESETS = [
  "Historical Narrative",
  "Epistle / Didactic",
  "Hebrew Poetry & Wisdom",
  "Prophetic Oracle",
  "Gospel / Biographical",
  "Law / Covenant",
  "Apocalyptic",
] as const;

const STOP_WORDS = new Set([
  "the", "and", "of", "to", "in", "that", "he", "was", "for", "on", "are", "as",
  "with", "his", "they", "i", "at", "be", "this", "have", "from", "or", "one",
  "had", "by", "but", "not", "what", "all", "were", "we", "when", "your", "can",
  "said", "there", "an", "each", "which", "she", "do", "how", "their", "if",
  "will", "up", "other", "about", "out", "many", "then", "them", "these", "so",
  "some", "her", "would", "make", "like", "him", "into", "has", "more", "no",
  "way", "could", "my", "than", "been", "who", "its", "now", "did", "unto",
  "thou", "thee", "thy", "ye", "shall", "shalt", "hath", "hast", "doth", "upon",
  "also", "unto", "you", "me", "us", "our", "it", "is", "am", "let", "may",
]);

const LOGIC_CONNECTORS = new Set([
  "therefore",
  "wherefore",
  "because",
  "for",
  "since",
  "thus",
  "hence",
]);

const CONTRAST_COMPARISON_WORDS = new Set([
  "but",
  "yet",
  "nevertheless",
  "however",
  "notwithstanding",
  "though",
  "although",
  "like",
  "as",
  "than",
]);

const CONDITION_TIME_WORDS = new Set([
  "if",
  "then",
  "until",
  "till",
  "when",
  "after",
  "before",
  "while",
  "behold",
]);

function cleanWordToken(raw: string): string {
  return raw.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "");
}

export default function StudyStudioPage({ params }: StudyPageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const book = getBookBySlug(resolvedParams.bookSlug) || ALL_BIBLE_BOOKS[0];
  const rawChapter = parseInt(resolvedParams.chapterNum || "1", 10) || 1;
  const chapterNum = Math.min(Math.max(1, rawChapter), book.chaptersCount);

  // Studio Mode & Active Wizard / Analysis Tabs
  const [studyMode, setStudyMode] = useState<"analysis" | "guided">("guided");
  const [analysisTab, setAnalysisTab] = useState<"observe" | "interpret" | "apply">("observe");
  const [wizardStage, setWizardStage] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [observeSubTab, setObserveSubTab] = useState<"structure" | "fiveWs" | "questions">("structure");
  const [interpretSubTab, setInterpretSubTab] = useState<"contextRefs" | "meaningChrist">("contextRefs");
  const [showConnectorHighlights, setShowConnectorHighlights] = useState(true);

  // Live Scripture State
  const [translation, setTranslation] = useState<TranslationId>("BSB");
  const [verses, setVerses] = useState<LiveVerse[]>([]);
  const [chapterReference, setChapterReference] = useState(`${book.name} ${chapterNum}`);
  const [translationName, setTranslationName] = useState("Berean Standard Bible");
  const [isLoadingScripture, setIsLoadingScripture] = useState(true);
  const [scriptureError, setScriptureError] = useState<string | null>(null);

  // Live Word Study (Strong's) & Context Drawer & Full Analysis States
  const [isWordModalOpen, setIsWordModalOpen] = useState(false);
  const [isWordLoading, setIsWordLoading] = useState(false);
  const [wordError, setWordError] = useState<string | null>(null);
  const [activeWordEntry, setActiveWordEntry] = useState<LiveWordLexiconEntry | null>(null);
  const [wordAddedFeedback, setWordAddedFeedback] = useState(false);
  const [cachedWords, setCachedWords] = useState<Record<string, LiveWordLexiconEntry>>({});

  const [isContextDrawerOpen, setIsContextDrawerOpen] = useState(false);
  const [aiContext, setAiContext] = useState<AiChapterContext | null>(null);
  const [isContextLoading, setIsContextLoading] = useState(false);
  const [contextError, setContextError] = useState<string | null>(null);

  const [aiStudioAnalysis, setAiStudioAnalysis] = useState<AiStudioFullAnalysis | null>(null);
  const [isStudioAnalysisLoading, setIsStudioAnalysisLoading] = useState(false);
  const [studioAnalysisError, setStudioAnalysisError] = useState<string | null>(null);

  // ================= GUIDED WIZARD USER FORM DATA =================
  // Stage 1: Read
  const [obsParaphrase, setObsParaphrase] = useState("");

  // Stage 2: Observe — Structure & Flow
  const [obsGenre, setObsGenre] = useState(`${book.genre} (${book.literaryMode})`);
  const [outlineSections, setOutlineSections] = useState<StudyOutlineSection[]>([]);
  const [draftStartVerse, setDraftStartVerse] = useState("1");
  const [draftEndVerse, setDraftEndVerse] = useState("4");
  const [draftSectionTitle, setDraftSectionTitle] = useState("");
  const [obsConnectors, setObsConnectors] = useState("");
  const [obsContrasts, setObsContrasts] = useState("");
  const [obsCauseEffect, setObsCauseEffect] = useState("");

  // Stage 2: Observe — 5 W's & Key Verbs
  const [obsCharacters, setObsCharacters] = useState(""); // Who
  const [obsWhat, setObsWhat] = useState("");
  const [obsWhen, setObsWhen] = useState("");
  const [obsWhere, setObsWhere] = useState("");
  const [obsWhy, setObsWhy] = useState("");
  const [obsKeyVerbs, setObsKeyVerbs] = useState("");
  const [obsThemes, setObsThemes] = useState("");

  // Stage 2: Observe — Questions & Additional Observations
  const [obsQuestions, setObsQuestions] = useState<string[]>([]);
  const [draftQuestion, setDraftQuestion] = useState("");
  const [obsFacts, setObsFacts] = useState("");

  // Stage 3: Interpret
  const [intContextBefore, setIntContextBefore] = useState("");
  const [intContextAfter, setIntContextAfter] = useState("");
  const [intContext, setIntContext] = useState("");
  const [crossReferences, setCrossReferences] = useState<StudyCrossReference[]>([]);
  const [draftCrossRefPassage, setDraftCrossRefPassage] = useState("");
  const [draftCrossRefInsight, setDraftCrossRefInsight] = useState("");
  const [intIntent, setIntIntent] = useState("");
  const [intWordStudy, setIntWordStudy] = useState("");
  const [intMainIdea, setIntMainIdea] = useState("");
  const [intChristConnection, setIntChristConnection] = useState("");

  // Stage 4: SPACEPETS
  const [spacepetsAnswers, setSpacepetsAnswers] = useState<
    Record<string, { applied: boolean; note: string }>
  >({});

  // Stage 5: Review & Personal Takeaway
  const [personalTakeaway, setPersonalTakeaway] = useState("");
  const [aiReview, setAiReview] = useState<string | null>(null);
  const [isAiReviewLoading, setIsAiReviewLoading] = useState(false);

  // Save & Load States
  const [isLoadingStudy, setIsLoadingStudy] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Remember last visited chapter for Sidebar "Study Studio" link
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("ibs_last_studio_path", `/study/${book.slug}/${chapterNum}`);
      } catch {
        // ignore
      }
    }
  }, [book.slug, chapterNum]);

  // Load user's preferred translation from Firestore profile
  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    getDoc(doc(db, "users", user.uid))
      .then((snap) => {
        if (!active || !snap.exists()) return;
        const data = snap.data() as { defaultTranslation?: string };
        if (data.defaultTranslation) {
          setTranslation(normalizeTranslationId(data.defaultTranslation));
        }
      })
      .catch(() => {
        // Use default translation
      });
    return () => {
      active = false;
    };
  }, [user?.uid]);

  // Fetch live Scripture chapter from /api/bible-chapter
  const fetchLiveChapter = useCallback(async () => {
    setIsLoadingScripture(true);
    setScriptureError(null);
    try {
      const res = await fetch(
        `/api/bible-chapter?book=${encodeURIComponent(
          book.name
        )}&chapter=${chapterNum}&translation=${translation}`
      );
      if (!res.ok) {
        throw new Error(`Unable to load ${book.name} ${chapterNum} (${res.status})`);
      }
      const data = (await res.json()) as {
        reference: string;
        translationName: string;
        verses: LiveVerse[];
      };
      setVerses(data.verses || []);
      setChapterReference(data.reference || `${book.name} ${chapterNum}`);
      setTranslationName(data.translationName || translation);
      if (data.verses?.length) {
        setDraftEndVerse(String(Math.min(4, data.verses.length)));
      }
    } catch (err) {
      setScriptureError(
        err instanceof Error ? err.message : "Failed to load Scripture chapter."
      );
    } finally {
      setIsLoadingScripture(false);
    }
  }, [book.name, chapterNum, translation]);

  useEffect(() => {
    void fetchLiveChapter();
  }, [fetchLiveChapter]);

  // Load cached AI chapter guides (Context, Studio Analysis, Word Studies)
  useEffect(() => {
    setAiContext(null);
    setAiStudioAnalysis(null);
    setCachedWords({});
    if (!user?.uid) return;

    let active = true;
    getCachedChapterGuide(user.uid, book.slug, chapterNum)
      .then((cached) => {
        if (!active || !cached) return;
        if (cached.context) setAiContext(cached.context);
        if (cached.studio) setAiStudioAnalysis(cached.studio);
        if (cached.wordStudies) setCachedWords(cached.wordStudies);
      })
      .catch(() => {
        // Ignore cache read error
      });
    return () => {
      active = false;
    };
  }, [user?.uid, book.slug, chapterNum]);

  // Load existing saved study from Firestore for this chapter
  useEffect(() => {
    // Reset form defaults for new chapter first
    setObsParaphrase("");
    setObsGenre(`${book.genre} (${book.literaryMode})`);
    setOutlineSections([]);
    setObsConnectors("");
    setObsContrasts("");
    setObsCauseEffect("");
    setObsCharacters("");
    setObsWhat("");
    setObsWhen("");
    setObsWhere("");
    setObsWhy("");
    setObsKeyVerbs("");
    setObsThemes("");
    setObsQuestions([]);
    setObsFacts("");
    setIntContextBefore("");
    setIntContextAfter("");
    setIntContext("");
    setCrossReferences([]);
    setIntIntent("");
    setIntWordStudy("");
    setIntMainIdea("");
    setIntChristConnection("");
    setSpacepetsAnswers({});
    setPersonalTakeaway("");
    setAiReview(null);

    if (!user?.uid) {
      setIsLoadingStudy(false);
      return;
    }

    let isMounted = true;
    setIsLoadingStudy(true);

    getStudy(user.uid, book.slug, chapterNum)
      .then((existing) => {
        if (!isMounted || !existing) return;
        const obs = existing.observations || {};
        const intr = existing.interpretations || {};

        if (obs.paraphrase) setObsParaphrase(obs.paraphrase);
        if (obs.genre) setObsGenre(obs.genre);
        if (Array.isArray(obs.outlineSections)) setOutlineSections(obs.outlineSections);
        if (obs.connectors) setObsConnectors(obs.connectors);
        if (obs.contrastsComparisons) setObsContrasts(obs.contrastsComparisons);
        if (obs.causeAndEffect) setObsCauseEffect(obs.causeAndEffect);

        if (obs.characters) setObsCharacters(obs.characters);
        if (obs.what) setObsWhat(obs.what);
        if (obs.when) setObsWhen(obs.when);
        if (obs.where) setObsWhere(obs.where);
        if (obs.why) setObsWhy(obs.why);
        if (obs.keyVerbsCommands) setObsKeyVerbs(obs.keyVerbsCommands);
        if (obs.repeatedThemes) setObsThemes(obs.repeatedThemes);

        if (Array.isArray(obs.questions)) setObsQuestions(obs.questions);
        if (obs.facts) setObsFacts(obs.facts);

        if (intr.contextBefore) setIntContextBefore(intr.contextBefore);
        if (intr.contextAfter) setIntContextAfter(intr.contextAfter);
        if (intr.contextReflection) setIntContext(intr.contextReflection);
        if (Array.isArray(intr.crossReferences)) setCrossReferences(intr.crossReferences);
        if (intr.authorIntent) setIntIntent(intr.authorIntent);
        if (intr.wordStudyNotes) setIntWordStudy(intr.wordStudyNotes);
        if (intr.mainIdea) setIntMainIdea(intr.mainIdea);
        if (intr.christConnection) setIntChristConnection(intr.christConnection);

        if (existing.spacepetsAnswers) setSpacepetsAnswers(existing.spacepetsAnswers);
        if (existing.keyTakeaway) setPersonalTakeaway(existing.keyTakeaway);
        if (existing.aiReviewSummary) setAiReview(existing.aiReviewSummary);
      })
      .catch((err) => {
        console.error("Failed to load chapter study:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingStudy(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user?.uid, book.slug, book.genre, book.literaryMode, chapterNum]);

  // Escape key closes active modals/drawers
  useEffect(() => {
    if (!isWordModalOpen && !isContextDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsWordModalOpen(false);
        setIsContextDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isWordModalOpen, isContextDrawerOpen]);

  const versesPlainText = useMemo(
    () => verses.map((v) => `${v.verse}. ${v.text}`).join("\n"),
    [verses]
  );

  // Live repeated words detector from chapter text (helps Observe + underlines key terms)
  const detectedKeywords = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of verses) {
      const tokens = v.text.split(/\s+/);
      for (const raw of tokens) {
        const cleaned = cleanWordToken(raw).toLowerCase();
        if (cleaned.length < 4 || STOP_WORDS.has(cleaned)) continue;
        counts.set(cleaned, (counts.get(cleaned) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));
  }, [verses]);

  const keyTermSet = useMemo(
    () => new Set(detectedKeywords.map((k) => k.word)),
    [detectedKeywords]
  );

  // Observe-only Scripture reader mode!
  // Paragraph/section breaks and connector highlights ONLY reflect on the reading text when on the Observe tab.
  const isObserveReaderMode = studyMode === "guided" && wizardStage === 2;

  const sortedOutlineSections = useMemo(
    () => [...outlineSections].sort((a, b) => a.startVerse - b.startVerse),
    [outlineSections]
  );

  const sectionByStartVerse = useMemo(() => {
    const map = new Map<number, StudyOutlineSection[]>();
    for (const sec of sortedOutlineSections) {
      const existing = map.get(sec.startVerse) || [];
      existing.push(sec);
      map.set(sec.startVerse, existing);
    }
    return map;
  }, [sortedOutlineSections]);

  // Fetch live Historical Context when drawer opens
  const loadLiveContext = useCallback(
    async (force = false) => {
      if (aiContext && !force) return;
      setIsContextLoading(true);
      setContextError(null);
      try {
        const res = await fetch("/api/ai/chapter-study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tab: "context",
            book: book.name,
            chapter: chapterNum,
            translation,
            versesText: versesPlainText,
            genre: book.genre,
            literaryMode: book.literaryMode,
          }),
        });
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errBody.error || "Unable to load historical context");
        }
        const json = (await res.json()) as { data: AiChapterContext };
        setAiContext(json.data);
        if (user?.uid) {
          void saveCachedChapterGuideSection(
            user.uid,
            book.slug,
            chapterNum,
            "context",
            json.data
          );
        }
      } catch (err) {
        setContextError(
          err instanceof Error ? err.message : "Failed to load historical context."
        );
      } finally {
        setIsContextLoading(false);
      }
    },
    [
      aiContext,
      book.genre,
      book.literaryMode,
      book.name,
      book.slug,
      chapterNum,
      translation,
      user?.uid,
      versesPlainText,
    ]
  );

  useEffect(() => {
    if (isContextDrawerOpen && !aiContext && !isContextLoading) {
      void loadLiveContext(false);
    }
  }, [isContextDrawerOpen, aiContext, isContextLoading, loadLiveContext]);

  // Fetch live Full Studio Analysis when user switches to "analysis" mode
  const loadLiveStudioAnalysis = useCallback(
    async (force = false) => {
      if (aiStudioAnalysis && !force) return;
      if (!verses.length) return;
      setIsStudioAnalysisLoading(true);
      setStudioAnalysisError(null);
      try {
        const res = await fetch("/api/ai/chapter-study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tab: "studio",
            book: book.name,
            chapter: chapterNum,
            translation,
            versesText: versesPlainText,
            genre: book.genre,
            literaryMode: book.literaryMode,
          }),
        });
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errBody.error || "Unable to generate chapter analysis");
        }
        const json = (await res.json()) as { data: AiStudioFullAnalysis };
        setAiStudioAnalysis(json.data);
        if (user?.uid) {
          void saveCachedChapterGuideSection(
            user.uid,
            book.slug,
            chapterNum,
            "studio",
            json.data
          );
        }
      } catch (err) {
        setStudioAnalysisError(
          err instanceof Error ? err.message : "Failed to generate analysis."
        );
      } finally {
        setIsStudioAnalysisLoading(false);
      }
    },
    [
      aiStudioAnalysis,
      book.genre,
      book.literaryMode,
      book.name,
      book.slug,
      chapterNum,
      translation,
      user?.uid,
      verses.length,
      versesPlainText,
    ]
  );

  useEffect(() => {
    if (
      studyMode === "analysis" &&
      verses.length > 0 &&
      !aiStudioAnalysis &&
      !isStudioAnalysisLoading &&
      !studioAnalysisError
    ) {
      void loadLiveStudioAnalysis(false);
    }
  }, [
    studyMode,
    verses.length,
    aiStudioAnalysis,
    isStudioAnalysisLoading,
    studioAnalysisError,
    loadLiveStudioAnalysis,
  ]);

  // Live Strong's / Original Language lookup on any clicked word
  const handleLookupWord = async (rawToken: string, verseObj: LiveVerse) => {
    const cleaned = cleanWordToken(rawToken);
    if (cleaned.length < 2) return;

    const cacheKey = `${verseObj.verse}_${cleaned.toLowerCase()}`;
    setWordAddedFeedback(false);
    setWordError(null);
    setIsWordModalOpen(true);

    if (cachedWords[cacheKey]) {
      setActiveWordEntry(cachedWords[cacheKey]);
      setIsWordLoading(false);
      return;
    }

    setActiveWordEntry(null);
    setIsWordLoading(true);

    try {
      const res = await fetch("/api/ai/word-study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          book: book.name,
          chapter: chapterNum,
          verse: verseObj.verse,
          word: cleaned,
          verseText: verseObj.text,
          testament: book.testament,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || "Original-language lookup failed");
      }

      const json = (await res.json()) as { data: LiveWordLexiconEntry };
      setActiveWordEntry(json.data);
      setCachedWords((prev) => ({ ...prev, [cacheKey]: json.data }));
      if (user?.uid) {
        void saveCachedWordStudy(user.uid, book.slug, chapterNum, cacheKey, json.data);
      }
    } catch (err) {
      setWordError(
        err instanceof Error
          ? err.message
          : "Could not load original-language lexicon entry."
      );
    } finally {
      setIsWordLoading(false);
    }
  };

  const handleAppendWordToNotes = () => {
    if (!activeWordEntry) return;
    const line = `[${activeWordEntry.number}] "${activeWordEntry.word}" (v. ${activeWordEntry.verse} — ${activeWordEntry.lemma}, ${activeWordEntry.transliteration}): ${activeWordEntry.definition}`;
    setIntWordStudy((prev) => (prev.trim() ? `${prev.trim()}\n• ${line}` : `• ${line}`));
    setWordAddedFeedback(true);
  };

  // Outline Builder Handlers
  const handleAddOutlineSection = () => {
    const maxV = verses.length || 999;
    const start = Math.max(1, Math.min(maxV, parseInt(draftStartVerse, 10) || 1));
    const end = Math.max(start, Math.min(maxV, parseInt(draftEndVerse, 10) || start));
    const title = draftSectionTitle.trim() || `Section vv. ${start}–${end}`;

    const newSection: StudyOutlineSection = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      startVerse: start,
      endVerse: end,
      title,
    };

    setOutlineSections((prev) => [...prev, newSection]);
    setDraftSectionTitle("");
    const nextStart = Math.min(maxV, end + 1);
    setDraftStartVerse(String(nextStart));
    setDraftEndVerse(String(Math.min(maxV, nextStart + 3)));
  };

  const handleRemoveOutlineSection = (id: string) => {
    setOutlineSections((prev) => prev.filter((s) => s.id !== id));
  };

  // Questions List Handlers
  const handleAddQuestion = () => {
    const q = draftQuestion.trim();
    if (!q) return;
    setObsQuestions((prev) => [...prev, q]);
    setDraftQuestion("");
  };

  const handleRemoveQuestion = (idx: number) => {
    setObsQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  // Cross-References Handlers
  const handleAddCrossRef = () => {
    const ref = draftCrossRefPassage.trim();
    if (!ref) return;
    const item: StudyCrossReference = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reference: ref,
      insight: draftCrossRefInsight.trim(),
    };
    setCrossReferences((prev) => [...prev, item]);
    setDraftCrossRefPassage("");
    setDraftCrossRefInsight("");
  };

  const handleRemoveCrossRef = (id: string) => {
    setCrossReferences((prev) => prev.filter((c) => c.id !== id));
  };

  // SPACEPETS Helpers (supports distinct keys "S-1".."S-9" + legacy single-letter keys)
  const getSpacepetEntry = (key: string, letter: string, index: number) => {
    if (spacepetsAnswers[key]) return spacepetsAnswers[key];
    // Legacy fallback only for first occurrence of repeated letters
    if ((index === 1 || index === 2 || index === 3 || index === 4 || index === 5 || index === 8) && spacepetsAnswers[letter]) {
      return spacepetsAnswers[letter];
    }
    return { applied: false, note: "" };
  };

  const toggleSpacepetCheck = (key: string, letter: string, index: number) => {
    setSpacepetsAnswers((prev) => {
      const current = getSpacepetEntry(key, letter, index);
      return {
        ...prev,
        [key]: {
          applied: !current.applied,
          note: current.note || "",
        },
      };
    });
  };

  const updateSpacepetNote = (key: string, letter: string, index: number, note: string) => {
    setSpacepetsAnswers((prev) => {
      const current = getSpacepetEntry(key, letter, index);
      return {
        ...prev,
        [key]: {
          applied: current.applied ?? true,
          note,
        },
      };
    });
  };

  const appliedSpacepetsList = useMemo(() => {
    return SPACEPETS_FRAMEWORK.map((item) => ({
      item,
      state: getSpacepetEntry(item.key, item.letter, item.index),
    })).filter((entry) => entry.state.applied);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spacepetsAnswers]);

  const appliedCount = appliedSpacepetsList.length;

  // Stage Completeness Metrics for Stepper & Stage 5 Review
  const observeFilledCount = useMemo(() => {
    return [
      obsGenre.trim(),
      outlineSections.length > 0 ? "yes" : "",
      obsConnectors.trim(),
      obsContrasts.trim(),
      obsCauseEffect.trim(),
      obsCharacters.trim(),
      obsWhat.trim(),
      obsWhen.trim(),
      obsWhere.trim(),
      obsWhy.trim(),
      obsKeyVerbs.trim(),
      obsThemes.trim(),
      obsQuestions.length > 0 ? "yes" : "",
      obsFacts.trim(),
    ].filter(Boolean).length;
  }, [
    obsGenre,
    outlineSections.length,
    obsConnectors,
    obsContrasts,
    obsCauseEffect,
    obsCharacters,
    obsWhat,
    obsWhen,
    obsWhere,
    obsWhy,
    obsKeyVerbs,
    obsThemes,
    obsQuestions.length,
    obsFacts,
  ]);

  const interpretFilledCount = useMemo(() => {
    return [
      intContextBefore.trim(),
      intContextAfter.trim(),
      crossReferences.length > 0 ? "yes" : "",
      intIntent.trim(),
      intWordStudy.trim(),
      intMainIdea.trim(),
      intChristConnection.trim(),
    ].filter(Boolean).length;
  }, [
    intContextBefore,
    intContextAfter,
    crossReferences.length,
    intIntent,
    intWordStudy,
    intMainIdea,
    intChristConnection,
  ]);

  const readinessPercent = useMemo(() => {
    let score = 0;
    if (obsParaphrase.trim()) score += 15;
    if (observeFilledCount >= 3) score += 30;
    else if (observeFilledCount >= 1) score += 15;
    if (interpretFilledCount >= 3) score += 30;
    else if (interpretFilledCount >= 1) score += 15;
    if (appliedCount >= 1) score += 25;
    return Math.min(100, score);
  }, [obsParaphrase, observeFilledCount, interpretFilledCount, appliedCount]);

  // Save Complete Study to Firestore (My Studies)
  const handleSaveStudy = async (markCompleted = false) => {
    if (!user?.uid) return;
    setIsSaving(true);

    const effectiveTakeaway =
      personalTakeaway.trim() || intMainIdea.trim() || obsParaphrase.trim() || undefined;

    const studyToSave: Omit<UserStudyNote, "id" | "userId" | "createdAt" | "updatedAt"> = {
      bookSlug: book.slug,
      bookName: book.name,
      chapterNumber: chapterNum,
      status: markCompleted || wizardStage === 5 ? "completed" : "in-progress",
      mode: studyMode,
      observations: {
        genre: obsGenre.trim() || undefined,
        outlineSections,
        connectors: obsConnectors.trim() || undefined,
        contrastsComparisons: obsContrasts.trim() || undefined,
        causeAndEffect: obsCauseEffect.trim() || undefined,
        characters: obsCharacters.trim() || undefined,
        what: obsWhat.trim() || undefined,
        when: obsWhen.trim() || undefined,
        where: obsWhere.trim() || undefined,
        why: obsWhy.trim() || undefined,
        keyVerbsCommands: obsKeyVerbs.trim() || undefined,
        repeatedThemes: obsThemes.trim() || undefined,
        questions: obsQuestions,
        facts: obsFacts.trim() || undefined,
        paraphrase: obsParaphrase.trim() || undefined,
      },
      interpretations: {
        contextBefore: intContextBefore.trim() || undefined,
        contextAfter: intContextAfter.trim() || undefined,
        contextReflection: intContext.trim() || undefined,
        crossReferences,
        authorIntent: intIntent.trim() || undefined,
        wordStudyNotes: intWordStudy.trim() || undefined,
        mainIdea: intMainIdea.trim() || undefined,
        christConnection: intChristConnection.trim() || undefined,
      },
      spacepetsAnswers,
      keyTakeaway: effectiveTakeaway,
      aiReviewSummary: aiReview || undefined,
    };

    try {
      await saveStudy(user.uid, studyToSave);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2600);
    } catch (err) {
      console.error("Failed to save study:", err);
    } finally {
      setIsSaving(false);
    }
  };

  // AI Study Review in Stage 5
  const handleRequestAiReview = async () => {
    setIsAiReviewLoading(true);
    try {
      const outlineSummary = sortedOutlineSections
        .map((s) => `vv. ${s.startVerse}-${s.endVerse}: ${s.title}`)
        .join("; ");
      const crossRefSummary = crossReferences
        .map((c) => `${c.reference}${c.insight ? ` (${c.insight})` : ""}`)
        .join("; ");
      const spacepetsSummary = appliedSpacepetsList
        .map((s) => `[${s.item.letter} - ${s.item.word}] ${s.state.note || "(Checked)"}`)
        .join("; ");

      const summaryQuery = [
        obsParaphrase && `First Impressions: ${obsParaphrase}`,
        obsGenre && `Genre/Form: ${obsGenre}`,
        outlineSummary && `Passage Outline: ${outlineSummary}`,
        obsCharacters && `Who: ${obsCharacters}`,
        obsWhat && `What: ${obsWhat}`,
        obsWhen && `When: ${obsWhen}`,
        obsWhere && `Where: ${obsWhere}`,
        obsWhy && `Why: ${obsWhy}`,
        obsKeyVerbs && `Key Verbs/Commands: ${obsKeyVerbs}`,
        obsThemes && `Repeated Themes: ${obsThemes}`,
        obsConnectors && `Connectors (therefore/because): ${obsConnectors}`,
        obsContrasts && `Contrasts & Comparisons: ${obsContrasts}`,
        obsCauseEffect && `Cause & Effect: ${obsCauseEffect}`,
        obsQuestions.length > 0 && `Unanswered Questions: ${obsQuestions.join(" | ")}`,
        obsFacts && `Additional Observations: ${obsFacts}`,
        intContextBefore && `Preceding Context: ${intContextBefore}`,
        intContextAfter && `Following Context: ${intContextAfter}`,
        crossRefSummary && `Cross-References: ${crossRefSummary}`,
        intIntent && `Authorial Intent: ${intIntent}`,
        intWordStudy && `Original Language Notes: ${intWordStudy}`,
        intMainIdea && `Main Idea (1 Sentence): ${intMainIdea}`,
        intChristConnection && `Christ-Centred Link: ${intChristConnection}`,
        spacepetsSummary && `SPACEPETS Applications: ${spacepetsSummary}`,
        personalTakeaway && `Personal Takeaway: ${personalTakeaway}`,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "review",
          book: book.name,
          chapter: chapterNum,
          translation,
          versesText: versesPlainText,
          query: summaryQuery,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { result?: string };
        if (data.result) {
          setAiReview(data.result);
        }
      }
    } catch (err) {
      console.error("AI review request failed:", err);
    } finally {
      setIsAiReviewLoading(false);
    }
  };

  // Render interactive tokens inside a verse (Observe connector highlights ONLY when isObserveReaderMode === true)
  const renderVerseWords = (verseObj: LiveVerse) => {
    const tokens = verseObj.text.split(/(\s+)/);
    return tokens.map((token, idx) => {
      if (/^\s+$/.test(token) || !token) {
        return <span key={`${verseObj.verse}-ws-${idx}`}>{token}</span>;
      }

      const cleaned = cleanWordToken(token);
      const lower = cleaned.toLowerCase();
      const isTappable = cleaned.length >= 3;
      const isKeyWord = keyTermSet.has(lower);

      // Observe-only connector & structural word badges
      let connectorClass = "";
      let connectorTitle = "";
      if (isObserveReaderMode && showConnectorHighlights) {
        if (LOGIC_CONNECTORS.has(lower)) {
          connectorClass =
            "bg-amber-100/90 text-amber-950 border-b-2 border-amber-500 px-1 rounded font-semibold";
          connectorTitle = "Logical Connector (Reason / Result) — Tap for Strong's";
        } else if (CONTRAST_COMPARISON_WORDS.has(lower)) {
          connectorClass =
            "bg-rose-100/85 text-rose-950 border-b-2 border-rose-400 px-1 rounded font-semibold";
          connectorTitle = "Contrast / Comparison Marker — Tap for Strong's";
        } else if (CONDITION_TIME_WORDS.has(lower)) {
          connectorClass =
            "bg-sky-100/85 text-sky-950 border-b-2 border-sky-400 px-1 rounded font-semibold";
          connectorTitle = "Time / Condition Marker — Tap for Strong's";
        }
      }

      if (!isTappable && !connectorClass) {
        return <span key={`${verseObj.verse}-tk-${idx}`}>{token}</span>;
      }

      const baseKeyStyle =
        !connectorClass && isKeyWord
          ? "border-b-2 border-[#C5A059] bg-[#FAF5E4]/80 hover:bg-[#F3E5AB]/70 text-[#0F2042] font-medium px-0.5 rounded"
          : !connectorClass
          ? "hover:bg-[#FAF5E4] hover:text-[#0F2042] rounded px-0.5 transition-colors"
          : "";

      return (
        <button
          key={`${verseObj.verse}-tk-${idx}`}
          type="button"
          onClick={() => void handleLookupWord(token, verseObj)}
          title={
            connectorTitle ||
            `Tap to inspect original ${book.testament === "OT" ? "Hebrew" : "Greek"} (Strong's) for "${cleaned}"`
          }
          className={`inline cursor-pointer scripture-text text-left transition-colors ${connectorClass} ${baseKeyStyle}`}
        >
          {token}
        </button>
      );
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Top Studio Control Bar */}
        <div className="rounded-2xl surface-card bg-white/95 px-4 sm:px-6 py-3 sticky top-0 z-20 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: Live Book & Chapter Switcher + Mode Switcher */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-1.5 bg-[#FAF7F2] border border-black/10 rounded-full px-2.5 py-1">
                <BookOpenIcon className="w-3.5 h-3.5 text-[#855E1B] shrink-0" />
                <select
                  aria-label="Select Bible book"
                  value={book.slug}
                  onChange={(e) => router.push(`/study/${e.target.value}/1`)}
                  className="bg-transparent text-xs font-bold text-[#0F2042] focus:outline-none cursor-pointer pr-1"
                >
                  {ALL_BIBLE_BOOKS.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <span className="text-black/20">|</span>
                <select
                  aria-label="Select chapter"
                  value={chapterNum}
                  onChange={(e) => router.push(`/study/${book.slug}/${e.target.value}`)}
                  className="bg-transparent text-xs font-bold text-[#855E1B] focus:outline-none cursor-pointer tabular-nums"
                >
                  {Array.from({ length: book.chaptersCount }, (_, i) => i + 1).map((ch) => (
                    <option key={ch} value={ch}>
                      Ch. {ch}
                    </option>
                  ))}
                </select>
              </div>

              <PillTabs
                items={[
                  {
                    id: "guided" as const,
                    label: "5-Stage Guided Wizard",
                    icon: <WandIcon className="w-3.5 h-3.5" />,
                  },
                  {
                    id: "analysis" as const,
                    label: "Full Analysis",
                    icon: <LayersIcon className="w-3.5 h-3.5" />,
                  },
                ]}
                value={studyMode}
                onChange={setStudyMode}
                ariaLabel="Study mode"
                layoutId="study-mode-pill"
                size="sm"
              />
            </div>

            {/* Right: Context Drawer Trigger & Save Button */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="soft"
                size="sm"
                onClick={() => setIsContextDrawerOpen(true)}
              >
                <CompassIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                <span>Historical Context</span>
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => void handleSaveStudy(false)}
                disabled={isSaving || !user}
                title={!user ? "Sign in to save your study" : "Save progress to My Studies"}
              >
                {isSaving ? (
                  <>
                    <LoaderIcon className="w-3.5 h-3.5 animate-spin text-[#F3E5AB]" />
                    <span>Saving...</span>
                  </>
                ) : saveSuccess ? (
                  <>
                    <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <SaveIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                    <span>Save Study</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* OPTION A: 5-STAGE GUIDED STUDY WIZARD */}
        {studyMode === "guided" && (
          <div className="space-y-6">
            {/* Wizard Stepper Bar */}
            <div className="p-3 sm:p-4 rounded-2xl surface-card overflow-x-auto">
              <div className="flex items-center justify-between min-w-[560px] gap-2">
                {(
                  [
                    { stage: 1, title: "1. Read", desc: "Scripture & Impressions" },
                    {
                      stage: 2,
                      title: "2. Observe",
                      desc:
                        observeFilledCount > 0
                          ? `${observeFilledCount} fields recorded`
                          : "Flow, 5 W's & Questions",
                    },
                    {
                      stage: 3,
                      title: "3. Interpret",
                      desc:
                        interpretFilledCount > 0
                          ? `${interpretFilledCount} insights recorded`
                          : "Context, Refs & Meaning",
                    },
                    {
                      stage: 4,
                      title: "4. Apply",
                      desc:
                        appliedCount > 0
                          ? `${appliedCount} SPACEPETS applied`
                          : "SPACEPETS Grid",
                    },
                    {
                      stage: 5,
                      title: "5. Review",
                      desc: `${readinessPercent}% Synthesis`,
                    },
                  ] as const
                ).map((step) => {
                  const isActive = wizardStage === step.stage;
                  const isDone = wizardStage > step.stage;
                  return (
                    <button
                      key={step.stage}
                      type="button"
                      onClick={() => setWizardStage(step.stage)}
                      className={`flex-1 p-2.5 rounded-xl text-left transition-colors cursor-pointer border ${
                        isActive
                          ? "bg-[#0F2042] border-[#0F2042] text-white shadow-xs"
                          : isDone
                          ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                          : "bg-[#FAF7F2] border-black/6 text-[#475569] hover:text-[#0F2042]"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {isDone ? (
                          <CheckIcon className="w-3.5 h-3.5 text-emerald-700" strokeWidth={2.5} />
                        ) : (
                          <span
                            className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                              isActive
                                ? "bg-[#C5A059] text-[#0F2042]"
                                : "bg-black/8 text-[#475569]"
                            }`}
                          >
                            {step.stage}
                          </span>
                        )}
                        <span className="text-xs font-bold">{step.title}</span>
                      </div>
                      <span
                        className={`text-[10px] block pl-5.5 mt-0.5 truncate ${
                          isActive ? "text-slate-300" : "text-[#64748B]"
                        }`}
                      >
                        {step.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wizard Main Split Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Side: Live Scripture Reader (7 cols) */}
              <div className="lg:col-span-7 rounded-3xl surface-elevated p-4 sm:p-7 space-y-4 lg:sticky lg:top-20 lg:max-h-[82vh] lg:overflow-y-auto overscroll-contain">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/8">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xl font-serif font-bold text-[#0F2042] tracking-wide">
                        {chapterReference}
                      </h2>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                        {book.genre}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#855E1B]">
                      {translationName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Bible translation"
                      value={translation}
                      onChange={(e) => setTranslation(normalizeTranslationId(e.target.value))}
                      className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-black/12 text-xs font-bold text-[#0F2042] cursor-pointer focus:outline-none"
                    >
                      {SUPPORTED_TRANSLATIONS.map((tr) => (
                        <option key={tr.id} value={tr.id}>
                          {tr.id}
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-[#64748B] italic hidden sm:inline">
                      Tap any word for Strong&apos;s
                    </span>
                  </div>
                </div>

                {/* OBSERVE-ONLY STRUCTURAL & CONNECTOR BAR */}
                {isObserveReaderMode && (
                  <div className="p-3 rounded-2xl bg-sky-50/80 border border-sky-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-sky-950 mr-1">Observe Text Lens:</span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300 font-semibold">
                        Therefore / Because / For
                      </span>
                      <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-950 border border-rose-300 font-semibold">
                        But / Yet / Like / As
                      </span>
                      <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-950 border border-sky-300 font-semibold">
                        If / Then / Until / When
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowConnectorHighlights((v) => !v)}
                      className="px-2.5 py-0.5 rounded-full bg-white border border-sky-300 text-sky-900 font-semibold cursor-pointer hover:bg-sky-100 transition-colors"
                    >
                      {showConnectorHighlights ? "Hide Connectors" : "Show Connectors"}
                    </button>
                  </div>
                )}

                {isLoadingScripture ? (
                  <div className="space-y-3 py-2 animate-pulse">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="space-y-1.5">
                        <div className="h-4 w-full rounded bg-[#EAE3D5]/80" />
                        <div className="h-4 w-5/6 rounded bg-[#EAE3D5]/60" />
                      </div>
                    ))}
                  </div>
                ) : scriptureError ? (
                  <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-rose-900">
                      <AlertCircleIcon className="w-4 h-4 text-rose-700 shrink-0" />
                      <span>{scriptureError}</span>
                    </div>
                    <Button variant="soft" size="sm" onClick={() => void fetchLiveChapter()}>
                      <RefreshIcon className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4 scripture-text text-[#161B26] text-base sm:text-lg leading-relaxed select-text">
                    {verses.map((verse) => {
                      const startsSections = isObserveReaderMode
                        ? sectionByStartVerse.get(verse.verse)
                        : undefined;

                      return (
                        <div key={verse.verse} className="space-y-2.5">
                          {/* OBSERVE-ONLY SECTION / PARAGRAPH BREAK HEADER */}
                          {isObserveReaderMode &&
                            startsSections &&
                            startsSections.map((sec) => (
                              <div
                                key={sec.id}
                                className="mt-4 pt-3 border-t-2 border-dashed border-[#C5A059]/55 flex items-center justify-between gap-2 font-sans"
                              >
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/50">
                                  <ListOrderedIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                                  <span className="text-xs font-bold text-[#0F2042]">
                                    {sec.title}
                                  </span>
                                </div>
                                <span className="text-[11px] font-mono font-bold text-[#855E1B] tabular-nums">
                                  vv. {sec.startVerse}&ndash;{sec.endVerse}
                                </span>
                              </div>
                            ))}

                          <p className="relative pl-7">
                            <sup className="absolute left-0 top-1.5 text-[#855E1B] font-sans font-bold text-xs select-none tabular-nums">
                              {verse.verse}
                            </sup>
                            {renderVerseWords(verse)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Side: 5-Stage Guided Worksheets (5 cols) */}
              <div className="lg:col-span-5 space-y-5">
                {isLoadingStudy ? (
                  <div className="rounded-3xl surface-elevated p-6 space-y-4 animate-pulse">
                    <div className="h-6 w-44 rounded-full bg-[#EAE3D5]" />
                    <div className="h-6 w-56 rounded bg-[#EAE3D5]" />
                    <div className="h-4 w-full rounded bg-[#EAE3D5]/75" />
                    <div className="h-32 w-full rounded-xl bg-[#EAE3D5]/75" />
                    <div className="h-11 w-full rounded-full bg-[#EAE3D5]" />
                  </div>
                ) : (
                  <>
                    {/* ================= STAGE 1: READ ================= */}
                    {wizardStage === 1 && (
                      <div className="rounded-3xl surface-elevated p-6 space-y-4">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                          <EyeIcon className="w-3.5 h-3.5" />
                          <span>Stage 1: Read &amp; First Impressions</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#0F2042]">
                          Immerse Yourself in {book.name} {chapterNum}
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          Read the entire chapter prayerfully at least twice without rushing. Tap any word in the Scripture pane to inspect its original{" "}
                          {book.testament === "OT" ? "Hebrew" : "Greek"} meaning.
                        </p>
                        <div>
                          <label
                            htmlFor="stage1-scratchpad"
                            className="block text-xs font-bold text-[#0F2042] mb-1.5"
                          >
                            Initial Scratchpad &amp; First Impressions
                          </label>
                          <textarea
                            id="stage1-scratchpad"
                            rows={6}
                            value={obsParaphrase}
                            onChange={(e) => setObsParaphrase(e.target.value)}
                            placeholder={`What stands out right away in ${book.name} ${chapterNum}? What tone, tension, or main movement do you notice?`}
                            className="w-full p-3 rounded-xl bg-[#FAF7F2] border border-black/15 focus:border-[#0F2042] focus:outline-none text-xs text-[#161B26] placeholder:text-[#64748B] resize-none leading-relaxed"
                          />
                        </div>
                        <Button
                          variant="primary"
                          size="md"
                          fullWidth
                          hasTrailingIcon
                          onClick={() => setWizardStage(2)}
                        >
                          <span>Next: Stage 2 (Observe)</span>
                          <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                        </Button>
                      </div>
                    )}

                    {/* ================= STAGE 2: OBSERVE ================= */}
                    {wizardStage === 2 && (
                      <div className="rounded-3xl surface-elevated p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold">
                            <SearchIcon className="w-3.5 h-3.5" />
                            <span>Stage 2: Observation &mdash; &ldquo;What does it say?&rdquo;</span>
                          </div>
                        </div>

                        <PillTabs
                          items={[
                            { id: "structure" as const, label: "1. Flow & Logic" },
                            { id: "fiveWs" as const, label: "2. 5 W's & Verbs" },
                            {
                              id: "questions" as const,
                              label: `3. Questions${obsQuestions.length ? ` (${obsQuestions.length})` : ""}`,
                            },
                          ]}
                          value={observeSubTab}
                          onChange={setObserveSubTab}
                          ariaLabel="Observation sections"
                          layoutId="observe-subtab-pill"
                          fullWidth
                          size="sm"
                        />

                        {/* OBSERVE SUB-TAB 1: STRUCTURE, GENRE, OUTLINE & CONNECTORS */}
                        {observeSubTab === "structure" && (
                          <div className="space-y-4 pt-1">
                            {/* Genre / Literary Form */}
                            <div>
                              <label
                                htmlFor="obs-genre"
                                className="block text-xs font-bold text-[#0F2042] mb-1.5"
                              >
                                Literary Genre &amp; Form
                              </label>
                              <div className="flex flex-wrap gap-1.5 mb-2">
                                {GENRE_PRESETS.map((preset) => {
                                  const active = obsGenre.toLowerCase().includes(preset.split(" ")[0].toLowerCase());
                                  return (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() => setObsGenre(preset)}
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                                        active
                                          ? "bg-[#0F2042] text-white border-[#0F2042]"
                                          : "bg-[#FAF7F2] text-[#475569] border-black/10 hover:text-[#0F2042]"
                                      }`}
                                    >
                                      {preset}
                                    </button>
                                  );
                                })}
                              </div>
                              <input
                                id="obs-genre"
                                type="text"
                                value={obsGenre}
                                onChange={(e) => setObsGenre(e.target.value)}
                                placeholder="e.g. Epistle / Didactic Thanksgiving & Prayer"
                                className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                              />
                            </div>

                            {/* Section Outline / Paragraph Breaks Builder */}
                            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/10 space-y-2.5">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#0F2042]">
                                  Section Outline &amp; Paragraph Breaks
                                </span>
                                <span className="text-[10px] font-medium text-[#855E1B]">
                                  Live on Scripture text
                                </span>
                              </div>
                              <p className="text-[11px] text-[#64748B] leading-snug">
                                Mark where the author shifts thought. Breaks appear directly inside the reading pane while you are on the Observe tab.
                              </p>

                              <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5 items-center">
                                <input
                                  type="number"
                                  min={1}
                                  max={verses.length || 999}
                                  aria-label="Start verse"
                                  value={draftStartVerse}
                                  onChange={(e) => setDraftStartVerse(e.target.value)}
                                  placeholder="v.1"
                                  className="col-span-3 sm:col-span-2 min-h-[40px] sm:min-h-[36px] px-2 py-1.5 rounded-lg bg-white border border-black/15 text-xs text-center font-mono text-[#0F2042]"
                                />
                                <input
                                  type="number"
                                  min={1}
                                  max={verses.length || 999}
                                  aria-label="End verse"
                                  value={draftEndVerse}
                                  onChange={(e) => setDraftEndVerse(e.target.value)}
                                  placeholder="v.4"
                                  className="col-span-3 sm:col-span-2 min-h-[40px] sm:min-h-[36px] px-2 py-1.5 rounded-lg bg-white border border-black/15 text-xs text-center font-mono text-[#0F2042]"
                                />
                                <input
                                  type="text"
                                  aria-label="Section heading"
                                  value={draftSectionTitle}
                                  onChange={(e) => setDraftSectionTitle(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleAddOutlineSection();
                                    }
                                  }}
                                  placeholder="Section heading..."
                                  className="col-span-6 sm:col-span-5 min-h-[40px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white border border-black/15 text-xs text-[#161B26]"
                                />
                                <div className="col-span-6 sm:col-span-3">
                                  <Button
                                    variant="soft"
                                    size="sm"
                                    fullWidth
                                    onClick={handleAddOutlineSection}
                                  >
                                    + Break
                                  </Button>
                                </div>
                              </div>

                              {sortedOutlineSections.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                  {sortedOutlineSections.map((sec) => (
                                    <div
                                      key={sec.id}
                                      className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white border border-black/8 text-xs"
                                    >
                                      <div className="truncate">
                                        <span className="font-mono font-bold text-[#855E1B] mr-2 tabular-nums">
                                          vv. {sec.startVerse}&ndash;{sec.endVerse}
                                        </span>
                                        <span className="font-semibold text-[#0F2042]">
                                          {sec.title}
                                        </span>
                                      </div>
                                      <button
                                        type="button"
                                        aria-label={`Remove ${sec.title}`}
                                        onClick={() => handleRemoveOutlineSection(sec.id)}
                                        className="text-[#64748B] hover:text-rose-700 cursor-pointer p-1"
                                      >
                                        <XIcon className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Connectors ("Therefore", "Because", "So That") */}
                            <div>
                              <label
                                htmlFor="obs-connectors"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Logical Connectors (&ldquo;Therefore&rdquo;, &ldquo;Because&rdquo;, &ldquo;For&rdquo;, &ldquo;So That&rdquo;)
                              </label>
                              <textarea
                                id="obs-connectors"
                                rows={2}
                                value={obsConnectors}
                                onChange={(e) => setObsConnectors(e.target.value)}
                                placeholder="What arguments or reasons do 'therefore', 'because', 'for', or 'so that' connect in this passage?"
                                className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                              />
                            </div>

                            {/* Contrasts & Comparisons */}
                            <div>
                              <label
                                htmlFor="obs-contrasts"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Contrasts &amp; Comparisons (&ldquo;But&rdquo;, &ldquo;Yet&rdquo;, &ldquo;Like / As&rdquo;)
                              </label>
                              <textarea
                                id="obs-contrasts"
                                rows={2}
                                value={obsContrasts}
                                onChange={(e) => setObsContrasts(e.target.value)}
                                placeholder="What two ideas, paths, or attitudes are contrasted or compared?"
                                className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                              />
                            </div>

                            {/* Cause & Effect */}
                            <div>
                              <label
                                htmlFor="obs-cause-effect"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Cause &amp; Effect
                              </label>
                              <textarea
                                id="obs-cause-effect"
                                rows={2}
                                value={obsCauseEffect}
                                onChange={(e) => setObsCauseEffect(e.target.value)}
                                placeholder="What actions or truths lead directly to specific outcomes or results here?"
                                className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                              />
                            </div>
                          </div>
                        )}

                        {/* OBSERVE SUB-TAB 2: FULL 5 W's & KEY VERBS */}
                        {observeSubTab === "fiveWs" && (
                          <div className="space-y-3 pt-1">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label
                                  htmlFor="obs-who"
                                  className="block text-xs font-bold text-[#0F2042] mb-1"
                                >
                                  Who? (People &amp; Roles)
                                </label>
                                <input
                                  id="obs-who"
                                  type="text"
                                  value={obsCharacters}
                                  onChange={(e) => setObsCharacters(e.target.value)}
                                  placeholder="Author, recipients, God, groups..."
                                  className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="obs-what"
                                  className="block text-xs font-bold text-[#0F2042] mb-1"
                                >
                                  What? (Events &amp; Core Subject)
                                </label>
                                <input
                                  id="obs-what"
                                  type="text"
                                  value={obsWhat}
                                  onChange={(e) => setObsWhat(e.target.value)}
                                  placeholder="What is happening or being taught?"
                                  className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="obs-when"
                                  className="block text-xs font-bold text-[#0F2042] mb-1"
                                >
                                  When? (Time &amp; Sequence)
                                </label>
                                <input
                                  id="obs-when"
                                  type="text"
                                  value={obsWhen}
                                  onChange={(e) => setObsWhen(e.target.value)}
                                  placeholder="Time phrases, before/after, occasion..."
                                  className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="obs-where"
                                  className="block text-xs font-bold text-[#0F2042] mb-1"
                                >
                                  Where? (Places &amp; Setting)
                                </label>
                                <input
                                  id="obs-where"
                                  type="text"
                                  value={obsWhere}
                                  onChange={(e) => setObsWhere(e.target.value)}
                                  placeholder="Cities, regions, physical setting..."
                                  className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                                />
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="obs-why"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Why? (Stated Purpose or Reason)
                              </label>
                              <input
                                id="obs-why"
                                type="text"
                                value={obsWhy}
                                onChange={(e) => setObsWhy(e.target.value)}
                                placeholder="Why does the text say this happens or is written?"
                                className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="obs-verbs"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Key Verbs &amp; Commands (Imperatives)
                              </label>
                              <textarea
                                id="obs-verbs"
                                rows={2}
                                value={obsKeyVerbs}
                                onChange={(e) => setObsKeyVerbs(e.target.value)}
                                placeholder="Record God's actions, human actions, and direct commands..."
                                className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="obs-themes"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Repeated Words &amp; Dominant Themes
                              </label>
                              {detectedKeywords.length > 0 && (
                                <div className="flex flex-wrap gap-1 mb-1.5">
                                  {detectedKeywords.slice(0, 6).map((kw) => (
                                    <button
                                      key={kw.word}
                                      type="button"
                                      onClick={() =>
                                        setObsThemes((prev) =>
                                          prev.toLowerCase().includes(kw.word)
                                            ? prev
                                            : prev.trim()
                                            ? `${prev.trim()}, ${kw.word} (${kw.count}x)`
                                            : `${kw.word} (${kw.count}x)`
                                        )
                                      }
                                      className="px-2 py-0.5 rounded-md bg-[#FAF5E4] border border-[#C5A059]/35 text-[10px] font-semibold text-[#0F2042] hover:bg-[#F3E5AB]/70 cursor-pointer"
                                    >
                                      + {kw.word} ({kw.count}x)
                                    </button>
                                  ))}
                                </div>
                              )}
                              <input
                                id="obs-themes"
                                type="text"
                                value={obsThemes}
                                onChange={(e) => setObsThemes(e.target.value)}
                                placeholder="Click detected words above or type repeated themes..."
                                className="w-full min-h-[38px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                              />
                            </div>
                          </div>
                        )}

                        {/* OBSERVE SUB-TAB 3: QUESTIONS LIST & ADDITIONAL OBSERVATIONS */}
                        {observeSubTab === "questions" && (
                          <div className="space-y-4 pt-1">
                            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/10 space-y-2.5">
                              <label
                                htmlFor="obs-question-input"
                                className="block text-xs font-bold text-[#0F2042]"
                              >
                                Questions for Interpretation (&ldquo;I don&apos;t understand this&hellip;&rdquo;)
                              </label>
                              <p className="text-[11px] text-[#64748B] leading-snug">
                                Log hard phrases, puzzling details, or deeper &ldquo;why&rdquo; questions. These carry straight into Stage 3 (Interpret).
                              </p>
                              <div className="flex gap-1.5">
                                <input
                                  id="obs-question-input"
                                  type="text"
                                  value={draftQuestion}
                                  onChange={(e) => setDraftQuestion(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      e.preventDefault();
                                      handleAddQuestion();
                                    }
                                  }}
                                  placeholder="e.g. What does v. 6 mean by 'day of Christ'?"
                                  className="flex-1 min-h-[38px] px-3 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                                />
                                <Button variant="soft" size="sm" onClick={handleAddQuestion}>
                                  + Add
                                </Button>
                              </div>

                              {obsQuestions.length > 0 && (
                                <ul className="space-y-1.5 pt-1">
                                  {obsQuestions.map((q, idx) => (
                                    <li
                                      key={`${idx}-${q.slice(0, 12)}`}
                                      className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-white border border-black/8 text-xs text-[#161B26]"
                                    >
                                      <span className="leading-snug">
                                        <strong className="text-[#855E1B] mr-1.5 tabular-nums">
                                          Q{idx + 1}.
                                        </strong>
                                        {q}
                                      </span>
                                      <button
                                        type="button"
                                        aria-label="Remove question"
                                        onClick={() => handleRemoveQuestion(idx)}
                                        className="text-[#64748B] hover:text-rose-700 cursor-pointer shrink-0 p-0.5"
                                      >
                                        <XIcon className="w-3.5 h-3.5" />
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="obs-facts"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Additional Observations &amp; Textual Notes
                              </label>
                              <textarea
                                id="obs-facts"
                                rows={4}
                                value={obsFacts}
                                onChange={(e) => setObsFacts(e.target.value)}
                                placeholder="Record any other details, tone shifts, emotional expressions, or verse-specific observations..."
                                className="w-full p-3 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none leading-relaxed"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="soft"
                            size="md"
                            onClick={() => setWizardStage(1)}
                            className="flex-1"
                          >
                            &larr; Back
                          </Button>
                          <Button
                            variant="primary"
                            size="md"
                            hasTrailingIcon
                            onClick={() => setWizardStage(3)}
                            className="flex-[2]"
                          >
                            <span>Next: Stage 3 (Interpret)</span>
                            <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* ================= STAGE 3: INTERPRET ================= */}
                    {wizardStage === 3 && (
                      <div className="rounded-3xl surface-elevated p-6 space-y-4">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold">
                          <HelpCircleIcon className="w-3.5 h-3.5" />
                          <span>Stage 3: Interpretation &mdash; &ldquo;What does it mean?&rdquo;</span>
                        </div>

                        {/* Carry-over Questions from Observe */}
                        {obsQuestions.length > 0 && (
                          <div className="p-3 rounded-2xl bg-sky-50/75 border border-sky-200 space-y-1">
                            <span className="text-[11px] font-bold text-sky-950 block">
                              Your Questions from Observation ({obsQuestions.length})
                            </span>
                            <ul className="space-y-0.5 text-[11px] text-sky-900 list-disc pl-4">
                              {obsQuestions.map((q, i) => (
                                <li key={i}>{q}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <PillTabs
                          items={[
                            { id: "contextRefs" as const, label: "1. Context & Cross-Refs" },
                            { id: "meaningChrist" as const, label: "2. Main Idea & Christ Link" },
                          ]}
                          value={interpretSubTab}
                          onChange={setInterpretSubTab}
                          ariaLabel="Interpretation sections"
                          layoutId="interpret-subtab-pill"
                          fullWidth
                          size="sm"
                        />

                        {/* INTERPRET SUB-TAB 1: CONTEXT CHECK + CROSS-REFERENCES + WORD STUDY */}
                        {interpretSubTab === "contextRefs" && (
                          <div className="space-y-4 pt-1">
                            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/10 space-y-3">
                              <span className="text-xs font-bold text-[#0F2042] block">
                                Context Check (Immediate Literary Context)
                              </span>
                              <div>
                                <label
                                  htmlFor="int-context-before"
                                  className="block text-[11px] font-semibold text-[#475569] mb-1"
                                >
                                  Preceding Context (What comes right before?)
                                </label>
                                <textarea
                                  id="int-context-before"
                                  rows={2}
                                  value={intContextBefore}
                                  onChange={(e) => setIntContextBefore(e.target.value)}
                                  placeholder={
                                    chapterNum > 1
                                      ? `How does ${book.name} ${chapterNum - 1} lead into chapter ${chapterNum}?`
                                      : `Opening of ${book.name}: how does the book begin and frame its situation?`
                                  }
                                  className="w-full p-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="int-context-after"
                                  className="block text-[11px] font-semibold text-[#475569] mb-1"
                                >
                                  Following Context (What comes right after?)
                                </label>
                                <textarea
                                  id="int-context-after"
                                  rows={2}
                                  value={intContextAfter}
                                  onChange={(e) => setIntContextAfter(e.target.value)}
                                  placeholder={
                                    chapterNum < book.chaptersCount
                                      ? `Where does the argument/narrative move next in ${book.name} ${chapterNum + 1}?`
                                      : `Closing chapter of ${book.name}: how does this bring the book's message to resolution?`
                                  }
                                  className="w-full p-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                                />
                              </div>
                            </div>

                            {/* Cross-References ("Scripture Interprets Scripture") */}
                            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/10 space-y-2.5">
                              <div>
                                <span className="text-xs font-bold text-[#0F2042] block">
                                  Cross-References (&ldquo;Scripture Interprets Scripture&rdquo;)
                                </span>
                                <p className="text-[11px] text-[#64748B]">
                                  Log parallel or supporting passages and how they clarify this text.
                                </p>
                              </div>

                              <div className="space-y-1.5">
                                <input
                                  type="text"
                                  aria-label="Related passage reference"
                                  value={draftCrossRefPassage}
                                  onChange={(e) => setDraftCrossRefPassage(e.target.value)}
                                  placeholder="Reference (e.g. Romans 8:28–30 or Isaiah 53:5)"
                                  className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                                />
                                <div className="flex gap-1.5">
                                  <input
                                    type="text"
                                    aria-label="How Scripture interprets Scripture"
                                    value={draftCrossRefInsight}
                                    onChange={(e) => setDraftCrossRefInsight(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleAddCrossRef();
                                      }
                                    }}
                                    placeholder="How does it illuminate this passage?"
                                    className="flex-1 min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                                  />
                                  <Button variant="soft" size="sm" onClick={handleAddCrossRef}>
                                    + Add
                                  </Button>
                                </div>
                              </div>

                              {crossReferences.length > 0 && (
                                <div className="space-y-1.5 pt-1">
                                  {crossReferences.map((cr) => (
                                    <div
                                      key={cr.id}
                                      className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-white border border-black/8 text-xs"
                                    >
                                      <div>
                                        <span className="font-bold text-[#855E1B] block">
                                          {cr.reference}
                                        </span>
                                        {cr.insight && (
                                          <p className="text-[#475569] leading-snug mt-0.5">
                                            {cr.insight}
                                          </p>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        aria-label={`Remove ${cr.reference}`}
                                        onClick={() => handleRemoveCrossRef(cr.id)}
                                        className="text-[#64748B] hover:text-rose-700 cursor-pointer p-0.5 shrink-0"
                                      >
                                        <XIcon className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Original Language Findings */}
                            <div>
                              <label
                                htmlFor="int-words"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Original Language Findings (Strong&apos;s Hebrew / Greek)
                              </label>
                              <textarea
                                id="int-words"
                                rows={3}
                                value={intWordStudy}
                                onChange={(e) => setIntWordStudy(e.target.value)}
                                placeholder="Tap any word in the Scripture text to look up Strong's and add it here..."
                                className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                              />
                            </div>
                          </div>
                        )}

                        {/* INTERPRET SUB-TAB 2: AUTHORIAL INTENT + MAIN IDEA IN 1 SENTENCE + CHRIST LINK */}
                        {interpretSubTab === "meaningChrist" && (
                          <div className="space-y-4 pt-1">
                            <div>
                              <label
                                htmlFor="int-intent"
                                className="block text-xs font-bold text-[#0F2042] mb-1"
                              >
                                Authorial Intent (Meaning to Original Readers)
                              </label>
                              <textarea
                                id="int-intent"
                                rows={3}
                                value={intIntent}
                                onChange={(e) => setIntIntent(e.target.value)}
                                placeholder={`What was ${book.author} communicating to the original audience, and why did they need to hear it?`}
                                className="w-full p-3 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                              />
                            </div>

                            {/* Main Idea in One Sentence */}
                            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#0F2042]/20 space-y-1.5">
                              <label
                                htmlFor="int-main-idea"
                                className="block text-xs font-bold text-[#0F2042]"
                              >
                                Main Idea in One Sentence (Exegetical Big Idea)
                              </label>
                              <p className="text-[11px] text-[#64748B]">
                                State the central point of {book.name} {chapterNum} (or summarize each section) in your own clear words.
                              </p>
                              <textarea
                                id="int-main-idea"
                                rows={3}
                                value={intMainIdea}
                                onChange={(e) => setIntMainIdea(e.target.value)}
                                placeholder="In one clear sentence, what is the central truth of this passage?"
                                className="w-full p-2.5 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none font-medium"
                              />
                            </div>

                            {/* Christ-Centred & Redemptive Link */}
                            <div className="p-3.5 rounded-2xl bg-[#FAF5E4]/65 border border-[#C5A059]/45 space-y-1.5">
                              <label
                                htmlFor="int-christ-link"
                                className="block text-xs font-bold text-[#855E1B]"
                              >
                                Christ-Centred &amp; Redemptive-Historical Link
                              </label>
                              <p className="text-[11px] text-[#475569]">
                                How does this passage anticipate, reveal, or flow from Jesus Christ, His Gospel, and the wider storyline of Scripture?
                              </p>
                              <textarea
                                id="int-christ-link"
                                rows={3}
                                value={intChristConnection}
                                onChange={(e) => setIntChristConnection(e.target.value)}
                                placeholder="Trace the promise, fulfillment, type, contrast, or Gospel grace pointing to Christ..."
                                className="w-full p-2.5 rounded-xl bg-white border border-[#C5A059]/40 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="soft"
                            size="md"
                            onClick={() => setWizardStage(2)}
                            className="flex-1"
                          >
                            &larr; Back
                          </Button>
                          <Button
                            variant="primary"
                            size="md"
                            hasTrailingIcon
                            onClick={() => setWizardStage(4)}
                            className="flex-[2]"
                          >
                            <span>Next: Stage 4 (SPACEPETS)</span>
                            <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* ================= STAGE 4: APPLY (SPACEPETS) ================= */}
                    {wizardStage === 4 && (
                      <div className="rounded-3xl surface-elevated p-6 space-y-4">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/40 text-xs font-semibold">
                          <TagIcon className="w-3.5 h-3.5" />
                          <span>Stage 4: Application &mdash; SPACEPETS Checklist</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#0F2042]">
                          Personal Transformation Lenses
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          Select the lenses that genuinely arise from {book.name} {chapterNum} and write a concrete, personal response:
                        </p>

                        <div className="space-y-2.5 max-h-[430px] overflow-y-auto overscroll-contain pr-1">
                          {SPACEPETS_FRAMEWORK.map((item) => {
                            const state = getSpacepetEntry(item.key, item.letter, item.index);
                            return (
                              <div
                                key={item.key}
                                className={`p-3 rounded-xl border transition-colors ${
                                  state.applied
                                    ? "bg-[#FAF5E4] border-[#C5A059]/60"
                                    : "bg-[#FAF7F2] border-black/8"
                                }`}
                              >
                                <button
                                  type="button"
                                  aria-pressed={state.applied}
                                  onClick={() =>
                                    toggleSpacepetCheck(item.key, item.letter, item.index)
                                  }
                                  className="w-full flex items-center justify-between cursor-pointer text-left"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-lg bg-white border border-[#C5A059]/40 text-[#855E1B] font-bold text-xs flex items-center justify-center">
                                      {item.letter}
                                    </span>
                                    <div>
                                      <span className="text-xs font-bold text-[#0F2042] block">
                                        {item.word}
                                      </span>
                                      <span className="text-[10px] text-[#64748B] block">
                                        {item.question}
                                      </span>
                                    </div>
                                  </div>
                                  <span
                                    aria-hidden="true"
                                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                                      state.applied
                                        ? "bg-[#0F2042] border-[#0F2042] text-white"
                                        : "border-slate-300 bg-white"
                                    }`}
                                  >
                                    {state.applied && (
                                      <CheckIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
                                    )}
                                  </span>
                                </button>

                                {state.applied && (
                                  <textarea
                                    rows={2}
                                    aria-label={`${item.word} application note`}
                                    value={state.note}
                                    onChange={(e) =>
                                      updateSpacepetNote(
                                        item.key,
                                        item.letter,
                                        item.index,
                                        e.target.value
                                      )
                                    }
                                    placeholder={`How will you apply this ${item.word.toLowerCase()} this week?`}
                                    className="w-full mt-2.5 p-2.5 rounded-lg bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="soft"
                            size="md"
                            onClick={() => setWizardStage(3)}
                            className="flex-1"
                          >
                            &larr; Back
                          </Button>
                          <Button
                            variant="primary"
                            size="md"
                            hasTrailingIcon
                            onClick={() => setWizardStage(5)}
                            className="flex-[2]"
                          >
                            <span>Next: Stage 5 (Review)</span>
                            <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* ================= STAGE 5: UPGRADED REVIEW & SYNTHESIS ================= */}
                    {wizardStage === 5 && (
                      <div className="rounded-3xl surface-elevated p-6 space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                            <SparklesIcon className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Stage 5: Exegetical Synthesis &amp; Review</span>
                          </div>
                          <span className="text-xs font-bold text-[#855E1B] tabular-nums">
                            {readinessPercent}% Complete
                          </span>
                        </div>

                        {/* Progress Bar + Quick Stage Jump Pills */}
                        <div className="space-y-2.5">
                          <div className="h-2 w-full rounded-full bg-[#EAE3D5] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0F2042] transition-all duration-300"
                              style={{ width: `${Math.max(8, readinessPercent)}%` }}
                            />
                          </div>
                          <div className="grid grid-cols-1 min-[360px]:grid-cols-3 gap-1.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setWizardStage(2)}
                              className="p-2 rounded-xl bg-[#FAF7F2] border border-black/8 text-left hover:border-[#0F2042]/40 cursor-pointer"
                            >
                              <span className="font-bold text-[#0F2042] block">Observe</span>
                              <span className="text-[#64748B] tabular-nums">
                                {observeFilledCount} recorded
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setWizardStage(3)}
                              className="p-2 rounded-xl bg-[#FAF7F2] border border-black/8 text-left hover:border-[#0F2042]/40 cursor-pointer"
                            >
                              <span className="font-bold text-[#0F2042] block">Interpret</span>
                              <span className="text-[#64748B] tabular-nums">
                                {interpretFilledCount} recorded
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setWizardStage(4)}
                              className="p-2 rounded-xl bg-[#FAF7F2] border border-black/8 text-left hover:border-[#0F2042]/40 cursor-pointer"
                            >
                              <span className="font-bold text-[#0F2042] block">SPACEPETS</span>
                              <span className="text-[#64748B] tabular-nums">
                                {appliedCount} applied
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Structured Study Dossier */}
                        <div className="space-y-3 max-h-[340px] overflow-y-auto overscroll-contain pr-1">
                          {/* Main Idea Card */}
                          <div className="p-3.5 rounded-2xl bg-[#FAF5E4]/75 border border-[#C5A059]/45 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B]">
                                Main Idea (One Sentence)
                              </span>
                              {obsGenre && (
                                <span className="text-[10px] font-semibold text-[#0F2042] bg-white/80 px-2 py-0.5 rounded-full border border-black/8">
                                  {obsGenre}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#0F2042] font-semibold leading-relaxed">
                              {intMainIdea.trim() ||
                                obsParaphrase.trim() ||
                                "Add your one-sentence Main Idea in Stage 3 (Interpret) to anchor your study."}
                            </p>
                          </div>

                          {/* Outline Summary */}
                          {sortedOutlineSections.length > 0 && (
                            <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-[#475569] block">
                                Passage Outline ({sortedOutlineSections.length})
                              </span>
                              <div className="space-y-1 text-xs">
                                {sortedOutlineSections.map((sec) => (
                                  <div key={sec.id} className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-[#855E1B] tabular-nums">
                                      vv. {sec.startVerse}&ndash;{sec.endVerse}
                                    </span>
                                    <span className="text-[#161B26] font-medium">{sec.title}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Observation Highlights */}
                          {(obsCharacters ||
                            obsWhat ||
                            obsWhen ||
                            obsWhere ||
                            obsWhy ||
                            obsKeyVerbs ||
                            obsConnectors ||
                            obsContrasts ||
                            obsCauseEffect ||
                            obsQuestions.length > 0) && (
                            <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5 text-xs">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-[#475569] block">
                                Observation Highlights
                              </span>
                              {obsCharacters && (
                                <p>
                                  <strong className="text-[#0F2042]">Who:</strong> {obsCharacters}
                                </p>
                              )}
                              {obsWhat && (
                                <p>
                                  <strong className="text-[#0F2042]">What:</strong> {obsWhat}
                                </p>
                              )}
                              {(obsWhen || obsWhere) && (
                                <p>
                                  <strong className="text-[#0F2042]">When / Where:</strong>{" "}
                                  {[obsWhen, obsWhere].filter(Boolean).join(" • ")}
                                </p>
                              )}
                              {obsWhy && (
                                <p>
                                  <strong className="text-[#0F2042]">Why:</strong> {obsWhy}
                                </p>
                              )}
                              {obsKeyVerbs && (
                                <p>
                                  <strong className="text-[#0F2042]">Verbs &amp; Commands:</strong>{" "}
                                  {obsKeyVerbs}
                                </p>
                              )}
                              {obsConnectors && (
                                <p>
                                  <strong className="text-[#0F2042]">Connectors:</strong>{" "}
                                  {obsConnectors}
                                </p>
                              )}
                              {obsContrasts && (
                                <p>
                                  <strong className="text-[#0F2042]">Contrasts:</strong>{" "}
                                  {obsContrasts}
                                </p>
                              )}
                              {obsCauseEffect && (
                                <p>
                                  <strong className="text-[#0F2042]">Cause &amp; Effect:</strong>{" "}
                                  {obsCauseEffect}
                                </p>
                              )}
                              {obsQuestions.length > 0 && (
                                <p>
                                  <strong className="text-[#0F2042]">Questions ({obsQuestions.length}):</strong>{" "}
                                  {obsQuestions.join(" • ")}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Interpretation & Christocentric Link */}
                          {(intContextBefore ||
                            intContextAfter ||
                            intIntent ||
                            crossReferences.length > 0 ||
                            intChristConnection) && (
                            <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5 text-xs">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-[#475569] block">
                                Interpretation &amp; Gospel Connection
                              </span>
                              {(intContextBefore || intContextAfter) && (
                                <p>
                                  <strong className="text-[#0F2042]">Immediate Context:</strong>{" "}
                                  {[
                                    intContextBefore && `Before: ${intContextBefore}`,
                                    intContextAfter && `After: ${intContextAfter}`,
                                  ]
                                    .filter(Boolean)
                                    .join(" | ")}
                                </p>
                              )}
                              {intIntent && (
                                <p>
                                  <strong className="text-[#0F2042]">Authorial Intent:</strong>{" "}
                                  {intIntent}
                                </p>
                              )}
                              {crossReferences.length > 0 && (
                                <p>
                                  <strong className="text-[#0F2042]">Cross-Refs:</strong>{" "}
                                  {crossReferences
                                    .map((c) => `${c.reference}${c.insight ? ` (${c.insight})` : ""}`)
                                    .join("; ")}
                                </p>
                              )}
                              {intChristConnection && (
                                <p className="text-[#855E1B] font-medium">
                                  <strong className="text-[#0F2042]">Christ Link:</strong>{" "}
                                  {intChristConnection}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Applied SPACEPETS */}
                          {appliedSpacepetsList.length > 0 && (
                            <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5 text-xs">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-[#475569] block">
                                SPACEPETS Applications ({appliedSpacepetsList.length})
                              </span>
                              <div className="space-y-1">
                                {appliedSpacepetsList.map(({ item, state }) => (
                                  <p key={item.key}>
                                    <strong className="text-[#855E1B]">
                                      [{item.letter}] {item.word}:
                                    </strong>{" "}
                                    {state.note || "Marked for obedience & reflection"}
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Personal Closing Takeaway / Prayer */}
                        <div>
                          <label
                            htmlFor="review-takeaway"
                            className="block text-xs font-bold text-[#0F2042] mb-1"
                          >
                            Personal Takeaway &amp; Prayer Response
                          </label>
                          <textarea
                            id="review-takeaway"
                            rows={2}
                            value={personalTakeaway}
                            onChange={(e) => setPersonalTakeaway(e.target.value)}
                            placeholder="Write your final prayer or single life-application commitment from this chapter..."
                            className="w-full p-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                          />
                        </div>

                        {/* Formatted AI Pastoral & Exegetical Review */}
                        <Button
                          variant="outline"
                          size="md"
                          fullWidth
                          onClick={() => void handleRequestAiReview()}
                          disabled={isAiReviewLoading}
                        >
                          {isAiReviewLoading ? (
                            <>
                              <LoaderIcon className="w-4 h-4 animate-spin" />
                              <span>Reviewing Your Exegesis...</span>
                            </>
                          ) : (
                            <>
                              <SparklesIcon className="w-4 h-4 text-[#855E1B]" />
                              <span>{aiReview ? "Refresh AI Study Review" : "Get AI Study Review"}</span>
                            </>
                          )}
                        </Button>

                        {aiReview && (
                          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 max-h-64 overflow-y-auto overscroll-contain">
                            <FormattedAiText text={aiReview} />
                          </div>
                        )}

                        <div className="space-y-2 pt-1">
                          <Button
                            variant="primary"
                            size="md"
                            fullWidth
                            onClick={() => void handleSaveStudy(true)}
                            disabled={isSaving || !user}
                          >
                            <CheckCircleIcon className="w-4 h-4 text-[#F3E5AB]" />
                            <span>
                              {saveSuccess
                                ? "Saved to My Studies!"
                                : "Complete & Save to My Studies"}
                            </span>
                          </Button>

                          <Button href="/notebook" variant="soft" size="md" fullWidth>
                            Open My Studies Notebook &rarr;
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* OPTION B: LIVE FULL CHAPTER ANALYSIS MODE */}
        {studyMode === "analysis" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Live Scripture Reader (5 cols) */}
            <div className="lg:col-span-5 rounded-3xl surface-elevated p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-black/8">
                <div>
                  <h2 className="text-lg font-serif font-bold text-[#0F2042] tracking-wide">
                    {chapterReference}
                  </h2>
                  <span className="text-xs font-medium text-[#855E1B]">
                    {translationName}
                  </span>
                </div>
                <select
                  aria-label="Bible translation"
                  value={translation}
                  onChange={(e) => setTranslation(normalizeTranslationId(e.target.value))}
                  className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-black/12 text-xs font-bold text-[#0F2042] cursor-pointer"
                >
                  {SUPPORTED_TRANSLATIONS.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4 scripture-text text-[#161B26] text-sm sm:text-base leading-relaxed max-h-[70vh] overflow-y-auto overscroll-contain pr-2">
                {verses.map((verse) => (
                  <p key={verse.verse} className="relative pl-6">
                    <sup className="absolute left-0 top-1 text-[#855E1B] font-sans font-bold text-[11px] select-none tabular-nums">
                      {verse.verse}
                    </sup>
                    {renderVerseWords(verse)}
                  </p>
                ))}
              </div>
            </div>

            {/* Right Column: Live Chapter Analysis Tabs (7 cols) */}
            <div className="lg:col-span-7 rounded-3xl surface-elevated p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <PillTabs
                    items={[
                      { id: "observe" as const, label: "1. Observation" },
                      { id: "interpret" as const, label: "2. Interpretation" },
                      { id: "apply" as const, label: "3. SPACEPETS" },
                    ]}
                    value={analysisTab}
                    onChange={setAnalysisTab}
                    ariaLabel="Live chapter analysis sections"
                    layoutId="study-analysis-pill"
                    fullWidth
                    size="sm"
                  />
                </div>
                <IconButton
                  variant="soft"
                  size="sm"
                  aria-label="Regenerate chapter analysis"
                  onClick={() => void loadLiveStudioAnalysis(true)}
                  disabled={isStudioAnalysisLoading}
                >
                  <RefreshIcon
                    className={`w-3.5 h-3.5 ${isStudioAnalysisLoading ? "animate-spin" : ""}`}
                  />
                </IconButton>
              </div>

              {isStudioAnalysisLoading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] space-y-2">
                    <div className="h-3 w-36 rounded bg-[#EAE3D5]" />
                    <div className="h-4 w-full rounded bg-[#EAE3D5]/80" />
                    <div className="h-4 w-4/5 rounded bg-[#EAE3D5]/70" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="h-24 rounded-xl bg-[#FAF7F2]" />
                    <div className="h-24 rounded-xl bg-[#FAF7F2]" />
                  </div>
                </div>
              ) : studioAnalysisError ? (
                <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200 flex items-center justify-between gap-3">
                  <span className="text-xs text-rose-900">{studioAnalysisError}</span>
                  <Button
                    variant="soft"
                    size="sm"
                    onClick={() => void loadLiveStudioAnalysis(true)}
                  >
                    Retry
                  </Button>
                </div>
              ) : aiStudioAnalysis ? (
                <>
                  {analysisTab === "observe" && (
                    <div role="tabpanel" className="space-y-6">
                      <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8">
                        <span className="text-[11px] uppercase font-bold text-[#855E1B] block mb-1">
                          Executive Observation Summary
                        </span>
                        <p className="text-sm text-[#161B26] leading-relaxed">
                          {aiStudioAnalysis.observation.summary}
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xs uppercase font-bold text-[#475569] tracking-wider mb-2.5">
                          Key People &amp; Roles
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {aiStudioAnalysis.observation.characters.map((char, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-xl bg-[#FAF7F2] border border-black/8"
                            >
                              <span className="text-xs font-bold text-[#0F2042] block">
                                {char.name}
                              </span>
                              <span className="text-[11px] font-medium text-[#855E1B] block">
                                {char.role}
                              </span>
                              <p className="text-[11px] text-[#475569] mt-1">
                                {char.significance}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs uppercase font-bold text-[#475569] tracking-wider mb-2.5">
                          Repeated Themes
                        </h3>
                        <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-4 gap-2">
                          {aiStudioAnalysis.observation.repeatedThemes.map((theme, idx) => (
                            <div
                              key={idx}
                              className="p-3 rounded-xl bg-[#FAF7F2] border border-black/8 text-center"
                            >
                              <span className="text-xs font-bold text-[#0F2042] block">
                                {theme.word}
                              </span>
                              <span className="text-[10px] text-[#64748B] block tabular-nums">
                                {theme.count}x • {theme.nuance}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {analysisTab === "interpret" && (
                    <div role="tabpanel" className="space-y-6">
                      <div className="p-4 rounded-2xl bg-[#FAF5E4]/60 border border-[#C5A059]/35">
                        <span className="text-[11px] uppercase font-bold text-[#855E1B] block mb-1">
                          Theological Heart
                        </span>
                        <p className="text-sm text-[#0F2042] leading-relaxed font-medium">
                          {aiStudioAnalysis.interpretation.theologicalHeart}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-xs uppercase font-bold text-[#475569] tracking-wider">
                          Exegetical Insights
                        </h3>
                        {aiStudioAnalysis.interpretation.exegeticalInsights.map(
                          (insight, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-xl bg-[#FAF7F2] border border-black/8 space-y-1"
                            >
                              <span className="text-xs font-bold text-[#0F2042] block">
                                {insight.topic}
                              </span>
                              <p className="text-xs text-[#475569] leading-relaxed">
                                {insight.explanation}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {analysisTab === "apply" && (
                    <div role="tabpanel" className="space-y-4">
                      <p className="text-xs text-[#475569]">
                        {aiStudioAnalysis.application.summary}
                      </p>

                      <div className="space-y-3 max-h-[550px] overflow-y-auto overscroll-contain pr-1">
                        {aiStudioAnalysis.application.spacepetsPoints.map((point, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2"
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-[#FAF5E4] text-[#855E1B] font-bold text-xs flex items-center justify-center border border-[#C5A059]/40">
                                {point.letter}
                              </span>
                              <span className="text-xs font-bold text-[#0F2042]">
                                {point.title}
                              </span>
                            </div>
                            <p className="text-xs text-[#161B26] leading-relaxed pl-8">
                              {point.takeaway}
                            </p>
                            <div className="ml-8 p-2.5 rounded-lg bg-white border border-black/8 text-[11px] text-[#475569]">
                              <strong className="text-[#855E1B]">Practical Step:</strong>{" "}
                              {point.actionStep}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        )}

        {/* Live Strong's Original Language Modal */}
        <AnimatePresence>
          {isWordModalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="strongs-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.2, ease: "easeOut" } }}
                exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
                onClick={() => setIsWordModalOpen(false)}
                className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } }}
                exit={{ opacity: 0, scale: 0.99, y: -8, transition: { duration: 0.15, ease: "easeOut" } }}
                className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-8 space-y-4 text-[#161B26]"
              >
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label="Close lexicon modal"
                  onClick={() => setIsWordModalOpen(false)}
                  className="absolute top-5 right-5"
                >
                  <XIcon className="w-5 h-5" />
                </IconButton>

                {isWordLoading ? (
                  <div className="space-y-4 py-4 animate-pulse">
                    <div className="h-6 w-28 rounded-lg bg-[#EAE3D5]" />
                    <div className="h-9 w-48 rounded bg-[#EAE3D5]" />
                    <div className="h-24 w-full rounded-2xl bg-[#FAF7F2]" />
                    <div className="h-20 w-full rounded-xl bg-[#FAF5E4]/60" />
                  </div>
                ) : wordError ? (
                  <div className="space-y-3 py-4">
                    <h3 id="strongs-modal-title" className="text-base font-bold text-[#0F2042]">
                      Original Language Lookup
                    </h3>
                    <p className="text-xs text-rose-800">{wordError}</p>
                  </div>
                ) : activeWordEntry ? (
                  <>
                    <div className="flex items-center gap-2.5 flex-wrap pr-8">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/40">
                        {activeWordEntry.number}
                      </span>
                      <span className="text-xs text-[#475569] font-medium">
                        {activeWordEntry.language} • {activeWordEntry.partOfSpeech}
                      </span>
                    </div>

                    <div>
                      <h3
                        id="strongs-modal-title"
                        className="text-3xl font-black text-[#0F2042] font-serif"
                      >
                        {activeWordEntry.lemma}
                      </h3>
                      <p className="text-xs text-[#855E1B] font-mono mt-0.5">
                        Transliteration:{" "}
                        <span className="font-bold">{activeWordEntry.transliteration}</span> (
                        {activeWordEntry.pronunciation}) • &ldquo;{activeWordEntry.word}&rdquo; (v.{" "}
                        {activeWordEntry.verse})
                      </p>
                      {activeWordEntry.usageSummary && (
                        <p className="text-[11px] text-[#64748B] mt-1">
                          {activeWordEntry.usageSummary}
                        </p>
                      )}
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8">
                      <span className="text-[11px] uppercase font-bold text-[#855E1B] block mb-1">
                        Lexical Definition
                      </span>
                      <p className="text-sm text-[#161B26] leading-relaxed">
                        {activeWordEntry.definition}
                      </p>
                    </div>

                    {activeWordEntry.theologicalNote && (
                      <div className="p-3.5 rounded-xl bg-[#FAF5E4]/60 border border-[#C5A059]/35 text-xs text-[#475569] leading-relaxed">
                        <span className="font-bold text-[#0F2042] block mb-1">
                          Contextual &amp; Theological Nuance:
                        </span>
                        {activeWordEntry.theologicalNote}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <Button
                        variant="primary"
                        size="md"
                        className="flex-1"
                        onClick={handleAppendWordToNotes}
                        disabled={wordAddedFeedback}
                      >
                        {wordAddedFeedback ? (
                          <>
                            <CheckIcon className="w-4 h-4 text-emerald-300" />
                            <span>Added to Stage 3 Word Study</span>
                          </>
                        ) : (
                          <span>+ Add to Stage 3 Word Study Notes</span>
                        )}
                      </Button>
                      <Button
                        variant="soft"
                        size="md"
                        onClick={() => setIsWordModalOpen(false)}
                      >
                        Close
                      </Button>
                    </div>
                  </>
                ) : null}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Live Historical Context Drawer */}
        <AnimatePresence>
          {isContextDrawerOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="context-drawer-title"
              className="fixed inset-0 z-50 flex justify-end"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.2, ease: "easeOut" } }}
                exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
                onClick={() => setIsContextDrawerOpen(false)}
                className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
              />

              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0, transition: { type: "spring", duration: 0.45, bounce: 0 } }}
                exit={{ x: "100%", transition: { duration: 0.2, ease: "easeOut" } }}
                className="relative z-10 w-full max-w-md bg-white border-l border-black/10 h-full p-6 sm:p-8 overflow-y-auto overscroll-contain space-y-6 shadow-2xl"
              >
                <div className="flex items-center justify-between pb-4 border-b border-black/8">
                  <div className="flex items-center gap-2">
                    <CompassIcon className="w-5 h-5 text-[#855E1B]" />
                    <div>
                      <h3 id="context-drawer-title" className="text-lg font-bold text-[#0F2042]">
                        Historical Context
                      </h3>
                      <span className="text-xs text-[#64748B]">
                        {book.name} {chapterNum} • {book.author} ({book.dateWritten})
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <IconButton
                      variant="ghost"
                      size="sm"
                      aria-label="Regenerate historical context"
                      onClick={() => void loadLiveContext(true)}
                      disabled={isContextLoading}
                    >
                      <RefreshIcon
                        className={`w-4 h-4 ${isContextLoading ? "animate-spin" : ""}`}
                      />
                    </IconButton>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      aria-label="Close historical context"
                      onClick={() => setIsContextDrawerOpen(false)}
                    >
                      <XIcon className="w-5 h-5" />
                    </IconButton>
                  </div>
                </div>

                {isContextLoading ? (
                  <div className="space-y-4 animate-pulse">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="p-4 rounded-2xl bg-[#FAF7F2] space-y-2">
                        <div className="h-3.5 w-24 rounded bg-[#EAE3D5]" />
                        <div className="h-4 w-full rounded bg-[#EAE3D5]/80" />
                        <div className="h-4 w-4/5 rounded bg-[#EAE3D5]/70" />
                      </div>
                    ))}
                  </div>
                ) : contextError ? (
                  <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-3">
                    <p className="text-xs text-rose-900">{contextError}</p>
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={() => void loadLiveContext(true)}
                    >
                      Retry
                    </Button>
                  </div>
                ) : aiContext ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 inline-flex items-center gap-1">
                        <LandmarkIcon className="w-3 h-3" />
                        Historical Era
                      </span>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {aiContext.historicalEra}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 inline-flex items-center gap-1">
                        <UsersIcon className="w-3 h-3" />
                        Original Audience
                      </span>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {aiContext.originalAudience}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 inline-flex items-center gap-1">
                        <CompassIcon className="w-3 h-3" />
                        Geographical Setting
                      </span>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {aiContext.geographicalSetting}
                      </p>
                    </div>

                    {aiContext.culturalCustoms?.length > 0 && (
                      <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 inline-block">
                          Cultural Customs &amp; Background
                        </span>
                        <ul className="space-y-1.5 text-xs text-[#475569] list-disc pl-4 leading-relaxed">
                          {aiContext.culturalCustoms.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : null}

                <Button
                  variant="soft"
                  size="md"
                  fullWidth
                  onClick={() => setIsContextDrawerOpen(false)}
                >
                  Back to Scripture
                </Button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
