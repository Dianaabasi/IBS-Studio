"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { PHILIPPIANS_1_DATA, StrongsLexiconItem } from "@/lib/bible-data/philippians-1";
import { BOOKS_CATALOG, getBookBySlug } from "@/lib/bible-data/books-catalog";
import { getStudy, saveStudy } from "@/lib/storage/studies-repo";
import type { UserStudyNote } from "@/lib/storage/user-studies";
import { SPACEPETS_ITEMS } from "@/lib/demo-data/spacepets";
import {
  ArrowRightIcon,
  SparklesIcon,
  CheckCircleIcon,
  EyeIcon,
  SearchIcon,
  TagIcon,
  HelpCircleIcon,
  SaveIcon,
  CheckIcon,
  XIcon,
  CompassIcon,
  LayersIcon,
  WandIcon,
  LoaderIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PillTabs } from "@/components/ui/PillTabs";

interface StudyPageProps {
  params: Promise<{ bookSlug: string; chapterNum: string }>;
}

export default function StudyStudioPage({ params }: StudyPageProps) {
  const resolvedParams = use(params);
  const bookSlug = resolvedParams.bookSlug || "philippians";
  const chapterNum = parseInt(resolvedParams.chapterNum || "1", 10) || 1;
  const { user } = useAuth();

  const chapterData = PHILIPPIANS_1_DATA;
  const book = getBookBySlug(bookSlug) || BOOKS_CATALOG[0];

  // Studio Mode: Full Pre-written Analysis vs 5-Stage Guided Study Wizard
  const [studyMode, setStudyMode] = useState<"analysis" | "guided">("guided");
  const [analysisTab, setAnalysisTab] = useState<"observe" | "interpret" | "apply">("observe");
  const [wizardStage, setWizardStage] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Drawers / Modals
  const [activeStrongs, setActiveStrongs] = useState<StrongsLexiconItem | null>(null);
  const [isContextDrawerOpen, setIsContextDrawerOpen] = useState(false);

  // User form data for Guided Wizard
  const [obsCharacters, setObsCharacters] = useState("");
  const [obsThemes, setObsThemes] = useState("");
  const [obsFacts, setObsFacts] = useState("");
  const [obsParaphrase, setObsParaphrase] = useState("");
  const [intIntent, setIntIntent] = useState("");
  const [intWordStudy, setIntWordStudy] = useState("");
  const [intContext, setIntContext] = useState("");
  const [spacepetsAnswers, setSpacepetsAnswers] = useState<
    Record<string, { applied: boolean; note: string }>
  >({});

  // Save & AI Review states
  const [isLoadingStudy, setIsLoadingStudy] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [aiReview, setAiReview] = useState<string | null>(null);
  const [isAiReviewLoading, setIsAiReviewLoading] = useState(false);

  useEffect(() => {
    if (!activeStrongs && !isContextDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveStrongs(null);
        setIsContextDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeStrongs, isContextDrawerOpen]);

  // Load existing study from Firestore if available
  useEffect(() => {
    if (!user?.uid) {
      setIsLoadingStudy(false);
      return;
    }
    let isMounted = true;
    setIsLoadingStudy(true);

    getStudy(user.uid, bookSlug, chapterNum)
      .then((existing) => {
        if (!isMounted || !existing) return;
        if (existing.observations.characters) setObsCharacters(existing.observations.characters);
        if (existing.observations.repeatedThemes) setObsThemes(existing.observations.repeatedThemes);
        if (existing.observations.facts) setObsFacts(existing.observations.facts);
        if (existing.observations.paraphrase) setObsParaphrase(existing.observations.paraphrase);

        if (existing.interpretations.authorIntent) setIntIntent(existing.interpretations.authorIntent);
        if (existing.interpretations.wordStudyNotes) setIntWordStudy(existing.interpretations.wordStudyNotes);
        if (existing.interpretations.contextReflection) setIntContext(existing.interpretations.contextReflection);

        if (existing.spacepetsAnswers) setSpacepetsAnswers(existing.spacepetsAnswers);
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
  }, [user?.uid, bookSlug, chapterNum]);

  const handleSaveStudy = async () => {
    if (!user?.uid) return;
    setIsSaving(true);
    const studyToSave: Omit<UserStudyNote, "id" | "userId" | "createdAt" | "updatedAt"> = {
      bookSlug,
      bookName: book.name,
      chapterNumber: chapterNum,
      status: wizardStage === 5 ? "completed" : "in-progress",
      mode: studyMode,
      observations: {
        characters: obsCharacters,
        repeatedThemes: obsThemes,
        facts: obsFacts,
        paraphrase: obsParaphrase,
      },
      interpretations: {
        authorIntent: intIntent,
        wordStudyNotes: intWordStudy,
        contextReflection: intContext,
      },
      spacepetsAnswers,
      keyTakeaway: obsParaphrase || undefined,
    };

    try {
      await saveStudy(user.uid, studyToSave);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error("Failed to save study:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRequestAiReview = async () => {
    setIsAiReviewLoading(true);
    try {
      const summaryQuery = [
        obsCharacters && `Characters: ${obsCharacters}`,
        obsThemes && `Themes: ${obsThemes}`,
        obsFacts && `Facts: ${obsFacts}`,
        obsParaphrase && `Paraphrase: ${obsParaphrase}`,
        intIntent && `Author intent: ${intIntent}`,
        intWordStudy && `Word study: ${intWordStudy}`,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: summaryQuery ? "qa" : "explain",
          book: book.name,
          chapter: chapterNum,
          translation: chapterData.translation,
          query:
            summaryQuery ||
            `Give pastoral inductive feedback and key takeaways for ${book.name} ${chapterNum}.`,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { result?: string };
        if (data.result) setAiReview(data.result);
      }
    } catch (err) {
      console.error("AI review request failed:", err);
    } finally {
      setIsAiReviewLoading(false);
    }
  };

  const toggleSpacepetCheck = (letter: string) => {
    setSpacepetsAnswers((prev) => ({
      ...prev,
      [letter]: {
        applied: !prev[letter]?.applied,
        note: prev[letter]?.note || "",
      },
    }));
  };

  const updateSpacepetNote = (letter: string, note: string) => {
    setSpacepetsAnswers((prev) => ({
      ...prev,
      [letter]: {
        applied: prev[letter]?.applied ?? true,
        note,
      },
    }));
  };

  const appliedCount = Object.values(spacepetsAnswers).filter((v) => v?.applied).length;

  return (
    <AppLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Top Control Bar */}
        <div className="rounded-2xl surface-card bg-white/95 px-4 sm:px-6 py-3 sticky top-0 z-20 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Study Mode Switcher */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-semibold text-[#475569] hidden sm:inline">
                Study Mode:
              </span>
              <PillTabs
                items={[
                  {
                    id: "guided" as const,
                    label: "5-Stage Guided Wizard",
                    icon: <WandIcon className="w-3.5 h-3.5" />,
                  },
                  {
                    id: "analysis" as const,
                    label: "Full Pre-written Analysis",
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
            <div className="flex items-center gap-2">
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
                onClick={() => void handleSaveStudy()}
                disabled={isSaving}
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
              <div className="flex items-center justify-between min-w-[540px] gap-2">
                {([
                  { stage: 1, title: "1. Read", desc: "Scripture Text" },
                  { stage: 2, title: "2. Observe", desc: "Facts & Structure" },
                  { stage: 3, title: "3. Interpret", desc: "Meaning & Strong's" },
                  { stage: 4, title: "4. Apply", desc: "SPACEPETS Grid" },
                  { stage: 5, title: "5. Review", desc: "AI Encouragement" },
                ] as const).map((step) => {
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

            {/* Wizard Stage Content Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Side: Scripture Reader (7 cols) */}
              <div className="lg:col-span-7 rounded-3xl surface-elevated p-5 sm:p-7 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-black/8">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-[#0F2042] tracking-wide">
                      {chapterData.reference}
                    </h2>
                    <span className="text-xs font-medium text-[#855E1B]">
                      {chapterData.translation}
                    </span>
                  </div>

                  <span className="text-[11px] text-[#64748B] italic hidden sm:inline">
                    Tap underlined words for Strong&apos;s
                  </span>
                </div>

                <div className="space-y-4 scripture-text text-[#161B26] text-base sm:text-lg leading-relaxed select-text">
                  {chapterData.verses.map((verse) => (
                    <p key={verse.number} className="relative pl-7">
                      <sup className="absolute left-0 top-1.5 text-[#855E1B] font-sans font-bold text-xs select-none tabular-nums">
                        {verse.number}
                      </sup>
                      {verse.words.map((word) => {
                        if (word.strongs) {
                          return (
                            <button
                              key={word.id}
                              type="button"
                              onClick={() => setActiveStrongs(word.strongs!)}
                              className="inline-block border-b-2 border-[#C5A059] bg-[#FAF5E4]/80 hover:bg-[#F3E5AB]/70 text-[#0F2042] font-medium px-1 mx-0.5 rounded transition-colors cursor-pointer scripture-text"
                              title={`Strong's ${word.strongs.number} (${word.strongs.transliteration}): ${word.strongs.definition}`}
                            >
                              {word.text}{" "}
                            </button>
                          );
                        }
                        return <span key={word.id}>{word.text} </span>;
                      })}
                    </p>
                  ))}
                </div>
              </div>

              {/* Right Side: Wizard Interaction Worksheets (5 cols) */}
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
                {/* STAGE 1: READ */}
                {wizardStage === 1 && (
                  <div className="rounded-3xl surface-elevated p-6 space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                      <EyeIcon className="w-3.5 h-3.5" />
                      <span>Stage 1: Read &amp; First Impressions</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0F2042]">
                      Immerse Yourself in the Text
                    </h3>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      Read the entire passage at least twice without rushing. Tap on the underlined Greek words to reveal Strong&apos;s meanings.
                    </p>
                    <div>
                      <label
                        htmlFor="stage1-scratchpad"
                        className="block text-xs font-bold text-[#0F2042] mb-1.5"
                      >
                        Initial Scratchpad &amp; Immediate Questions
                      </label>
                      <textarea
                        id="stage1-scratchpad"
                        rows={6}
                        value={obsParaphrase}
                        onChange={(e) => setObsParaphrase(e.target.value)}
                        placeholder="What strikes you right away? What tone do you notice? What questions do you have?"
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

                {/* STAGE 2: OBSERVE */}
                {wizardStage === 2 && (
                  <div className="rounded-3xl surface-elevated p-6 space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold">
                      <SearchIcon className="w-3.5 h-3.5" />
                      <span>Stage 2: Observation &mdash; &ldquo;What does it say?&rdquo;</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0F2042]">
                      Record Objective Facts
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="obs-characters"
                          className="block text-xs font-bold text-[#0F2042] mb-1"
                        >
                          1. Who are the people involved?
                        </label>
                        <input
                          id="obs-characters"
                          type="text"
                          value={obsCharacters}
                          onChange={(e) => setObsCharacters(e.target.value)}
                          placeholder="e.g. Paul, Timothy, saints, overseers, deacons"
                          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="obs-themes"
                          className="block text-xs font-bold text-[#0F2042] mb-1"
                        >
                          2. Repeated words &amp; dominant themes
                        </label>
                        <input
                          id="obs-themes"
                          type="text"
                          value={obsThemes}
                          onChange={(e) => setObsThemes(e.target.value)}
                          placeholder="e.g. Joy, Prayer, Gospel, Partnership, Day of Christ"
                          className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="obs-facts"
                          className="block text-xs font-bold text-[#0F2042] mb-1"
                        >
                          3. Physical facts &amp; circumstances
                        </label>
                        <textarea
                          id="obs-facts"
                          rows={3}
                          value={obsFacts}
                          onChange={(e) => setObsFacts(e.target.value)}
                          placeholder="e.g. Paul is in imprisonment/chains, writing with affection..."
                          className="w-full p-3 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                        />
                      </div>
                    </div>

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

                {/* STAGE 3: INTERPRET */}
                {wizardStage === 3 && (
                  <div className="rounded-3xl surface-elevated p-6 space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold">
                      <HelpCircleIcon className="w-3.5 h-3.5" />
                      <span>Stage 3: Interpretation &mdash; &ldquo;What does it mean?&rdquo;</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0F2042]">
                      Authorial Intent &amp; Theology
                    </h3>

                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="int-intent"
                          className="block text-xs font-bold text-[#0F2042] mb-1"
                        >
                          1. What was the author communicating to the original readers?
                        </label>
                        <textarea
                          id="int-intent"
                          rows={3}
                          value={intIntent}
                          onChange={(e) => setIntIntent(e.target.value)}
                          placeholder="How does Paul reframe his Roman imprisonment? Why reassure them of perseverance?"
                          className="w-full p-3 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="int-words"
                          className="block text-xs font-bold text-[#0F2042] mb-1"
                        >
                          2. Original language findings (Strong&apos;s)
                        </label>
                        <textarea
                          id="int-words"
                          rows={3}
                          value={intWordStudy}
                          onChange={(e) => setIntWordStudy(e.target.value)}
                          placeholder="What does koinōnia (G2842) or epiteleo (G2005) teach us about God's covenant work?"
                          className="w-full p-3 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] resize-none"
                        />
                      </div>
                    </div>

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

                {/* STAGE 4: APPLY (SPACEPETS) */}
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
                      Select applicable categories and write your personal takeaway for this passage:
                    </p>

                    <div className="space-y-2.5 max-h-[420px] overflow-y-auto overscroll-contain pr-1">
                      {SPACEPETS_ITEMS.map((item) => {
                        const state = spacepetsAnswers[item.letter] || { applied: false, note: "" };
                        return (
                          <div
                            key={`${item.letter}-${item.index}`}
                            className={`p-3 rounded-xl border transition-colors ${
                              state.applied
                                ? "bg-[#FAF5E4] border-[#C5A059]/60"
                                : "bg-[#FAF7F2] border-black/8"
                            }`}
                          >
                            <button
                              type="button"
                              aria-pressed={state.applied}
                              onClick={() => toggleSpacepetCheck(item.letter)}
                              className="w-full flex items-center justify-between cursor-pointer text-left"
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-white border border-[#C5A059]/40 text-[#855E1B] font-bold text-xs flex items-center justify-center">
                                  {item.letter}
                                </span>
                                <span className="text-xs font-bold text-[#0F2042]">
                                  {item.word}
                                </span>
                              </div>
                              <span
                                aria-hidden="true"
                                className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                                  state.applied
                                    ? "bg-[#0F2042] border-[#0F2042] text-white"
                                    : "border-slate-300 bg-white"
                                }`}
                              >
                                {state.applied && <CheckIcon className="w-3.5 h-3.5" strokeWidth={2.5} />}
                              </span>
                            </button>

                            {state.applied && (
                              <textarea
                                rows={2}
                                aria-label={`${item.word} application note`}
                                value={state.note}
                                onChange={(e) => updateSpacepetNote(item.letter, e.target.value)}
                                placeholder={`How will you apply this ${item.word.toLowerCase()}?`}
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

                {/* STAGE 5: REVIEW & AI ENCOURAGEMENT */}
                {wizardStage === 5 && (
                  <div className="rounded-3xl surface-elevated p-6 space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                      <SparklesIcon className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Stage 5: Study Review &amp; Encouragement</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0F2042]">
                      Review Your Exegetical Harvest
                    </h3>

                    <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2.5 text-xs text-[#475569]">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0F2042]">Your Study Summary</span>
                        <span className="font-semibold text-[#855E1B] tabular-nums">
                          {appliedCount} SPACEPETS applied
                        </span>
                      </div>
                      {obsParaphrase ? (
                        <p className="italic text-[#161B26] leading-relaxed">
                          &ldquo;{obsParaphrase}&rdquo;
                        </p>
                      ) : (
                        <p className="text-[#64748B]">
                          No paraphrase recorded yet — you can save your progress anytime or request AI feedback below.
                        </p>
                      )}
                    </div>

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
                          <span>Generating AI Encouragement...</span>
                        </>
                      ) : (
                        <>
                          <SparklesIcon className="w-4 h-4 text-[#855E1B]" />
                          <span>Get AI Study Review</span>
                        </>
                      )}
                    </Button>

                    {aiReview && (
                      <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 text-xs text-[#161B26] leading-relaxed whitespace-pre-line max-h-56 overflow-y-auto overscroll-contain">
                        {aiReview}
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      <Button
                        variant="primary"
                        size="md"
                        fullWidth
                        onClick={() => void handleSaveStudy()}
                        disabled={isSaving}
                      >
                        <CheckCircleIcon className="w-4 h-4 text-[#F3E5AB]" />
                        <span>Complete &amp; Save Study to Notebook</span>
                      </Button>

                      <Button
                        href="/notebook"
                        variant="soft"
                        size="md"
                        fullWidth
                      >
                        View Saved Studies in Notebook &rarr;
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

        {/* OPTION B: FULL PRE-WRITTEN ANALYSIS MODE */}
        {studyMode === "analysis" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Scripture Reader (5 cols) */}
            <div className="lg:col-span-5 rounded-3xl surface-elevated p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-black/8">
                <h2 className="text-lg font-serif font-bold text-[#0F2042] tracking-wide">
                  {chapterData.reference}
                </h2>
                <span className="text-xs font-medium text-[#855E1B]">
                  {chapterData.translation}
                </span>
              </div>

              <div className="space-y-4 scripture-text text-[#161B26] text-sm sm:text-base leading-relaxed max-h-[70vh] overflow-y-auto overscroll-contain pr-2">
                {chapterData.verses.map((verse) => (
                  <p key={verse.number} className="relative pl-6">
                    <sup className="absolute left-0 top-1 text-[#855E1B] font-sans font-bold text-[11px] select-none tabular-nums">
                      {verse.number}
                    </sup>
                    {verse.words.map((word) => {
                      if (word.strongs) {
                        return (
                          <button
                            key={word.id}
                            type="button"
                            onClick={() => setActiveStrongs(word.strongs!)}
                            className="inline-block border-b-2 border-[#C5A059] bg-[#FAF5E4]/80 hover:bg-[#F3E5AB]/70 text-[#0F2042] font-medium px-1 rounded transition-colors cursor-pointer scripture-text"
                          >
                            {word.text}{" "}
                          </button>
                        );
                      }
                      return <span key={word.id}>{word.text} </span>;
                    })}
                  </p>
                ))}
              </div>
            </div>

            {/* Right Column: Pre-written Analysis Tabs (7 cols) */}
            <div className="lg:col-span-7 rounded-3xl surface-elevated p-6 sm:p-8 space-y-6">
              <PillTabs
                items={[
                  { id: "observe" as const, label: "1. Observation" },
                  { id: "interpret" as const, label: "2. Interpretation" },
                  { id: "apply" as const, label: "3. SPACEPETS" },
                ]}
                value={analysisTab}
                onChange={setAnalysisTab}
                ariaLabel="Pre-written analysis sections"
                layoutId="study-analysis-pill"
                fullWidth
                size="sm"
              />

              {/* OBSERVATION TAB CONTENT */}
              {analysisTab === "observe" && (
                <div role="tabpanel" className="space-y-6">
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8">
                    <span className="text-[11px] uppercase font-bold text-[#855E1B] block mb-1">
                      Executive Observation Summary
                    </span>
                    <p className="text-sm text-[#161B26] leading-relaxed">
                      {chapterData.fullAnalysis.observation.summary}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs uppercase font-bold text-[#475569] tracking-wider mb-2.5">
                      Key People &amp; Roles
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {chapterData.fullAnalysis.observation.characters.map((char, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-[#FAF7F2] border border-black/8">
                          <span className="text-xs font-bold text-[#0F2042] block">{char.name}</span>
                          <span className="text-[11px] font-medium text-[#855E1B] block">{char.role}</span>
                          <p className="text-[11px] text-[#475569] mt-1">{char.significance}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs uppercase font-bold text-[#475569] tracking-wider mb-2.5">
                      Repeated Themes
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {chapterData.fullAnalysis.observation.repeatedThemes.map((theme, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-[#FAF7F2] border border-black/8 text-center">
                          <span className="text-xs font-bold text-[#0F2042] block">{theme.word}</span>
                          <span className="text-[10px] text-[#64748B] block tabular-nums">{theme.count}x in chapter</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* INTERPRETATION TAB CONTENT */}
              {analysisTab === "interpret" && (
                <div role="tabpanel" className="space-y-6">
                  <div className="p-4 rounded-2xl bg-[#FAF5E4]/60 border border-[#C5A059]/35">
                    <span className="text-[11px] uppercase font-bold text-[#855E1B] block mb-1">
                      Theological Heart
                    </span>
                    <p className="text-sm text-[#0F2042] leading-relaxed font-medium">
                      {chapterData.fullAnalysis.interpretation.theologicalHeart}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs uppercase font-bold text-[#475569] tracking-wider">
                      Exegetical Insights
                    </h3>
                    {chapterData.fullAnalysis.interpretation.exegeticalInsights.map((insight, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-[#FAF7F2] border border-black/8 space-y-1">
                        <span className="text-xs font-bold text-[#0F2042] block">{insight.topic}</span>
                        <p className="text-xs text-[#475569] leading-relaxed">{insight.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SPACEPETS APPLICATION TAB CONTENT */}
              {analysisTab === "apply" && (
                <div role="tabpanel" className="space-y-4">
                  <p className="text-xs text-[#475569]">
                    {chapterData.fullAnalysis.application.summary}
                  </p>

                  <div className="space-y-3 max-h-[550px] overflow-y-auto overscroll-contain pr-1">
                    {chapterData.fullAnalysis.application.spacepetsPoints.map((point, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-[#FAF5E4] text-[#855E1B] font-bold text-xs flex items-center justify-center border border-[#C5A059]/40">
                            {point.letter}
                          </span>
                          <span className="text-xs font-bold text-[#0F2042]">{point.title}</span>
                        </div>
                        <p className="text-xs text-[#161B26] leading-relaxed pl-8">
                          {point.takeaway}
                        </p>
                        <div className="ml-8 p-2.5 rounded-lg bg-white border border-black/8 text-[11px] text-[#475569]">
                          <strong className="text-[#855E1B]">Practical Step:</strong> {point.actionStep}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Strong's Original Language Modal */}
        <AnimatePresence>
          {activeStrongs && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="strongs-modal-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
                exit={{ opacity: 0, transition: { duration: 0.15, ease: "easeOut" } }}
                onClick={() => setActiveStrongs(null)}
                className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } }}
                exit={{ opacity: 0, scale: 0.99, y: -12, transition: { duration: 0.15, ease: "easeOut" } }}
                className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-8 space-y-4 text-[#161B26]"
              >
                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label="Close lexicon modal"
                  onClick={() => setActiveStrongs(null)}
                  className="absolute top-5 right-5"
                >
                  <XIcon className="w-5 h-5" />
                </IconButton>

                <div className="flex items-center gap-3 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/40">
                    {activeStrongs.number}
                  </span>
                  <span className="text-xs text-[#475569] font-medium">
                    {activeStrongs.partOfSpeech} • Used {activeStrongs.usageCount}x in NT
                  </span>
                </div>

                <div>
                  <h3 id="strongs-modal-title" className="text-3xl font-black text-[#0F2042] font-serif">
                    {activeStrongs.lemma}
                  </h3>
                  <p className="text-xs text-[#855E1B] font-mono mt-0.5">
                    Transliteration: <span className="font-bold">{activeStrongs.transliteration}</span> ({activeStrongs.pronunciation})
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8">
                  <span className="text-[11px] uppercase font-bold text-[#855E1B] block mb-1">
                    Lexical Definition
                  </span>
                  <p className="text-sm text-[#161B26] leading-relaxed">
                    {activeStrongs.definition}
                  </p>
                </div>

                {activeStrongs.theologicalNote && (
                  <div className="p-3.5 rounded-xl bg-[#FAF5E4]/60 border border-[#C5A059]/35 text-xs text-[#475569] leading-relaxed">
                    <span className="font-bold text-[#0F2042] block mb-1">Inductive Theological Nuance:</span>
                    {activeStrongs.theologicalNote}
                  </div>
                )}

                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  onClick={() => setActiveStrongs(null)}
                >
                  Close Lexicon Note
                </Button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Historical Context Drawer */}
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
                animate={{ opacity: 1, transition: { duration: 0.25, ease: "easeOut" } }}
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
                    <h3 id="context-drawer-title" className="text-lg font-bold text-[#0F2042]">
                      Historical Context
                    </h3>
                  </div>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    aria-label="Close historical context"
                    onClick={() => setIsContextDrawerOpen(false)}
                  >
                    <XIcon className="w-5 h-5" />
                  </IconButton>
                </div>

                <div className="space-y-4">
                  {chapterData.contextNotes.map((note, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 inline-block">
                        {note.category}
                      </span>
                      <h4 className="text-sm font-bold text-[#0F2042]">{note.title}</h4>
                      <p className="text-xs text-[#475569] leading-relaxed">{note.content}</p>
                    </div>
                  ))}
                </div>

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
