"use client";

import { useCallback, useEffect, useState, useRef, useMemo } from "react";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import {
  ALL_BIBLE_BOOKS,
  BookMetadata,
  getBookBySlug,
} from "@/lib/bible-data/books-catalog";
import {
  TranslationId,
  normalizeTranslationId,
} from "@/lib/bible-data/translations";
import { getStudy, saveStudy } from "@/lib/storage/studies-repo";
import {
  getCachedChapterGuide,
  saveCachedChapterGuideSection,
  type AiChapterContext,
  type AiChapterIbs,
  type AiChapterIntro,
  type AiGuideTab,
} from "@/lib/storage/chapter-guides-repo";
import type {
  CommentaryResponse,
  CommentaryTabId,
} from "@/app/api/bible-commentary/route";
import {
  getUserProfilePrefs,
  type AudioSpeedOption,
} from "@/lib/storage/profile-repo";
import {
  DEFAULT_AUDIO_VOICE,
  getAudioVoiceById,
  type AudioVoiceId,
} from "@/lib/bible-data/audio-voices";
import { useChapterBookmarks } from "@/hooks/useChapterBookmarks";
import { useBibleAudio } from "@/hooks/useBibleAudio";
import { BibleIndexView } from "@/components/bible/BibleIndexView";
import { BibleBookView } from "@/components/bible/BibleBookView";
import {
  BibleToolsPanel,
  type ContextChatMessage,
} from "@/components/bible/BibleToolsPanel";
import { BibleTranslationModal } from "@/components/bible/BibleTranslationModal";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BookmarkIcon,
  VolumeIcon,
  SquareIcon,
  TypeIcon,
  CopyIcon,
  CheckIcon,
  XIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LoaderIcon,
  MoreVerticalIcon,
  PauseIcon,
  PlayIcon,
  SkipForwardIcon,
  SkipBackIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";

type ViewMode = "index" | "book" | "reader";

const STOP_WORDS = new Set([
  "the", "and", "of", "to", "in", "that", "he", "was", "for", "on", "are", "as",
  "with", "his", "they", "i", "at", "be", "this", "have", "from", "or", "one",
  "had", "by", "word", "but", "not", "what", "all", "were", "we", "when", "your",
  "can", "said", "there", "use", "an", "each", "which", "she", "do", "how", "their",
  "if", "will", "up", "other", "about", "out", "many", "then", "them", "these",
  "so", "some", "her", "would", "make", "like", "him", "into", "time", "has",
  "look", "two", "more", "go", "see", "no", "way", "could", "my", "than", "first",
  "water", "been", "call", "who", "oil", "its", "now", "find", "down", "day",
  "did", "get", "come", "made", "may", "part",
]);

export default function BiblePage() {
  const { user } = useAuth();

  // Navigation & Core State
  const [viewMode, setViewMode] = useState<ViewMode>("index");
  const [selectedBookSlug, setSelectedBookSlug] = useState<string>("genesis");
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [translation, setTranslation] = useState<TranslationId>("KJV");

  // Screen 1: Index Filters & Chapter Bookmarks
  const [indexFilter, setIndexFilter] = useState<"ALL" | "OT" | "NT" | "SAVED">("ALL");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const {
    bookmarks: bookmarkedChapters,
    isChapterBookmarked,
    toggleChapterBookmark,
  } = useChapterBookmarks();

  // Screen 2: Book Overview
  const [isBookIntroOpen, setIsBookIntroOpen] = useState(true);

  // Screen 3: Tools Panel
  const [isToolsPanelOpen, setIsToolsPanelOpen] = useState(true);
  const [activeToolTab, setActiveToolTab] = useState<"intro" | "ibs" | "commentary" | "context">("intro");
  const [commentarySubTab, setCommentarySubTab] = useState<CommentaryTabId>("exposition");
  const [commentaryVerseFilter, setCommentaryVerseFilter] = useState<number | "ALL">("ALL");

  // Font & Display adjustments
  const [isFontAdjusterOpen, setIsFontAdjusterOpen] = useState(false);
  const [isTranslationPickerOpen, setIsTranslationPickerOpen] = useState(false);
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg" | "xl">("base");
  const [fontFamily, setFontFamily] = useState<"serif" | "sans">("serif");
  const [lineSpacing] = useState<"normal" | "relaxed" | "loose">("relaxed");
  const [preferredAudioSpeed, setPreferredAudioSpeed] = useState<AudioSpeedOption>(1);
  const [preferredAudioVoice, setPreferredAudioVoice] = useState<AudioVoiceId>(
    DEFAULT_AUDIO_VOICE
  );

  // Reader interactions
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [copiedVerse, setCopiedVerse] = useState<number | null>(null);
  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Scripture text loading
  const [chapterVerses, setChapterVerses] = useState<{ verse: number; text: string }[]>([]);
  const [isLoadingVerses, setIsLoadingVerses] = useState(false);
  const [versesError, setVersesError] = useState<string | null>(null);

  // Dual-tier Bible Audio Narration
  const {
    isPlaying: isPlayingAudio,
    isPaused: isPausedAudio,
    isBuffering: isBufferingAudio,
    currentVerse: currentlySpeakingVerse,
    speed: audioSpeed,
    voice: audioVoice,
    audioError,
    togglePlayPause: handleTogglePlayAudio,
    playVerse: handlePlaySpecificVerse,
    nextVerse: handleNextSpeechVerse,
    prevVerse: handlePrevSpeechVerse,
    stop: stopAudio,
    cycleSpeed: handleCycleAudioSpeed,
    cycleVoice: handleCycleAudioVoice,
    clearError: clearAudioError,
  } = useBibleAudio(chapterVerses, preferredAudioSpeed, preferredAudioVoice);

  // Study Tools State (IBS My Studies Notes + AI Guides + Web Commentaries + Context Q&A)
  const [userObservationNote, setUserObservationNote] = useState("");
  const [isSavingStudy, setIsSavingStudy] = useState(false);
  const [isNoteSaved, setIsNoteSaved] = useState(false);
  const [spacepetsState, setSpacepetsState] = useState<
    Record<string, { applied: boolean; note: string }>
  >({});

  // Cached AI Chapter Guides (Intro / IBS / Context)
  const [guideCacheKey, setGuideCacheKey] = useState<string>("");
  const [aiIntro, setAiIntro] = useState<AiChapterIntro | null>(null);
  const [aiIbs, setAiIbs] = useState<AiChapterIbs | null>(null);
  const [aiContext, setAiContext] = useState<AiChapterContext | null>(null);
  const [aiTabLoading, setAiTabLoading] = useState<Record<AiGuideTab, boolean>>({
    intro: false,
    ibs: false,
    context: false,
  });
  const [aiTabError, setAiTabError] = useState<Record<AiGuideTab, string | null>>({
    intro: null,
    ibs: null,
    context: null,
  });
  const aiRequestedRef = useRef<Set<string>>(new Set());

  // Live Web Commentaries (helloao.org)
  const commentaryCacheRef = useRef<Map<string, CommentaryResponse>>(new Map());
  const [commentaryData, setCommentaryData] = useState<CommentaryResponse | null>(null);
  const [isCommentaryLoading, setIsCommentaryLoading] = useState(false);
  const [commentaryError, setCommentaryError] = useState<string | null>(null);
  const [commentaryRetryNonce, setCommentaryRetryNonce] = useState(0);

  // Context Q&A Chat
  const [contextQuestion, setContextQuestion] = useState("");
  const [contextMessages, setContextMessages] = useState<ContextChatMessage[]>([]);
  const [isContextLoading, setIsContextLoading] = useState(false);

  const currentBook: BookMetadata = useMemo(() => {
    return getBookBySlug(selectedBookSlug) || ALL_BIBLE_BOOKS[0];
  }, [selectedBookSlug]);

  // Load user's saved My Studies notes & Firestore-cached AI guides when chapter changes
  useEffect(() => {
    let isMounted = true;
    const chapterKey = `${currentBook.slug}:${selectedChapter}`;

    const setBlankState = () => {
      setUserObservationNote("");
      const initialSpacepets: Record<string, { applied: boolean; note: string }> = {};
      ["S", "P", "A", "C", "E", "P", "E", "T", "S"].forEach((l) => {
        initialSpacepets[l] = { applied: false, note: "" };
      });
      setSpacepetsState(initialSpacepets);
    };

    setAiIntro(null);
    setAiIbs(null);
    setAiContext(null);
    setAiTabError({ intro: null, ibs: null, context: null });
    setGuideCacheKey("");
    setContextMessages([]);
    setContextQuestion("");

    if (!user?.uid) {
      setBlankState();
      setGuideCacheKey(chapterKey);
    } else {
      getStudy(user.uid, currentBook.slug, selectedChapter)
        .then((existing) => {
          if (!isMounted) return;
          if (existing) {
            setUserObservationNote(
              existing.observations?.facts || existing.keyTakeaway || ""
            );
            setSpacepetsState(existing.spacepetsAnswers || {});
          } else {
            setBlankState();
          }
        })
        .catch(() => {
          if (isMounted) setBlankState();
        });

      getCachedChapterGuide(user.uid, currentBook.slug, selectedChapter)
        .then((cached) => {
          if (!isMounted) return;
          if (cached?.intro) setAiIntro(cached.intro);
          if (cached?.ibs) setAiIbs(cached.ibs);
          if (cached?.context) setAiContext(cached.context);
          setGuideCacheKey(chapterKey);
        })
        .catch(() => {
          if (isMounted) setGuideCacheKey(chapterKey);
        });
    }

    return () => {
      isMounted = false;
    };
  }, [user?.uid, currentBook.slug, selectedChapter]);

  // Generate a single AI guide tab and persist to Firestore cache
  const generateAiTab = useCallback(
    async (tab: AiGuideTab, force = false) => {
      const reqKey = `${currentBook.slug}:${selectedChapter}:${tab}`;
      if (!force && aiRequestedRef.current.has(reqKey)) return;
      aiRequestedRef.current.add(reqKey);

      setAiTabLoading((prev) => ({ ...prev, [tab]: true }));
      setAiTabError((prev) => ({ ...prev, [tab]: null }));

      try {
        const excerpt = chapterVerses
          .slice(0, 25)
          .map((v) => `${v.verse}. ${v.text}`)
          .join(" ");

        const res = await fetch("/api/ai/chapter-study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tab,
            book: currentBook.name,
            chapter: selectedChapter,
            translation,
            versesText: excerpt,
            genre: currentBook.genre,
            literaryMode: currentBook.literaryMode,
          }),
        });

        const payload = (await res.json()) as {
          success?: boolean;
          data?: AiChapterIntro | AiChapterIbs | AiChapterContext;
          error?: string;
        };

        if (!res.ok || !payload.success || !payload.data) {
          throw new Error(payload.error || "Could not generate chapter guide.");
        }

        if (tab === "intro") {
          const introData = payload.data as AiChapterIntro;
          setAiIntro(introData);
          if (user?.uid) {
            void saveCachedChapterGuideSection(
              user.uid,
              currentBook.slug,
              selectedChapter,
              "intro",
              introData
            );
          }
        } else if (tab === "ibs") {
          const ibsData = payload.data as AiChapterIbs;
          setAiIbs(ibsData);
          if (user?.uid) {
            void saveCachedChapterGuideSection(
              user.uid,
              currentBook.slug,
              selectedChapter,
              "ibs",
              ibsData
            );
          }
        } else {
          const contextData = payload.data as AiChapterContext;
          setAiContext(contextData);
          if (user?.uid) {
            void saveCachedChapterGuideSection(
              user.uid,
              currentBook.slug,
              selectedChapter,
              "context",
              contextData
            );
          }
        }
      } catch (err) {
        aiRequestedRef.current.delete(reqKey);
        setAiTabError((prev) => ({
          ...prev,
          [tab]:
            err instanceof Error
              ? err.message
              : "Failed to generate AI study notes.",
        }));
      } finally {
        setAiTabLoading((prev) => ({ ...prev, [tab]: false }));
      }
    },
    [
      currentBook.genre,
      currentBook.literaryMode,
      currentBook.name,
      currentBook.slug,
      selectedChapter,
      translation,
      chapterVerses,
      user?.uid,
    ]
  );

  // Auto-generate active AI tab (Intro, IBS, Context) only if not already cached in Firestore
  useEffect(() => {
    if (viewMode !== "reader" || !isToolsPanelOpen) return;
    if (activeToolTab === "commentary") return;
    const expectedKey = `${currentBook.slug}:${selectedChapter}`;
    if (guideCacheKey !== expectedKey) return;
    if (isLoadingVerses) return;

    const alreadyHasData =
      (activeToolTab === "intro" && Boolean(aiIntro)) ||
      (activeToolTab === "ibs" && Boolean(aiIbs)) ||
      (activeToolTab === "context" && Boolean(aiContext));

    if (!alreadyHasData && !aiTabLoading[activeToolTab] && !aiTabError[activeToolTab]) {
      void generateAiTab(activeToolTab, false);
    }
  }, [
    viewMode,
    isToolsPanelOpen,
    activeToolTab,
    currentBook.slug,
    selectedChapter,
    guideCacheKey,
    isLoadingVerses,
    aiIntro,
    aiIbs,
    aiContext,
    aiTabLoading,
    aiTabError,
    generateAiTab,
  ]);

  // Fetch real open-web Commentary when Commentary tab or sub-tab is active
  useEffect(() => {
    if (viewMode !== "reader" || !isToolsPanelOpen || activeToolTab !== "commentary") {
      return;
    }

    let isMounted = true;
    const cacheKey = `${currentBook.slug}:${selectedChapter}:${commentarySubTab}`;
    const cached = commentaryCacheRef.current.get(cacheKey);
    if (cached && commentaryRetryNonce === 0) {
      setCommentaryData(cached);
      setCommentaryError(null);
      setIsCommentaryLoading(false);
      return;
    }

    setIsCommentaryLoading(true);
    setCommentaryError(null);

    fetch(
      `/api/bible-commentary?bookSlug=${encodeURIComponent(
        currentBook.slug
      )}&chapter=${selectedChapter}&source=${encodeURIComponent(commentarySubTab)}`
    )
      .then(async (res) => {
        const data = (await res.json()) as CommentaryResponse & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        return data;
      })
      .then((data) => {
        if (!isMounted) return;
        commentaryCacheRef.current.set(cacheKey, data);
        setCommentaryData(data);
        setIsCommentaryLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setCommentaryData(null);
        setCommentaryError(
          err instanceof Error
            ? err.message
            : "Unable to load web commentary right now."
        );
        setIsCommentaryLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [
    viewMode,
    isToolsPanelOpen,
    activeToolTab,
    currentBook.slug,
    selectedChapter,
    commentarySubTab,
    commentaryRetryNonce,
  ]);

  // Dynamic Keyword Extraction from active chapter verses
  const dynamicKeywords = useMemo(() => {
    if (!chapterVerses.length) return [];
    const counts: Record<string, number> = {};

    chapterVerses.forEach((v) => {
      const words = v.text
        .toLowerCase()
        .replace(/[^a-z\s]/g, "")
        .split(/\s+/)
        .filter((w) => w.length > 3 && !STOP_WORDS.has(w));
      words.forEach((w) => {
        counts[w] = (counts[w] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word, occurrences]) => ({
        word: word.charAt(0).toUpperCase() + word.slice(1),
        occurrences,
      }));
  }, [chapterVerses]);

  // Load saved reader & audio defaults from Profile preferences
  useEffect(() => {
    if (!user?.uid) return;
    let isMounted = true;
    getUserProfilePrefs(user.uid)
      .then((prefs) => {
        if (!isMounted || !prefs) return;
        if (prefs.preferredTranslation) {
          setTranslation(normalizeTranslationId(prefs.preferredTranslation));
        }
        if (prefs.readerFontSize) setFontSize(prefs.readerFontSize);
        if (prefs.readerFontFamily) setFontFamily(prefs.readerFontFamily);
        if (prefs.audioSpeed) setPreferredAudioSpeed(prefs.audioSpeed);
        if (prefs.audioVoice) setPreferredAudioVoice(prefs.audioVoice);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [user?.uid]);

  // Auto-scroll active spoken verse into view
  useEffect(() => {
    if (!currentlySpeakingVerse) return;
    const node = verseRefs.current[currentlySpeakingVerse];
    if (!node) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [currentlySpeakingVerse]);

  // Load verses when book, chapter, or translation changes
  useEffect(() => {
    let isMounted = true;
    const loadVerses = async () => {
      setIsLoadingVerses(true);
      setVersesError(null);

      try {
        const res = await fetch(
          `/api/bible-chapter?book=${encodeURIComponent(
            currentBook.name
          )}&chapter=${selectedChapter}&translation=${encodeURIComponent(
            translation
          )}`
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          verses?: { verse: number; text: string }[];
        };
        if (data.verses && Array.isArray(data.verses) && data.verses.length > 0) {
          if (isMounted) {
            setChapterVerses(data.verses);
            setIsLoadingVerses(false);
          }
          return;
        }
        throw new Error("Empty verses");
      } catch (err) {
        console.warn("Chapter fetch failed:", err);
        if (isMounted) {
          setChapterVerses([]);
          setVersesError(
            `Couldn't load ${currentBook.name} ${selectedChapter} (${translation}). Check your connection and try switching chapters or retrying.`
          );
          setIsLoadingVerses(false);
        }
      }
    };

    void loadVerses();
    stopAudio();

    return () => {
      isMounted = false;
    };
  }, [currentBook.name, selectedChapter, translation, stopAudio]);

  const filteredBooks = useMemo(() => {
    return ALL_BIBLE_BOOKS.filter((b) => {
      const matchesFilter =
        indexFilter === "ALL" || indexFilter === "SAVED"
          ? true
          : indexFilter === "OT"
          ? b.testament === "OT"
          : b.testament === "NT";

      const matchesSearch =
        searchQuery.trim() === "" ||
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.slug.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [indexFilter, searchQuery]);

  const handleSaveIbsStudy = async () => {
    if (!user?.uid) return;
    setIsSavingStudy(true);
    try {
      await saveStudy(user.uid, {
        bookSlug: currentBook.slug,
        bookName: currentBook.name,
        chapterNumber: selectedChapter,
        status: "in-progress",
        mode: "analysis",
        observations: {
          facts: userObservationNote,
        },
        interpretations: {},
        spacepetsAnswers: spacepetsState,
        keyTakeaway: userObservationNote || undefined,
      });
      setIsNoteSaved(true);
      setTimeout(() => setIsNoteSaved(false), 2600);
    } catch (err) {
      console.error("Failed to save IBS study notes:", err);
    } finally {
      setIsSavingStudy(false);
    }
  };

  const handleToggleSpacepets = (letter: string) => {
    setSpacepetsState((prev) => {
      const existing = prev[letter] || { applied: false, note: "" };
      const updated = {
        ...prev,
        [letter]: {
          ...existing,
          applied: !existing.applied,
        },
      };

      if (user?.uid) {
        void saveStudy(user.uid, {
          bookSlug: currentBook.slug,
          bookName: currentBook.name,
          chapterNumber: selectedChapter,
          status: "in-progress",
          mode: "analysis",
          observations: { facts: userObservationNote },
          interpretations: {},
          spacepetsAnswers: updated,
          keyTakeaway: userObservationNote || undefined,
        });
      }

      return updated;
    });
  };

  const handleSpacepetsNoteChange = (letter: string, text: string) => {
    setSpacepetsState((prev) => ({
      ...prev,
      [letter]: {
        applied: true,
        note: text,
      },
    }));
  };

  const handleAskContextQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = contextQuestion.trim();
    if (!trimmed) return;

    setIsContextLoading(true);
    try {
      const excerpt = chapterVerses
        .slice(0, 15)
        .map((v) => `${v.verse}. ${v.text}`)
        .join(" ");

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "qa",
          book: currentBook.name,
          chapter: selectedChapter,
          translation,
          versesText: excerpt,
          query: trimmed,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { result?: string };
        if (data.result) {
          setContextMessages((prev) => [
            ...prev,
            {
              id: `${Date.now()}`,
              question: trimmed,
              answer: data.result!,
            },
          ]);
          setContextQuestion("");
        }
      }
    } catch (err) {
      console.error("Context Q&A error:", err);
    } finally {
      setIsContextLoading(false);
    }
  };

  const handleCopyVerse = (verseNum: number, text: string) => {
    const formatted = `"${text}" — ${currentBook.name} ${selectedChapter}:${verseNum} (${translation})`;
    void navigator.clipboard.writeText(formatted);
    setCopiedVerse(verseNum);
    setTimeout(() => setCopiedVerse(null), 2000);
  };

  const handlePrevChapter = () => {
    if (selectedChapter > 1) {
      setSelectedChapter((prev) => prev - 1);
    } else {
      const idx = ALL_BIBLE_BOOKS.findIndex((b) => b.slug === currentBook.slug);
      if (idx > 0) {
        const prevBook = ALL_BIBLE_BOOKS[idx - 1];
        setSelectedBookSlug(prevBook.slug);
        setSelectedChapter(prevBook.chaptersCount);
      }
    }
  };

  const handleNextChapter = () => {
    if (selectedChapter < currentBook.chaptersCount) {
      setSelectedChapter((prev) => prev + 1);
    } else {
      const idx = ALL_BIBLE_BOOKS.findIndex((b) => b.slug === currentBook.slug);
      if (idx < ALL_BIBLE_BOOKS.length - 1) {
        const nextBook = ALL_BIBLE_BOOKS[idx + 1];
        setSelectedBookSlug(nextBook.slug);
        setSelectedChapter(1);
      }
    }
  };

  const fontSizeClass =
    fontSize === "sm"
      ? "text-xs sm:text-sm"
      : fontSize === "lg"
      ? "text-base sm:text-lg"
      : fontSize === "xl"
      ? "text-lg sm:text-xl"
      : "text-sm sm:text-base";

  const lineHeightClass =
    lineSpacing === "normal"
      ? "leading-normal"
      : lineSpacing === "loose"
      ? "leading-loose"
      : "leading-relaxed";

  const fontFamClass = fontFamily === "serif" ? "scripture-text" : "font-sans";

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto pb-12 select-text">
        {viewMode === "index" && (
          <BibleIndexView
            books={filteredBooks}
            bookmarkedChapters={bookmarkedChapters}
            indexFilter={indexFilter}
            onChangeFilter={setIndexFilter}
            isSearchOpen={isSearchOpen}
            onToggleSearch={setIsSearchOpen}
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            onSelectBook={(slug) => {
              setSelectedBookSlug(slug);
              setViewMode("book");
            }}
            onSelectBookmarkedChapter={(bookSlug, chapterNum) => {
              setSelectedBookSlug(bookSlug);
              setSelectedChapter(chapterNum);
              setViewMode("reader");
            }}
            onRemoveBookmarkedChapter={(bookSlug, chapterNum) => {
              void toggleChapterBookmark(bookSlug, chapterNum);
            }}
          />
        )}

        {viewMode === "book" && (
          <BibleBookView
            book={currentBook}
            isBookIntroOpen={isBookIntroOpen}
            onToggleIntro={() => setIsBookIntroOpen((prev) => !prev)}
            onBackToIndex={() => setViewMode("index")}
            onOpenSearch={() => {
              setViewMode("index");
              setIsSearchOpen(true);
            }}
            onSelectChapter={(chNum) => {
              setSelectedChapter(chNum);
              setViewMode("reader");
            }}
            isChapterBookmarked={(chNum) =>
              isChapterBookmarked(currentBook.slug, chNum)
            }
            onToggleChapterBookmark={(chNum) => {
              void toggleChapterBookmark(currentBook.slug, chNum);
            }}
          />
        )}

        {viewMode === "reader" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT COLUMN: SCRIPTURE READER */}
              <div
                className={`space-y-4 ${
                  isToolsPanelOpen ? "lg:col-span-7" : "lg:col-span-12"
                }`}
              >
                {/* Top Control Bar */}
                <div className="rounded-2xl surface-card p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IconButton
                      variant="soft"
                      size="md"
                      onClick={() => setViewMode("book")}
                      aria-label="Back to chapters"
                    >
                      <ArrowLeftIcon className="w-4 h-4" />
                    </IconButton>

                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-base sm:text-lg font-serif font-bold text-[#0F2042] tracking-tight">
                        {currentBook.name} {selectedChapter}
                      </h1>

                      <button
                        type="button"
                        onClick={() => setIsTranslationPickerOpen(true)}
                        aria-label={`Change Bible translation (currently ${translation})`}
                        className="px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-[#FAF5E4] hover:bg-[#F3E5AB]/70 text-[#855E1B] border border-[#C5A059]/40 cursor-pointer transition-colors"
                      >
                        {translation}
                      </button>
                    </div>
                  </div>

                  {/* Right Tools Icons */}
                  <div className="flex items-center gap-1.5">
                    {/* Bookmark Current Chapter */}
                    <IconButton
                      variant={
                        isChapterBookmarked(currentBook.slug, selectedChapter)
                          ? "outline"
                          : "soft"
                      }
                      size="md"
                      aria-pressed={isChapterBookmarked(
                        currentBook.slug,
                        selectedChapter
                      )}
                      aria-label={
                        isChapterBookmarked(currentBook.slug, selectedChapter)
                          ? `Remove bookmark for ${currentBook.name} ${selectedChapter}`
                          : `Bookmark ${currentBook.name} ${selectedChapter}`
                      }
                      onClick={() =>
                        void toggleChapterBookmark(currentBook.slug, selectedChapter)
                      }
                    >
                      <BookmarkIcon
                        className={`w-4 h-4 ${
                          isChapterBookmarked(currentBook.slug, selectedChapter)
                            ? "fill-[#9E7324] text-[#855E1B]"
                            : ""
                        }`}
                      />
                    </IconButton>

                    {/* Font Adjuster Toggle */}
                    <div className="relative">
                      <IconButton
                        variant={isFontAdjusterOpen ? "dark" : "soft"}
                        size="md"
                        aria-expanded={isFontAdjusterOpen}
                        aria-label="Font size and typeface preferences"
                        onClick={() => setIsFontAdjusterOpen(!isFontAdjusterOpen)}
                      >
                        <TypeIcon className="w-4 h-4" />
                      </IconButton>

                      {isFontAdjusterOpen && (
                        <div className="absolute right-0 top-12 z-40 w-64 max-w-[calc(100vw-2rem)] rounded-2xl surface-elevated bg-white border border-black/10 p-4 space-y-3.5 text-xs text-[#161B26]">
                          <div className="flex items-center justify-between pb-2 border-b border-black/8">
                            <span className="font-bold text-[#0F2042]">Text Preferences</span>
                            <IconButton
                              variant="ghost"
                              size="sm"
                              aria-label="Close text preferences"
                              onClick={() => setIsFontAdjusterOpen(false)}
                            >
                              <XIcon className="w-4 h-4" />
                            </IconButton>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[#64748B] text-[10px] uppercase font-bold">
                              Text Size
                            </span>
                            <div className="grid grid-cols-4 gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-black/6">
                              {(["sm", "base", "lg", "xl"] as const).map((sz) => (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() => setFontSize(sz)}
                                  className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                                    fontSize === sz
                                      ? "bg-[#0F2042] text-white"
                                      : "text-[#475569] hover:text-[#0F2042]"
                                  }`}
                                >
                                  {sz.toUpperCase()}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[#64748B] text-[10px] uppercase font-bold">
                              Typeface
                            </span>
                            <div className="grid grid-cols-2 gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-black/6">
                              <button
                                type="button"
                                onClick={() => setFontFamily("serif")}
                                className={`py-1.5 rounded-lg text-xs font-bold font-serif cursor-pointer transition-colors ${
                                  fontFamily === "serif"
                                    ? "bg-[#0F2042] text-white"
                                    : "text-[#475569] hover:text-[#0F2042]"
                                }`}
                              >
                                Serif
                              </button>
                              <button
                                type="button"
                                onClick={() => setFontFamily("sans")}
                                className={`py-1.5 rounded-lg text-xs font-bold font-sans cursor-pointer transition-colors ${
                                  fontFamily === "sans"
                                    ? "bg-[#0F2042] text-white"
                                    : "text-[#475569] hover:text-[#0F2042]"
                                }`}
                              >
                                Sans
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Read Aloud */}
                    <IconButton
                      variant={isPlayingAudio ? "dark" : "soft"}
                      size="md"
                      onClick={() =>
                        handleTogglePlayAudio(highlightedVerse ?? undefined)
                      }
                      aria-label={
                        isPlayingAudio && !isPausedAudio
                          ? "Pause audio narration"
                          : "Read chapter aloud"
                      }
                    >
                      <VolumeIcon className="w-4 h-4" />
                    </IconButton>

                    {/* Toggle Right Tools Panel */}
                    <IconButton
                      variant={isToolsPanelOpen ? "dark" : "soft"}
                      size="md"
                      onClick={() => setIsToolsPanelOpen(!isToolsPanelOpen)}
                      aria-expanded={isToolsPanelOpen}
                      aria-label={isToolsPanelOpen ? "Close tools panel" : "Open tools panel"}
                    >
                      <MoreVerticalIcon className="w-4 h-4" />
                    </IconButton>
                  </div>
                </div>

                {/* Chapter Prev / Next Sub-Bar */}
                <div className="rounded-xl bg-[#F3EFE6] border border-black/8 px-3 py-1.5 flex items-center justify-between text-xs text-[#475569]">
                  <button
                    type="button"
                    onClick={handlePrevChapter}
                    aria-label="Previous chapter"
                    className="min-h-[44px] sm:min-h-[36px] px-2.5 hover:text-[#0F2042] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronLeftIcon className="w-4 h-4" />
                    <span className="hidden sm:inline font-medium">Prev</span>
                  </button>

                  <span className="font-mono font-semibold text-[#0F2042] tabular-nums">
                    Chapter {selectedChapter} of {currentBook.chaptersCount}
                  </span>

                  <button
                    type="button"
                    onClick={handleNextChapter}
                    aria-label="Next chapter"
                    className="min-h-[44px] sm:min-h-[36px] px-2.5 hover:text-[#0F2042] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span className="hidden sm:inline font-medium">
                      {selectedChapter < currentBook.chaptersCount ? `Ch. ${selectedChapter + 1}` : "Next Book"}
                    </span>
                    <ChevronRightIcon className="w-4 h-4" />
                  </button>
                </div>

                {/* Audio Error Notice */}
                {audioError && (
                  <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 flex items-center justify-between gap-3 text-xs text-rose-900">
                    <div className="flex items-center gap-2">
                      <AlertCircleIcon className="w-4 h-4 text-rose-700 shrink-0" />
                      <span>{audioError}</span>
                    </div>
                    <IconButton
                      variant="ghost"
                      size="sm"
                      aria-label="Dismiss audio notice"
                      onClick={clearAudioError}
                    >
                      <XIcon className="w-4 h-4" />
                    </IconButton>
                  </div>
                )}

                {/* Sequential Audio Player Strip */}
                {isPlayingAudio && (
                  <div className="rounded-2xl bg-[#FAF5E4] border border-[#C5A059]/45 p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#0F2042] shadow-xs">
                    <div className="flex items-center gap-2">
                      {isBufferingAudio ? (
                        <LoaderIcon className="w-3.5 h-3.5 text-[#855E1B] animate-spin shrink-0" />
                      ) : (
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            isPausedAudio
                              ? "bg-[#64748B]"
                              : "bg-[#9E7324] animate-pulse"
                          }`}
                        />
                      )}
                      <span className="tabular-nums">
                        {isBufferingAudio
                          ? "Loading audio:"
                          : isPausedAudio
                          ? "Paused:"
                          : "Reading:"}{" "}
                        <strong>
                          {currentBook.name} {selectedChapter}:
                          {currentlySpeakingVerse || 1}
                        </strong>{" "}
                        ({translation})
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={handleCycleAudioVoice}
                        aria-label={`Narrator voice: ${getAudioVoiceById(audioVoice).name}. Activate to switch voice`}
                        className="min-h-[34px] px-2.5 py-1 rounded-full bg-white hover:bg-[#FAF7F2] border border-black/12 text-[11px] font-semibold text-[#0F2042] cursor-pointer transition-colors"
                      >
                        {getAudioVoiceById(audioVoice).name}
                      </button>

                      <button
                        type="button"
                        onClick={handleCycleAudioSpeed}
                        aria-label={`Playback speed ${audioSpeed}x. Activate to change speed`}
                        className="min-h-[34px] px-2.5 py-1 rounded-full bg-white hover:bg-[#FAF7F2] border border-black/12 text-[11px] font-mono font-bold text-[#0F2042] tabular-nums cursor-pointer transition-colors"
                      >
                        {audioSpeed}×
                      </button>

                      <IconButton
                        variant="outline"
                        size="sm"
                        onClick={handlePrevSpeechVerse}
                        aria-label="Previous verse"
                      >
                        <SkipBackIcon className="w-3.5 h-3.5" />
                      </IconButton>

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleTogglePlayAudio()}
                      >
                        {isPausedAudio ? (
                          <>
                            <PlayIcon className="w-3.5 h-3.5 translate-x-px" />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <PauseIcon className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </>
                        )}
                      </Button>

                      <IconButton
                        variant="outline"
                        size="sm"
                        onClick={handleNextSpeechVerse}
                        aria-label="Next verse"
                      >
                        <SkipForwardIcon className="w-3.5 h-3.5" />
                      </IconButton>

                      <IconButton
                        variant="danger"
                        size="sm"
                        onClick={stopAudio}
                        aria-label="Stop reading"
                        className="ml-0.5"
                      >
                        <SquareIcon className="w-3.5 h-3.5" />
                      </IconButton>
                    </div>
                  </div>
                )}

                {/* Scripture Text Reader View */}
                <div className="rounded-3xl surface-elevated p-5 sm:p-8 md:p-10 min-h-[480px]">
                  {isLoadingVerses ? (
                    <div className="space-y-4 animate-pulse" aria-label="Loading Scripture text">
                      {[92, 78, 88, 65, 95, 82, 74, 90].map((width, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-2">
                          <div className="h-4 w-4 rounded bg-[#EAE3D5] shrink-0 mt-1" />
                          <div className="flex-1 space-y-2">
                            <div
                              className="h-4 rounded bg-[#EAE3D5]"
                              style={{ width: `${width}%` }}
                            />
                            {idx % 2 === 0 && (
                              <div
                                className="h-4 rounded bg-[#EAE3D5]/70"
                                style={{ width: `${Math.max(45, width - 24)}%` }}
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : versesError ? (
                    <div className="py-16 text-center space-y-3">
                      <AlertCircleIcon className="w-8 h-8 text-[#855E1B] mx-auto" />
                      <p className="text-sm font-semibold text-[#0F2042]">
                        {versesError}
                      </p>
                    </div>
                  ) : (
                    <div className={`space-y-3.5 text-[#161B26] ${fontFamClass} ${fontSizeClass} ${lineHeightClass}`}>
                      {chapterVerses.map((v) => {
                        const isSpeakingThis = currentlySpeakingVerse === v.verse;
                        const isHighlighted = highlightedVerse === v.verse;
                        const isCopied = copiedVerse === v.verse;

                        return (
                          <div
                            key={v.verse}
                            ref={(el) => {
                              verseRefs.current[v.verse] = el;
                            }}
                            onClick={() => {
                              setHighlightedVerse(isHighlighted ? null : v.verse);
                              setCommentaryVerseFilter(isHighlighted ? "ALL" : v.verse);
                            }}
                            className={`group relative p-2.5 rounded-xl transition-colors cursor-pointer border ${
                              isSpeakingThis
                                ? "bg-[#FAF5E4] border-[#C5A059] text-[#0F2042]"
                                : isHighlighted
                                ? "bg-[#F3EFE6] border-[#C5A059]/50 text-[#0F2042]"
                                : "hover:bg-[#FAF7F2] border-transparent"
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <sup className="font-mono text-xs font-bold text-[#855E1B] select-none pt-1.5 tabular-nums">
                                {v.verse}
                              </sup>

                              <span className="flex-1 leading-relaxed">
                                {v.text}
                              </span>

                              <div className="flex items-center gap-0.5 ml-1 shrink-0 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity font-sans">
                                <button
                                  type="button"
                                  aria-label={`Read aloud from verse ${v.verse}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePlaySpecificVerse(v.verse);
                                  }}
                                  className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 p-2 sm:p-1.5 flex items-center justify-center rounded-full hover:bg-black/5 text-[#64748B] hover:text-[#0F2042] cursor-pointer"
                                >
                                  <VolumeIcon className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Copy verse ${v.verse}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyVerse(v.verse, v.text);
                                  }}
                                  className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 p-2 sm:p-1.5 flex items-center justify-center rounded-full hover:bg-black/5 text-[#64748B] hover:text-[#0F2042] cursor-pointer"
                                >
                                  {isCopied ? (
                                    <CheckIcon className="w-3.5 h-3.5 text-emerald-700" />
                                  ) : (
                                    <CopyIcon className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: TOOLS PANEL */}
              {isToolsPanelOpen && (
                <BibleToolsPanel
                  book={currentBook}
                  selectedChapter={selectedChapter}
                  activeToolTab={activeToolTab}
                  onChangeToolTab={setActiveToolTab}
                  aiIntro={aiIntro}
                  aiIbs={aiIbs}
                  aiContext={aiContext}
                  aiTabLoading={aiTabLoading}
                  aiTabError={aiTabError}
                  onRegenerateAiTab={(tab) => void generateAiTab(tab, true)}
                  commentarySubTab={commentarySubTab}
                  onChangeCommentarySubTab={(sub) => {
                    setCommentaryRetryNonce(0);
                    setCommentarySubTab(sub);
                  }}
                  commentaryData={commentaryData}
                  isCommentaryLoading={isCommentaryLoading}
                  commentaryError={commentaryError}
                  onRetryCommentary={() => setCommentaryRetryNonce((n) => n + 1)}
                  commentaryVerseFilter={commentaryVerseFilter}
                  onClearVerseFilter={() => setCommentaryVerseFilter("ALL")}
                  dynamicKeywords={dynamicKeywords}
                  userObservationNote={userObservationNote}
                  onChangeObservationNote={setUserObservationNote}
                  onSaveIbsStudy={() => void handleSaveIbsStudy()}
                  isSavingStudy={isSavingStudy}
                  isNoteSaved={isNoteSaved}
                  spacepetsState={spacepetsState}
                  onToggleSpacepets={handleToggleSpacepets}
                  onSpacepetsNoteChange={handleSpacepetsNoteChange}
                  contextQuestion={contextQuestion}
                  onChangeContextQuestion={setContextQuestion}
                  isContextLoading={isContextLoading}
                  contextMessages={contextMessages}
                  onAskContextQuestion={(e) => void handleAskContextQuestion(e)}
                  onClose={() => setIsToolsPanelOpen(false)}
                />
              )}
            </div>
          </div>
        )}

        <BibleTranslationModal
          isOpen={isTranslationPickerOpen}
          currentTranslation={translation}
          onSelect={setTranslation}
          onClose={() => setIsTranslationPickerOpen(false)}
        />
      </div>
    </AppLayout>
  );
}
