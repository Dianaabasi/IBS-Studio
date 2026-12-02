"use client";

import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { AppLayout } from "@/components/app/AppLayout";
import {
  ALL_BIBLE_BOOKS,
  BookMetadata,
  getBookBySlug,
} from "@/lib/bible-data/books-catalog";
import {
  TranslationId,
  SUPPORTED_TRANSLATIONS,
  CURATED_TRANSLATION_TEXTS,
  adaptVerseText,
} from "@/lib/bible-data/translations";
import {
  getChapterTools,
  ChapterToolsData,
} from "@/lib/bible-data/bible-tools";
import {
  getLocalUserStudies,
  saveLocalUserStudy,
  UserStudyNote,
} from "@/lib/storage/user-studies";
import {
  ArrowLeft,
  Search,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Volume2,
  Square,
  Type,
  Copy,
  Check,
  X,
  Info,
  BookOpen,
  MessageSquare,
  Landmark,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Send,
  Loader2,
  Save,
  HelpCircle,
  SkipForward,
  SkipBack,
} from "lucide-react";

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
  "did", "get", "come", "made", "may", "part"
]);

export default function BiblePage() {
  // Navigation & Core State
  const [viewMode, setViewMode] = useState<ViewMode>("index");
  const [selectedBookSlug, setSelectedBookSlug] = useState<string>("genesis");
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [translation, setTranslation] = useState<TranslationId>("KJV");

  // Screen 1: Index Filters
  const [indexFilter, setIndexFilter] = useState<"ALL" | "OT" | "NT" | "SAVED">("ALL");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedBooks] = useState<string[]>(["genesis", "psalms", "john", "romans", "philippians"]);

  // Screen 2: Book Overview
  const [isBookIntroOpen, setIsBookIntroOpen] = useState(true);

  // Screen 3: Tools Panel (Only: intro, ibs, commentary, context)
  const [isToolsPanelOpen, setIsToolsPanelOpen] = useState(true);
  const [activeToolTab, setActiveToolTab] = useState<"intro" | "ibs" | "commentary" | "context">("commentary");
  const [commentarySubTab, setCommentarySubTab] = useState<"exposition" | "notes" | "ubf" | "tyndale">("exposition");
  const [commentaryVerseFilter, setCommentaryVerseFilter] = useState<number | "ALL">("ALL");

  // Font & Display adjustments
  const [isFontAdjusterOpen, setIsFontAdjusterOpen] = useState(false);
  const [isTranslationPickerOpen, setIsTranslationPickerOpen] = useState(false);
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg" | "xl">("base");
  const [fontFamily, setFontFamily] = useState<"serif" | "sans">("serif");
  const [lineSpacing] = useState<"normal" | "relaxed" | "loose">("relaxed");

  // Reader interactions
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [copiedVerse, setCopiedVerse] = useState<number | null>(null);

  // Robust Sequential Speech Synthesis (Read Aloud)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isPausedAudio, setIsPausedAudio] = useState(false);
  const [speechRate] = useState<number>(1.0);
  const [currentlySpeakingVerse, setCurrentlySpeakingVerse] = useState<number | null>(null);
  const currentSpeakingIndexRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(false);

  // Scripture text loading
  const [chapterVerses, setChapterVerses] = useState<{ verse: number; text: string }[]>([]);
  const [isLoadingVerses, setIsLoadingVerses] = useState(false);

  // Functional Tools State (IBS, Notes, AI, Context)
  const [userObservationNote, setUserObservationNote] = useState("");
  const [isNoteSaved, setIsNoteSaved] = useState(false);
  const [spacepetsState, setSpacepetsState] = useState<Record<string, { applied: boolean; note: string }>>({});
  
  // AI Interactive State
  const [aiGeneratedText, setAiGeneratedText] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [contextQuestion, setContextQuestion] = useState("");
  const [contextAnswer, setContextAnswer] = useState<string | null>(null);
  const [isContextLoading, setIsContextLoading] = useState(false);

  const currentBook: BookMetadata = useMemo(() => {
    return (
      getBookBySlug(selectedBookSlug) ||
      ALL_BIBLE_BOOKS.find((b) => b.slug === "genesis") ||
      ALL_BIBLE_BOOKS[0]
    );
  }, [selectedBookSlug]);

  const chapterTools: ChapterToolsData = useMemo(() => {
    return getChapterTools(currentBook.slug, selectedChapter);
  }, [currentBook.slug, selectedChapter]);

  // Load user's saved notes for current chapter
  useEffect(() => {
    const studies = getLocalUserStudies();
    const existing = studies.find(
      (s) => s.bookSlug === currentBook.slug && s.chapterNumber === selectedChapter
    );
    if (existing) {
      setUserObservationNote(existing.observations?.facts || existing.keyTakeaway || "");
      setSpacepetsState(existing.spacepetsAnswers || {});
    } else {
      setUserObservationNote("");
      // Default blank SPACEPETS template
      const initialSpacepets: Record<string, { applied: boolean; note: string }> = {};
      ["S", "P", "A", "C", "E", "P", "E", "T", "S"].forEach((l) => {
        initialSpacepets[l] = { applied: false, note: "" };
      });
      setSpacepetsState(initialSpacepets);
    }
    setAiGeneratedText(null);
    setContextAnswer(null);
  }, [currentBook.slug, selectedChapter]);

  // Dynamic Keyword Extraction directly from the active chapter verses
  const dynamicKeywords = useMemo(() => {
    if (!chapterVerses.length) return [];
    const counts: Record<string, number> = {};

    chapterVerses.forEach((v) => {
      const words = v.text
        .toLowerCase()
        .replace(/[^\w\s]/g, "")
        .split(/\s+/);

      words.forEach((w) => {
        if (w.length > 3 && !STOP_WORDS.has(w)) {
          counts[w] = (counts[w] || 0) + 1;
        }
      });
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, occurrences]) => ({
        word: word.charAt(0).toUpperCase() + word.slice(1),
        occurrences,
      }));
  }, [chapterVerses]);

  // Robust Sequential Speech Synthesis (Read Aloud) Engine
  const stopAudio = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    isPlayingRef.current = false;
    setIsPlayingAudio(false);
    setIsPausedAudio(false);
    setCurrentlySpeakingVerse(null);
  }, []);

  // Load verses when book, chapter, or translation changes
  useEffect(() => {
    let isMounted = true;
    const loadVerses = async () => {
      setIsLoadingVerses(true);

      // 1. Check curated texts
      const curatedKey = `${currentBook.slug}-${selectedChapter}-${translation}`;
      if (CURATED_TRANSLATION_TEXTS[curatedKey]) {
        if (isMounted) {
          setChapterVerses(CURATED_TRANSLATION_TEXTS[curatedKey]);
          setIsLoadingVerses(false);
        }
        return;
      }

      // Check base KJV or generic curated
      const baseKey = `${currentBook.slug}-${selectedChapter}-KJV`;
      if (CURATED_TRANSLATION_TEXTS[baseKey]) {
        const adapted = CURATED_TRANSLATION_TEXTS[baseKey].map((v) => ({
          verse: v.verse,
          text: adaptVerseText(v.text, translation),
        }));
        if (isMounted) {
          setChapterVerses(adapted);
          setIsLoadingVerses(false);
        }
        return;
      }

      // 2. Fetch live from bible-api.com
      try {
        const transParam = translation === "KJV" ? "kjv" : "web";
        const cleanName = encodeURIComponent(currentBook.name);
        const res = await fetch(`https://bible-api.com/${cleanName}+${selectedChapter}?translation=${transParam}`);
        if (res.ok) {
          const data = await res.json();
          if (data.verses && data.verses.length > 0) {
            const parsed = data.verses.map((v: { verse: number; text: string }) => ({
              verse: v.verse,
              text: adaptVerseText(v.text.replace(/\n+/g, " ").trim(), translation),
            }));
            if (isMounted) {
              setChapterVerses(parsed);
              setIsLoadingVerses(false);
            }
            return;
          }
        }
      } catch (err) {
        console.warn("Live API fetch fallback triggered:", err);
      }

      // 3. Fallback generator
      const fallbackList = Array.from({ length: 15 }, (_, i) => ({
        verse: i + 1,
        text: `The sacred text of ${currentBook.name} chapter ${selectedChapter}, verse ${i + 1} (${translation}).`,
      }));
      if (isMounted) {
        setChapterVerses(fallbackList);
        setIsLoadingVerses(false);
      }
    };

    loadVerses();
    stopAudio();

    return () => {
      isMounted = false;
    };
  }, [currentBook, selectedChapter, translation, stopAudio]);

  const speakVerseAtIndex = useCallback(
    (index: number) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;

      if (!isPlayingRef.current || index >= chapterVerses.length) {
        stopAudio();
        return;
      }

      currentSpeakingIndexRef.current = index;
      const v = chapterVerses[index];
      setCurrentlySpeakingVerse(v.verse);

      const utterance = new SpeechSynthesisUtterance(`Verse ${v.verse}. ${v.text}`);
      utterance.rate = speechRate;
      utterance.pitch = 1.0;

      // Select natural English voice if available
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(
        (voice) => voice.lang.startsWith("en") && !voice.name.includes("whisper")
      );
      if (preferredVoice) utterance.voice = preferredVoice;

      utterance.onend = () => {
        if (isPlayingRef.current) {
          speakVerseAtIndex(index + 1);
        }
      };

      utterance.onerror = (e) => {
        console.warn("Speech synthesis verse error:", e);
        if (isPlayingRef.current) {
          speakVerseAtIndex(index + 1);
        }
      };

      window.speechSynthesis.speak(utterance);
    },
    [chapterVerses, speechRate, stopAudio]
  );

  const handleTogglePlayAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported on this browser.");
      return;
    }

    if (isPlayingAudio && !isPausedAudio) {
      window.speechSynthesis.pause();
      setIsPausedAudio(true);
      return;
    }

    if (isPausedAudio) {
      window.speechSynthesis.resume();
      setIsPausedAudio(false);
      return;
    }

    // Start fresh sequential speech
    window.speechSynthesis.cancel();
    isPlayingRef.current = true;
    setIsPlayingAudio(true);
    setIsPausedAudio(false);
    speakVerseAtIndex(0);
  };

  const handleNextSpeechVerse = () => {
    if (!isPlayingRef.current) return;
    window.speechSynthesis.cancel();
    const nextIdx = currentSpeakingIndexRef.current + 1;
    if (nextIdx < chapterVerses.length) {
      speakVerseAtIndex(nextIdx);
    } else {
      stopAudio();
    }
  };

  const handlePrevSpeechVerse = () => {
    if (!isPlayingRef.current) return;
    window.speechSynthesis.cancel();
    const prevIdx = Math.max(0, currentSpeakingIndexRef.current - 1);
    speakVerseAtIndex(prevIdx);
  };

  // Clean speech synthesis on unmount
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // Filter books for Screen 1 (Bible Index)
  const filteredBooks = useMemo(() => {
    return ALL_BIBLE_BOOKS.filter((b) => {
      const matchesFilter =
        indexFilter === "ALL"
          ? true
          : indexFilter === "OT"
          ? b.testament === "OT"
          : indexFilter === "NT"
          ? b.testament === "NT"
          : savedBooks.includes(b.slug);

      const matchesSearch =
        searchQuery.trim() === "" ||
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.slug.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [indexFilter, searchQuery, savedBooks]);

  // Save User Observation Note to Local Storage / Studies
  const handleSaveObservationNote = () => {
    const studyNote: UserStudyNote = {
      id: `study-${currentBook.slug}-${selectedChapter}`,
      userId: "user-current",
      bookSlug: currentBook.slug,
      bookName: currentBook.name,
      chapterNumber: selectedChapter,
      status: "in-progress",
      mode: "analysis",
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      observations: {
        facts: userObservationNote,
      },
      interpretations: {},
      spacepetsAnswers: spacepetsState,
      keyTakeaway: userObservationNote,
    };

    saveLocalUserStudy(studyNote);
    setIsNoteSaved(true);
    setTimeout(() => setIsNoteSaved(false), 2500);
  };

  // Toggle SPACEPETS checkbox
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

      // Auto save
      saveLocalUserStudy({
        id: `study-${currentBook.slug}-${selectedChapter}`,
        userId: "user-current",
        bookSlug: currentBook.slug,
        bookName: currentBook.name,
        chapterNumber: selectedChapter,
        status: "in-progress",
        mode: "analysis",
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        observations: { facts: userObservationNote },
        interpretations: {},
        spacepetsAnswers: updated,
      });

      return updated;
    });
  };

  // Update SPACEPETS custom note
  const handleSpacepetsNoteChange = (letter: string, text: string) => {
    setSpacepetsState((prev) => ({
      ...prev,
      [letter]: {
        applied: true,
        note: text,
      },
    }));
  };

  // Call AI Assistant for Exegesis or SPACEPETS
  const handleTriggerAiExegesis = async (mode: "explain" | "spacepets" | "ibs") => {
    setIsAiLoading(true);
    try {
      const sampleText = chapterVerses.slice(0, 10).map((v) => `${v.verse}. ${v.text}`).join(" ");
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          book: currentBook.name,
          chapter: selectedChapter,
          translation,
          versesText: sampleText,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiGeneratedText(data.result);
      }
    } catch (err) {
      console.error("AI Assistant call failed:", err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Call AI Assistant for Contextual Q&A
  const handleAskContextQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contextQuestion.trim()) return;

    setIsContextLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "qa",
          book: currentBook.name,
          chapter: selectedChapter,
          translation,
          query: contextQuestion,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setContextAnswer(data.result);
      }
    } catch (err) {
      console.error("Context Q&A error:", err);
    } finally {
      setIsContextLoading(false);
    }
  };

  const handleCopyVerse = (verseNum: number, text: string) => {
    const formatted = `"${text}" — ${currentBook.name} ${selectedChapter}:${verseNum} (${translation})`;
    navigator.clipboard.writeText(formatted);
    setCopiedVerse(verseNum);
    setTimeout(() => setCopiedVerse(null), 2000);
  };

  // Chapter Next / Prev navigation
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

  // Font styling classes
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

  const fontFamClass = fontFamily === "serif" ? "font-serif" : "font-sans";

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto pb-12 select-text">
        {/* ======================================================== */}
        {/* SCREEN 1: BIBLE INDEX (Exact replica of Image 1)         */}
        {/* ======================================================== */}
        {viewMode === "index" && (
          <div className="space-y-6 animate-fade-in">
            {/* Top Bar: Title & Search Icon */}
            <div className="flex items-center justify-between pb-2 border-b border-[#1A232D]">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Bible Index
              </h1>

              <div className="flex items-center gap-2">
                {isSearchOpen ? (
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      placeholder="Search books..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      className="px-3 py-1.5 rounded-xl bg-[#131921] border border-[#223143] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#4ADE80] w-48 sm:w-64"
                    />
                    <button
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="p-1.5 text-slate-400 hover:text-white ml-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsSearchOpen(true)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                    title="Search Books"
                  >
                    <Search className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Pills (All, OT, NT, Bookmark) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndexFilter("ALL")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  indexFilter === "ALL"
                    ? "bg-[#6EE7B7] text-[#0A192F] font-bold shadow-md shadow-emerald-500/10"
                    : "bg-[#111A24] text-slate-400 hover:text-white border border-[#1A2838]"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setIndexFilter("OT")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  indexFilter === "OT"
                    ? "bg-[#6EE7B7] text-[#0A192F] font-bold shadow-md shadow-emerald-500/10"
                    : "bg-[#111A24] text-slate-400 hover:text-white border border-[#1A2838]"
                }`}
              >
                OT
              </button>
              <button
                type="button"
                onClick={() => setIndexFilter("NT")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  indexFilter === "NT"
                    ? "bg-[#6EE7B7] text-[#0A192F] font-bold shadow-md shadow-emerald-500/10"
                    : "bg-[#111A24] text-slate-400 hover:text-white border border-[#1A2838]"
                }`}
              >
                NT
              </button>
              <button
                type="button"
                onClick={() => setIndexFilter(indexFilter === "SAVED" ? "ALL" : "SAVED")}
                className={`p-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  indexFilter === "SAVED"
                    ? "bg-[#6EE7B7] text-[#0A192F] shadow-md shadow-emerald-500/10"
                    : "bg-[#111A24] text-slate-400 hover:text-white border border-[#1A2838]"
                }`}
                title="Bookmarks"
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>

            {/* 8-Column Grid of Bible Books (Exact replica of Image 1) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-3">
              {filteredBooks.map((book) => (
                <button
                  key={book.slug}
                  onClick={() => {
                    setSelectedBookSlug(book.slug);
                    setViewMode("book");
                  }}
                  className="rounded-2xl p-3 sm:p-4 bg-[#111720] hover:bg-[#182333] border border-[#1C2A3A] hover:border-[#2C415A] text-center flex flex-col items-center justify-center gap-1 transition-all group cursor-pointer shadow-sm hover:shadow-md hover:scale-[1.02]"
                >
                  <span className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
                    {book.name}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {book.chaptersCount}ch
                  </span>
                </button>
              ))}
            </div>

            {filteredBooks.length === 0 && (
              <div className="py-16 text-center text-slate-400 text-xs">
                No biblical books match your search query.
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* SCREEN 2: BOOK OVERVIEW & CHAPTERS (Replica of Image 2)  */}
        {/* ======================================================== */}
        {viewMode === "book" && (
          <div className="space-y-5 animate-fade-in">
            {/* Top Header: ← BookName with Search Icon */}
            <div className="flex items-center justify-between pb-3 border-b border-[#1A232D]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setViewMode("index")}
                  className="p-1.5 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  title="Back to Bible Index"
                >
                  <ArrowLeft className="w-5 h-5 text-white" />
                </button>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {currentBook.name}
                </h1>
              </div>

              <button
                onClick={() => {
                  setViewMode("index");
                  setIsSearchOpen(true);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                title="Search Index"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Collapsible Introduction Bar: 📖 Genesis Introduction (Image 2) */}
            <div className="rounded-2xl bg-[#0D1C16] border border-[#17382B] overflow-hidden shadow-lg transition-all">
              <button
                type="button"
                onClick={() => setIsBookIntroOpen(!isBookIntroOpen)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/[0.02] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-[#4ADE80] font-semibold text-xs sm:text-sm">
                  <BookOpen className="w-4 h-4" />
                  <span>{currentBook.name} Introduction</span>
                </div>
                {isBookIntroOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#4ADE80]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#4ADE80]" />
                )}
              </button>

              {/* Expanded AI Organized Book Summary */}
              {isBookIntroOpen && (
                <div className="px-5 pb-5 pt-1 space-y-4 text-xs text-slate-300 border-t border-[#17382B]/60 bg-[#091510]/80">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80]">
                          Theological Core &amp; Big Idea
                        </span>
                        <p className="text-slate-200 mt-0.5 leading-relaxed">
                          {currentBook.purpose}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#17382B]/60">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80]">
                          Author &amp; Historical Date
                        </span>
                        <p className="text-slate-200 mt-0.5">
                          {currentBook.author} • {currentBook.dateWritten}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80]">
                          Historical Setting &amp; Context
                        </span>
                        <p className="text-slate-200 mt-0.5 leading-relaxed">
                          {currentBook.setting}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#17382B]/60">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80]">
                          Key Reading Rule
                        </span>
                        <p className="text-slate-200 mt-0.5 leading-relaxed">
                          {currentBook.readingTip}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Structural Outline of Book */}
                  {currentBook.outline && currentBook.outline.length > 0 && (
                    <div className="pt-3 border-t border-[#17382B]/60">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80] block mb-2">
                        Literary Structure &amp; Outline
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {currentBook.outline.map((sec) => (
                          <div
                            key={sec.section}
                            className="p-2.5 rounded-xl bg-[#08120E] border border-[#1B4031] text-[11px] flex items-center justify-between"
                          >
                            <span className="text-slate-200">{sec.section}</span>
                            <span className="font-mono text-[#4ADE80] font-bold ml-2 shrink-0">
                              Ch. {sec.chapters}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Chapter Grid: 1 to total chapters (10 columns, matching Image 2) */}
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2 sm:gap-2.5 pt-2">
              {Array.from({ length: currentBook.chaptersCount }, (_, i) => i + 1).map(
                (chNum) => (
                  <button
                    key={chNum}
                    onClick={() => {
                      setSelectedChapter(chNum);
                      setViewMode("reader");
                    }}
                    className="aspect-square rounded-2xl bg-[#111720] hover:bg-[#182333] border border-[#1C2A3A] hover:border-[#4ADE80]/50 text-white font-bold text-sm sm:text-base flex items-center justify-center transition-all cursor-pointer shadow-sm hover:scale-105"
                  >
                    {chNum}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SCREEN 3: BIBLE READING PAGE & TOOLS (Replica Image 3)   */}
        {/* ======================================================== */}
        {viewMode === "reader" && (
          <div className="space-y-4 animate-fade-in">
            {/* Split Screen Layout: Left is Bible, Right is Tools Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* ===================================================== */}
              {/* LEFT COLUMN: SCRIPTURE READER                         */}
              {/* ===================================================== */}
              <div
                className={`transition-all space-y-4 ${
                  isToolsPanelOpen ? "lg:col-span-7" : "lg:col-span-12"
                }`}
              >
                {/* Top Control Bar: ← Genesis 1 KJV + Tools (Image 3) */}
                <div className="rounded-3xl bg-[#0E1520] border border-[#1A2636] p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-xl">
                  {/* Left: Back Arrow + Book Title + Translation Pill */}
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setViewMode("book")}
                      className="p-1 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                      title="Back to Chapters"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                        {currentBook.name} {selectedChapter}
                      </h2>

                      {/* Translation Selector Pill */}
                      <button
                        onClick={() => setIsTranslationPickerOpen(!isTranslationPickerOpen)}
                        className="px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase tracking-wider bg-[#1A2838] hover:bg-[#22354A] text-slate-300 border border-[#2B4058] cursor-pointer transition-colors"
                        title="Change Bible Translation"
                      >
                        {translation}
                      </button>
                    </div>
                  </div>

                  {/* Right Tools Icons: Aa, 🔊, Panel Toggle */}
                  <div className="flex items-center gap-1 sm:gap-2">
                    {/* Font Adjuster Toggle */}
                    <div className="relative">
                      <button
                        onClick={() => setIsFontAdjusterOpen(!isFontAdjusterOpen)}
                        className={`p-2 rounded-xl transition-colors cursor-pointer ${
                          isFontAdjusterOpen
                            ? "bg-white/15 text-white"
                            : "text-slate-300 hover:text-white hover:bg-white/5"
                        }`}
                        title="Font Size & Layout"
                      >
                        <Type className="w-4 h-4" />
                      </button>

                      {/* Font Adjuster Popover */}
                      {isFontAdjusterOpen && (
                        <div className="absolute right-0 top-12 z-40 w-64 rounded-2xl bg-[#09121D] border border-[#1A2F4B] p-4 shadow-2xl space-y-3.5 text-xs text-white animate-fade-in">
                          <div className="flex items-center justify-between pb-2 border-b border-[#1A2F4B]">
                            <span className="font-bold">Text Preferences</span>
                            <button
                              onClick={() => setIsFontAdjusterOpen(false)}
                              className="text-slate-400 hover:text-white"
                            >
                              ✕
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-slate-400 text-[10px] uppercase font-bold">
                              Text Size
                            </span>
                            <div className="grid grid-cols-4 gap-1 bg-[#050B12] p-1 rounded-xl">
                              {(["sm", "base", "lg", "xl"] as const).map((sz) => (
                                <button
                                  key={sz}
                                  onClick={() => setFontSize(sz)}
                                  className={`py-1 rounded-lg text-xs font-bold ${
                                    fontSize === sz
                                      ? "bg-[#6EE7B7] text-[#0A192F]"
                                      : "text-slate-400 hover:text-white"
                                  }`}
                                >
                                  {sz.toUpperCase()}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-slate-400 text-[10px] uppercase font-bold">
                              Typeface
                            </span>
                            <div className="grid grid-cols-2 gap-1 bg-[#050B12] p-1 rounded-xl">
                              <button
                                onClick={() => setFontFamily("serif")}
                                className={`py-1 rounded-lg text-xs font-bold font-serif ${
                                  fontFamily === "serif"
                                    ? "bg-[#6EE7B7] text-[#0A192F]"
                                    : "text-slate-400 hover:text-white"
                                }`}
                              >
                                Serif
                              </button>
                              <button
                                onClick={() => setFontFamily("sans")}
                                className={`py-1 rounded-lg text-xs font-bold font-sans ${
                                  fontFamily === "sans"
                                    ? "bg-[#6EE7B7] text-[#0A192F]"
                                    : "text-slate-400 hover:text-white"
                                }`}
                              >
                                Sans
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Functional Read Aloud Button */}
                    <button
                      onClick={handleTogglePlayAudio}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        isPlayingAudio
                          ? "bg-emerald-500/20 text-[#4ADE80] border border-emerald-500/40"
                          : "text-slate-300 hover:text-white hover:bg-white/5"
                      }`}
                      title={isPlayingAudio ? "Pause Audio" : "Read Chapter Aloud"}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    {/* Toggle Right Tools Panel */}
                    <button
                      onClick={() => setIsToolsPanelOpen(!isToolsPanelOpen)}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        isToolsPanelOpen
                          ? "bg-[#182638] text-[#4ADE80]"
                          : "text-slate-300 hover:text-white hover:bg-white/5"
                      }`}
                      title={isToolsPanelOpen ? "Close Tools Panel" : "Open Tools Panel"}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Sub Bar: < 1 / 50 2 > (Image 3) */}
                <div className="rounded-2xl bg-[#091018] border border-[#15202D] px-4 py-2 flex items-center justify-between text-xs font-mono text-slate-400 shadow-sm">
                  <button
                    onClick={handlePrevChapter}
                    className="hover:text-white flex items-center gap-1 cursor-pointer"
                    title="Previous Chapter"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-300" />
                  </button>

                  <span className="font-sans font-semibold text-slate-300">
                    {selectedChapter} / {currentBook.chaptersCount}
                  </span>

                  <button
                    onClick={handleNextChapter}
                    className="hover:text-white flex items-center gap-1 cursor-pointer"
                    title="Next Chapter"
                  >
                    <span>{selectedChapter < currentBook.chaptersCount ? selectedChapter + 1 : ""}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </button>
                </div>

                {/* Functional Sequential Audio Player Strip */}
                {isPlayingAudio && (
                  <div className="rounded-2xl bg-[#081812] border border-[#1B4A34] p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-200 animate-fade-in shadow-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>
                        Speaking: <strong>{currentBook.name} {selectedChapter}:{currentlySpeakingVerse || 1}</strong> ({translation})
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={handlePrevSpeechVerse}
                        className="p-1.5 rounded-lg bg-black/40 hover:bg-black/60 text-white cursor-pointer"
                        title="Previous verse"
                      >
                        <SkipBack className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={handleTogglePlayAudio}
                        className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-white font-bold cursor-pointer"
                      >
                        {isPausedAudio ? "Resume" : "Pause"}
                      </button>
                      <button
                        onClick={handleNextSpeechVerse}
                        className="p-1.5 rounded-lg bg-black/40 hover:bg-black/60 text-white cursor-pointer"
                        title="Next verse"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={stopAudio}
                        className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 cursor-pointer ml-1"
                        title="Stop reading"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Scripture Text Reader View */}
                <div className="rounded-3xl bg-[#0A1119] border border-[#162230] p-6 sm:p-10 shadow-2xl min-h-[500px]">
                  {isLoadingVerses ? (
                    <div className="py-24 text-center space-y-3">
                      <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin mx-auto" />
                      <p className="text-xs text-slate-400">Loading Scripture text...</p>
                    </div>
                  ) : (
                    <div className={`space-y-4 text-slate-200 ${fontFamClass} ${fontSizeClass} ${lineHeightClass}`}>
                      {chapterVerses.map((v) => {
                        const isSpeakingThis = currentlySpeakingVerse === v.verse;
                        const isHighlighted = highlightedVerse === v.verse;
                        const isCopied = copiedVerse === v.verse;

                        return (
                          <div
                            key={v.verse}
                            onClick={() => {
                              setHighlightedVerse(isHighlighted ? null : v.verse);
                              setCommentaryVerseFilter(isHighlighted ? "ALL" : v.verse);
                            }}
                            className={`group relative p-2.5 rounded-xl transition-all cursor-pointer ${
                              isSpeakingThis
                                ? "bg-[#163326] border border-[#4ADE80] text-white shadow-lg ring-1 ring-[#4ADE80]/30"
                                : isHighlighted
                                ? "bg-[#142333] border border-[#4ADE80]/40 text-white shadow-md"
                                : "hover:bg-white/[0.02] border border-transparent"
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {/* Superscript Verse Number (Image 3) */}
                              <sup className="font-mono text-xs font-bold text-[#4ADE80] select-none pt-1">
                                {v.verse}
                              </sup>

                              {/* Verse text */}
                              <span className="flex-1 leading-relaxed">
                                {v.text}
                              </span>

                              {/* Action: Copy */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopyVerse(v.verse, v.text);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-black/40 text-slate-400 hover:text-white transition-opacity font-sans text-xs ml-1"
                                title="Copy verse"
                              >
                                {isCopied ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* ===================================================== */}
              {/* RIGHT COLUMN: CLOSABLE TOOLS PANEL                    */}
              {/* ONLY 4 TOOLS: Intro, IBS, Commentary, Context         */}
              {/* ===================================================== */}
              {isToolsPanelOpen && (
                <div className="lg:col-span-5 rounded-3xl bg-[#09111A] border border-[#152332] p-4 sm:p-5 shadow-2xl space-y-4 sticky top-4 animate-fade-in">
                  {/* Tools Header Bar & Close Button */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#152332]">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                      {/* ONLY 4 Tool Tabs: Intro, IBS, Commentary, Context (Struct, Map, Images removed!) */}
                      {[
                        { id: "intro", label: "Intro", icon: Info },
                        { id: "ibs", label: "IBS", icon: BookOpen },
                        { id: "commentary", label: "Commentary", icon: MessageSquare },
                        { id: "context", label: "Context", icon: Landmark },
                      ].map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeToolTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveToolTab(tab.id as typeof activeToolTab)}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                              isActive
                                ? "bg-[#182635] text-white border border-[#2B3E54] shadow-sm"
                                : "text-slate-400 hover:text-white hover:bg-white/5"
                            }`}
                          >
                            <Icon
                              className={`w-3.5 h-3.5 ${
                                isActive ? "text-[#4ADE80]" : "text-slate-400"
                              }`}
                            />
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setIsToolsPanelOpen(false)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors ml-1 cursor-pointer"
                      title="Close Panel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* ================================================= */}
                  {/* TAB 1: COMMENTARY (Functional with Verse Filter)  */}
                  {/* ================================================= */}
                  {activeToolTab === "commentary" && (
                    <div className="space-y-4 animate-fade-in">
                      {/* Sub Pills: Exposition, Notes, UBF, Tyndale Notes (Image 3) */}
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {[
                          { id: "exposition", label: "Exposition" },
                          { id: "notes", label: "Notes" },
                          { id: "ubf", label: "UBF" },
                          { id: "tyndale", label: "Tyndale Notes" },
                        ].map((sub) => {
                          const isSelected = commentarySubTab === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => setCommentarySubTab(sub.id as typeof commentarySubTab)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-[#6EE7B7] text-[#0A192F] font-bold shadow-md shadow-emerald-500/10"
                                  : "bg-[#101822] text-slate-400 hover:text-white border border-[#1A2838]"
                              }`}
                            >
                              {sub.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Active Sub-Commentary Content */}
                      {(() => {
                        const currentSub =
                          chapterTools.commentary.subViews.find(
                            (v) => v.id === commentarySubTab
                          ) || chapterTools.commentary.subViews[0];

                        return (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-sm font-bold text-white tracking-tight">
                                {currentSub.title}
                              </h3>
                              {commentaryVerseFilter !== "ALL" && (
                                <button
                                  onClick={() => setCommentaryVerseFilter("ALL")}
                                  className="text-[10px] text-emerald-400 hover:underline shrink-0"
                                >
                                  Verse {commentaryVerseFilter} (Clear)
                                </button>
                              )}
                            </div>

                            <div className="p-4 rounded-2xl bg-[#050C14] border border-[#142334] text-xs text-slate-300 leading-relaxed whitespace-pre-line max-h-[460px] overflow-y-auto pr-2">
                              {currentSub.content}
                            </div>

                            <span className="text-[10px] text-slate-500 block text-right font-mono">
                              Source: {currentSub.source}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* ================================================= */}
                  {/* TAB 2: INTRO (AI Expository Analysis)             */}
                  {/* ================================================= */}
                  {activeToolTab === "intro" && (
                    <div className="space-y-3.5 text-xs text-slate-300 animate-fade-in max-h-[500px] overflow-y-auto pr-1">
                      <div className="p-3.5 rounded-2xl bg-[#050C14] border border-[#142334] space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80]">
                          Chapter Core Message
                        </span>
                        <h4 className="text-sm font-bold text-white">
                          {chapterTools.intro.title}
                        </h4>
                        <p className="leading-relaxed">{chapterTools.intro.bigIdea}</p>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#050C14] border border-[#142334] space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80]">
                          Key Memory Verse
                        </span>
                        <p className="text-white font-serif italic">
                          &ldquo;{chapterTools.intro.keyVerse}&rdquo;
                        </p>
                      </div>

                      {/* Interactive AI Assistant Integration */}
                      <div className="p-3.5 rounded-2xl bg-[#06121D] border border-[#15304C] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-sky-300 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                            <span>AI Theological Exegesis</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleTriggerAiExegesis("explain")}
                            disabled={isAiLoading}
                            className="px-3 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            {isAiLoading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <span>Explain Chapter</span>
                            )}
                          </button>
                        </div>

                        {aiGeneratedText && (
                          <div className="p-3 rounded-xl bg-[#03080F] border border-[#142A42] text-[11px] text-slate-200 leading-relaxed whitespace-pre-line animate-fade-in">
                            {aiGeneratedText}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ================================================= */}
                  {/* TAB 3: IBS (Functional Observation & SPACEPETS)  */}
                  {/* ================================================= */}
                  {activeToolTab === "ibs" && (
                    <div className="space-y-4 text-xs text-slate-300 animate-fade-in max-h-[500px] overflow-y-auto pr-1">
                      {/* Dynamic Keywords pulled from active verses */}
                      <div className="p-3.5 rounded-2xl bg-[#050C14] border border-[#142334] space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80] block">
                          Frequent Words in {currentBook.name} {selectedChapter}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {dynamicKeywords.map((k) => (
                            <span
                              key={k.word}
                              className="px-2.5 py-1 rounded-lg bg-[#0B1522] border border-[#1E2E42] text-[11px] text-slate-200 flex items-center gap-1.5"
                            >
                              <span className="font-semibold text-white">{k.word}</span>
                              <span className="text-[10px] font-mono text-[#4ADE80]">
                                {k.occurrences}x
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Functional Personal Observation Notepad */}
                      <div className="p-3.5 rounded-2xl bg-[#050C14] border border-[#142334] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80] block">
                            Your Chapter Observations
                          </span>
                          {isNoteSaved && (
                            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                              <Check className="w-3 h-3" /> Saved
                            </span>
                          )}
                        </div>

                        <textarea
                          rows={3}
                          value={userObservationNote}
                          onChange={(e) => setUserObservationNote(e.target.value)}
                          placeholder="Record key observations, repeated words, and what you see in the text..."
                          className="w-full px-3 py-2 rounded-xl bg-[#0B1522] border border-[#1E2E42] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#4ADE80] leading-relaxed resize-none"
                        />

                        <button
                          type="button"
                          onClick={handleSaveObservationNote}
                          className="w-full py-2 rounded-xl bg-[#13281E] hover:bg-[#1A382A] text-emerald-300 border border-[#224E38] font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Save Observation Note</span>
                        </button>
                      </div>

                      {/* Functional SPACEPETS Checklist & Notes */}
                      <div className="p-3.5 rounded-2xl bg-[#050C14] border border-[#142334] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80] block">
                            SPACEPETS Application Framework
                          </span>
                          <button
                            type="button"
                            onClick={() => handleTriggerAiExegesis("spacepets")}
                            disabled={isAiLoading}
                            className="text-[10px] text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-sky-400" />
                            <span>AI Suggestions</span>
                          </button>
                        </div>

                        <div className="space-y-2">
                          {[
                            { letter: "S", title: "Sin to confess" },
                            { letter: "P", title: "Promise to claim" },
                            { letter: "A", title: "Attitude to adjust" },
                            { letter: "C", title: "Command to obey" },
                            { letter: "E", title: "Example to follow" },
                            { letter: "P", title: "Prayer to echo" },
                            { letter: "E", title: "Error to avoid" },
                            { letter: "T", title: "Truth to believe" },
                            { letter: "S", title: "Something to praise" },
                          ].map((item) => {
                            const current = spacepetsState[item.letter] || { applied: false, note: "" };
                            return (
                              <div
                                key={item.letter + item.title}
                                className={`p-2 rounded-xl border transition-all ${
                                  current.applied
                                    ? "bg-[#0E2016] border-[#25573C]"
                                    : "bg-[#0B1522] border-[#1E2E42]"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <label
                                    onClick={() => handleToggleSpacepets(item.letter)}
                                    className="flex items-center gap-2 cursor-pointer select-none"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={current.applied}
                                      onChange={() => {}}
                                      className="rounded text-emerald-500 focus:ring-0"
                                    />
                                    <span className="font-bold text-white text-[11px]">
                                      [{item.letter}] {item.title}
                                    </span>
                                  </label>
                                </div>

                                {current.applied && (
                                  <input
                                    type="text"
                                    placeholder={`Write your ${item.title.toLowerCase()}...`}
                                    value={current.note}
                                    onChange={(e) =>
                                      handleSpacepetsNoteChange(item.letter, e.target.value)
                                    }
                                    className="w-full mt-1.5 px-2.5 py-1 rounded-lg bg-[#060E16] border border-[#16293B] text-white text-[11px] placeholder:text-slate-500 focus:outline-none focus:border-[#4ADE80]"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ================================================= */}
                  {/* TAB 4: CONTEXT (Cultural Background & Q&A)        */}
                  {/* ================================================= */}
                  {activeToolTab === "context" && (
                    <div className="space-y-3.5 text-xs text-slate-300 animate-fade-in max-h-[500px] overflow-y-auto pr-1">
                      <div className="p-3.5 rounded-2xl bg-[#050C14] border border-[#142334] space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80]">
                          Historical Setting
                        </span>
                        <p className="text-white font-medium">
                          {chapterTools.context.historicalEra}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#050C14] border border-[#142334] space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4ADE80] block">
                          Ancient Customs &amp; Idioms
                        </span>
                        <ul className="space-y-1.5 list-disc list-inside">
                          {chapterTools.context.culturalCustoms.map((c, i) => (
                            <li key={i} className="leading-relaxed">
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Interactive AI Context Q&A */}
                      <div className="p-3.5 rounded-2xl bg-[#06121D] border border-[#15304C] space-y-2.5">
                        <span className="text-[11px] font-bold text-sky-300 flex items-center gap-1.5">
                          <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
                          <span>Ask Context Question</span>
                        </span>

                        <form onSubmit={handleAskContextQuestion} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. Why did God rest on the seventh day?"
                            value={contextQuestion}
                            onChange={(e) => setContextQuestion(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-xl bg-[#03080F] border border-[#16293B] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                          />
                          <button
                            type="submit"
                            disabled={isContextLoading || !contextQuestion.trim()}
                            className="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 text-xs font-bold transition-colors cursor-pointer"
                          >
                            {isContextLoading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </form>

                        {contextAnswer && (
                          <div className="p-3 rounded-xl bg-[#03080F] border border-[#142A42] text-[11px] text-slate-200 leading-relaxed whitespace-pre-line animate-fade-in">
                            {contextAnswer}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TRANSLATION SELECTION MODAL                              */}
        {/* ======================================================== */}
        {isTranslationPickerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md rounded-3xl glass-panel bg-[#0A141F]/98 border border-[#1A2E44] p-6 shadow-2xl text-white space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1A2E44]">
                <div>
                  <h3 className="text-lg font-bold">Select Bible Translation</h3>
                  <p className="text-xs text-slate-400">
                    Choose from standard translations
                  </p>
                </div>
                <button
                  onClick={() => setIsTranslationPickerOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {SUPPORTED_TRANSLATIONS.map((t) => {
                  const isSelected = translation === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTranslation(t.id);
                        setIsTranslationPickerOpen(false);
                      }}
                      className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "bg-[#16273A] border-[#4ADE80] shadow-md"
                          : "bg-[#060D15] border-[#162534] hover:border-slate-600"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold font-mono text-sm text-white">
                            {t.id}
                          </span>
                          <span className="text-xs text-slate-300 font-semibold">
                            {t.name}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {t.shortDesc}
                        </p>
                      </div>

                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-[#4ADE80] text-[#0A192F] flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsTranslationPickerOpen(false)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
