"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/app/AuthGuard";
import { AppHeader } from "@/components/app/AppHeader";
import { useAuth } from "@/context/AuthContext";
import { PHILIPPIANS_1_DATA, StrongsLexiconItem, ScriptureVerse } from "@/lib/bible-data/philippians-1";
import { BOOKS_CATALOG, getBookBySlug } from "@/lib/bible-data/books-catalog";
import { getStudyForChapter, saveUserStudy, UserStudyNote } from "@/lib/storage/user-studies";
import { SPACEPETS_ITEMS } from "@/lib/demo-data/spacepets";
import {
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Bookmark,
  Eye,
  Search,
  Tag,
  HelpCircle,
  FileText,
  Save,
  Check,
  ChevronRight,
  Info,
  X,
  Compass,
  History,
  Layers,
  Wand2,
} from "lucide-react";

interface StudyPageProps {
  params: Promise<{ bookSlug: string; chapterNum: string }>;
}

export default function StudyStudioPage({ params }: StudyPageProps) {
  const resolvedParams = use(params);
  const bookSlug = resolvedParams.bookSlug || "philippians";
  const chapterNum = parseInt(resolvedParams.chapterNum || "1", 10);
  const { user } = useAuth();

  const chapterData = PHILIPPIANS_1_DATA;
  const book = getBookBySlug(bookSlug) || BOOKS_CATALOG[0];

  // Studio Mode: Full Pre-written Analysis vs 5-Stage Guided Study Wizard
  const [studyMode, setStudyMode] = useState<"analysis" | "guided">("guided");

  // Analysis Mode active tab
  const [analysisTab, setAnalysisTab] = useState<"observe" | "interpret" | "apply">("observe");

  // Guided Wizard Active Stage (1: Read, 2: Observe, 3: Interpret, 4: Apply, 5: Review)
  const [wizardStage, setWizardStage] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Active Strong's item for drawer/popover
  const [activeStrongs, setActiveStrongs] = useState<StrongsLexiconItem | null>(null);

  // Context drawer toggle
  const [isContextDrawerOpen, setIsContextDrawerOpen] = useState(false);

  // User form data for Guided Wizard
  const [obsCharacters, setObsCharacters] = useState("");
  const [obsThemes, setObsThemes] = useState("");
  const [obsFacts, setObsFacts] = useState("");
  const [obsParaphrase, setObsParaphrase] = useState("");

  const [intIntent, setIntIntent] = useState("");
  const [intWordStudy, setIntWordStudy] = useState("");
  const [intContext, setIntContext] = useState("");

  const [spacepetsAnswers, setSpacepetsAnswers] = useState<Record<string, { applied: boolean; note: string }>>({
    P: { applied: true, note: "Claim Philippians 1:6 when facing self-doubt. God finishes what He starts." },
    A: { applied: true, note: "Trade anxiety for gratitude in difficult circumstances." },
    T: { applied: true, note: "Sanctification rests on divine covenant faithfulness." },
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load existing study if available
  useEffect(() => {
    const existing = getStudyForChapter(bookSlug, chapterNum);
    if (existing) {
      if (existing.observations.characters) setObsCharacters(existing.observations.characters);
      if (existing.observations.repeatedThemes) setObsThemes(existing.observations.repeatedThemes);
      if (existing.observations.facts) setObsFacts(existing.observations.facts);
      if (existing.observations.paraphrase) setObsParaphrase(existing.observations.paraphrase);

      if (existing.interpretations.authorIntent) setIntIntent(existing.interpretations.authorIntent);
      if (existing.interpretations.wordStudyNotes) setIntWordStudy(existing.interpretations.wordStudyNotes);
      if (existing.interpretations.contextReflection) setIntContext(existing.interpretations.contextReflection);

      if (existing.spacepetsAnswers) setSpacepetsAnswers(existing.spacepetsAnswers);
    }
  }, [bookSlug, chapterNum]);

  const handleSaveStudy = () => {
    const studyToSave: UserStudyNote = {
      id: `study-${bookSlug}-${chapterNum}`,
      userId: user?.uid || "demo-user",
      bookSlug,
      bookName: book.name,
      chapterNumber: chapterNum,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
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
      keyTakeaway: obsParaphrase || "God guarantees the completion of His redemptive work.",
    };

    saveUserStudy(studyToSave);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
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

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#050B14] text-slate-100 flex flex-col">
        <AppHeader currentBookName={book.name} currentChapter={chapterNum} />

        {/* Top Control Bar: Mode Toggle, Quick Tools, Save */}
        <div className="bg-[#0A192F]/80 border-b border-[#1A2F5A] px-4 sm:px-6 lg:px-8 py-3 sticky top-16 z-30 backdrop-blur-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            {/* Left: Study Mode Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 hidden sm:inline">
                Study Mode:
              </span>
              <div className="flex items-center p-0.5 rounded-xl bg-[#050B14] border border-[#1A2F5A] text-xs">
                <button
                  onClick={() => setStudyMode("guided")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                    studyMode === "guided"
                      ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>5-Stage Guided Wizard</span>
                </button>

                <button
                  onClick={() => setStudyMode("analysis")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                    studyMode === "analysis"
                      ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Full Pre-written Analysis</span>
                </button>
              </div>
            </div>

            {/* Right: Context Drawer Trigger & Save Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsContextDrawerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-slate-200 border border-[#1A2F5A] text-xs font-semibold transition-all cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Historical Context</span>
              </button>

              <button
                onClick={handleSaveStudy}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#C5A059]/15 hover:bg-[#C5A059]/25 text-[#F3E5AB] border border-[#C5A059]/40 text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                {saveSuccess ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Saved to Notebook!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Save Study</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* ========================================================== */}
          {/* OPTION A: 5-STAGE GUIDED STUDY WIZARD                      */}
          {/* ========================================================== */}
          {studyMode === "guided" && (
            <div className="space-y-6">
              {/* Wizard Steps Stepper Bar */}
              <div className="p-3 sm:p-4 rounded-2xl glass-panel bg-[#0A192F]/80 border border-[#1A2F5A] overflow-x-auto">
                <div className="flex items-center justify-between min-w-[540px] gap-2">
                  {[
                    { stage: 1, title: "1. Read", desc: "Scripture Text" },
                    { stage: 2, title: "2. Observe", desc: "Facts & Structure" },
                    { stage: 3, title: "3. Interpret", desc: "Meaning & Strong's" },
                    { stage: 4, title: "4. Apply", desc: "SPACEPETS Grid" },
                    { stage: 5, title: "5. Review", desc: "AI Encouragement" },
                  ].map((step) => {
                    const isActive = wizardStage === step.stage;
                    const isDone = wizardStage > step.stage;
                    return (
                      <button
                        key={step.stage}
                        onClick={() => setWizardStage(step.stage as any)}
                        className={`flex-1 p-2 rounded-xl text-left transition-all cursor-pointer border ${
                          isActive
                            ? "bg-gradient-to-r from-[#0F2042] to-[#1A2F5A] border-[#C5A059] shadow-md shadow-[#C5A059]/10"
                            : isDone
                            ? "bg-[#050B14]/40 border-emerald-500/30 text-emerald-400"
                            : "bg-[#050B14]/20 border-transparent text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {isDone ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                          ) : (
                            <span
                              className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                                isActive ? "bg-[#C5A059] text-[#0A192F]" : "bg-white/10 text-slate-400"
                              }`}
                            >
                              {step.stage}
                            </span>
                          )}
                          <span className={`text-xs font-bold ${isActive ? "text-[#F3E5AB]" : ""}`}>
                            {step.title}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 block pl-5 mt-0.5 truncate">
                          {step.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wizard Stage Content Panels */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Side: Always-visible scripture reader (7 cols) */}
                <div className="lg:col-span-7 rounded-3xl glass-panel bg-[#0A192F]/85 border border-[#C5A059]/30 p-5 sm:p-7 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#1A2F5A]">
                    <div>
                      <h2 className="text-xl font-bold text-white tracking-wide">
                        {chapterData.reference}
                      </h2>
                      <span className="text-xs text-[#C5A059]">
                        {chapterData.translation}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 italic hidden sm:inline">
                        Tap highlighted words for Strong&apos;s
                      </span>
                    </div>
                  </div>

                  {/* Verses List */}
                  <div className="space-y-4 font-serif text-slate-200 text-base sm:text-lg leading-relaxed select-text">
                    {chapterData.verses.map((verse) => (
                      <p key={verse.number} className="relative pl-7">
                        <sup className="absolute left-0 top-1 text-[#C5A059] font-sans font-black text-xs select-none">
                          {verse.number}
                        </sup>
                        {verse.words.map((word) => {
                          if (word.strongs) {
                            return (
                              <button
                                key={word.id}
                                onClick={() => setActiveStrongs(word.strongs!)}
                                className="inline-block border-b-2 border-[#C5A059]/60 text-[#F3E5AB] hover:bg-[#C5A059]/20 hover:text-white px-0.5 mx-0.5 rounded transition-colors cursor-pointer font-serif"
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
                  {/* STAGE 1: READ */}
                  {wizardStage === 1 && (
                    <div className="rounded-3xl glass-panel bg-[#0A192F]/90 border border-[#1A2F5A] p-6 space-y-4 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Stage 1: Read &amp; First Impressions</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        Immerse Yourself in the Text
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Read the entire passage at least twice without rushing. Tap on the underlined Greek words to reveal Strong&apos;s meanings.
                      </p>
                      <div>
                        <label className="block text-xs font-bold text-[#E5C378] mb-1.5">
                          Initial Scratchpad &amp; Immediate Questions:
                        </label>
                        <textarea
                          rows={6}
                          value={obsParaphrase}
                          onChange={(e) => setObsParaphrase(e.target.value)}
                          placeholder="What strikes you right away? What tone do you feel in Paul's words? What questions do you have?"
                          className="w-full p-3 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] focus:border-[#C5A059] focus:outline-none text-xs text-white placeholder:text-slate-500 resize-none"
                        />
                      </div>
                      <button
                        onClick={() => setWizardStage(2)}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold text-xs flex items-center justify-center gap-1.5 shadow-md hover:brightness-110"
                      >
                        <span>Next: Stage 2 (Observe)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* STAGE 2: OBSERVE */}
                  {wizardStage === 2 && (
                    <div className="rounded-3xl glass-panel bg-[#0A192F]/90 border border-[#1A2F5A] p-6 space-y-4 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 text-xs font-semibold">
                        <Search className="w-3.5 h-3.5" />
                        <span>Stage 2: Observation &mdash; &ldquo;What does it say?&rdquo;</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        Record Objective Facts
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-white mb-1">
                            1. Who are the people involved?
                          </label>
                          <input
                            type="text"
                            value={obsCharacters}
                            onChange={(e) => setObsCharacters(e.target.value)}
                            placeholder="e.g. Paul, Timothy, saints, overseers, deacons"
                            className="w-full px-3 py-2 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] text-xs text-white focus:outline-none focus:border-[#C5A059]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white mb-1">
                            2. Repeated words &amp; dominant themes:
                          </label>
                          <input
                            type="text"
                            value={obsThemes}
                            onChange={(e) => setObsThemes(e.target.value)}
                            placeholder="e.g. Joy, Prayer, Gospel, Partnership, Day of Christ"
                            className="w-full px-3 py-2 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] text-xs text-white focus:outline-none focus:border-[#C5A059]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white mb-1">
                            3. Physical facts &amp; circumstances:
                          </label>
                          <textarea
                            rows={3}
                            value={obsFacts}
                            onChange={(e) => setObsFacts(e.target.value)}
                            placeholder="e.g. Paul is in imprisonment/chains, writing with affection..."
                            className="w-full p-3 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] text-xs text-white focus:outline-none focus:border-[#C5A059] resize-none"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => setWizardStage(1)}
                          className="flex-1 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-semibold hover:bg-white/10"
                        >
                          &larr; Back
                        </button>
                        <button
                          onClick={() => setWizardStage(3)}
                          className="flex-2 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] text-xs font-bold hover:brightness-110 flex items-center justify-center gap-1"
                        >
                          <span>Next: Stage 3 (Interpret)</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STAGE 3: INTERPRET */}
                  {wizardStage === 3 && (
                    <div className="rounded-3xl glass-panel bg-[#0A192F]/90 border border-[#1A2F5A] p-6 space-y-4 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-xs font-semibold">
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Stage 3: Interpretation &mdash; &ldquo;What does it mean?&rdquo;</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        Authorial Intent &amp; Theology
                      </h3>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-white mb-1">
                            1. What was Paul communicating to the original Philippian readers?
                          </label>
                          <textarea
                            rows={3}
                            value={intIntent}
                            onChange={(e) => setIntIntent(e.target.value)}
                            placeholder="How does Paul reframe his Roman imprisonment? Why reassure them of perseverance?"
                            className="w-full p-3 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] text-xs text-white focus:outline-none focus:border-[#C5A059] resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-white mb-1">
                            2. Original language findings (Strong&apos;s):
                          </label>
                          <textarea
                            rows={3}
                            value={intWordStudy}
                            onChange={(e) => setIntWordStudy(e.target.value)}
                            placeholder="What does koinōnia (G2842) or epiteleo (G2005) teach us about God's covenant work?"
                            className="w-full p-3 rounded-xl bg-[#050B14]/80 border border-[#1A2F5A] text-xs text-white focus:outline-none focus:border-[#C5A059] resize-none"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => setWizardStage(2)}
                          className="flex-1 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-semibold hover:bg-white/10"
                        >
                          &larr; Back
                        </button>
                        <button
                          onClick={() => setWizardStage(4)}
                          className="flex-2 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] text-xs font-bold hover:brightness-110 flex items-center justify-center gap-1"
                        >
                          <span>Next: Stage 4 (SPACEPETS)</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STAGE 4: APPLY (SPACEPETS) */}
                  {wizardStage === 4 && (
                    <div className="rounded-3xl glass-panel bg-[#0A192F]/90 border border-[#C5A059]/40 p-6 space-y-4 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                        <Tag className="w-3.5 h-3.5" />
                        <span>Stage 4: Application &mdash; SPACEPETS Checklist</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        Personal Transformation Lenses
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Select applicable categories and write your personal takeaway for this passage:
                      </p>

                      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                        {SPACEPETS_ITEMS.map((item) => {
                          const state = spacepetsAnswers[item.letter] || { applied: false, note: "" };
                          return (
                            <div
                              key={`${item.letter}-${item.index}`}
                              className={`p-3 rounded-xl border transition-all ${
                                state.applied
                                  ? "bg-[#0F2042] border-[#C5A059]/50 shadow-md"
                                  : "bg-[#050B14]/40 border-[#1A2F5A] opacity-70"
                              }`}
                            >
                              <div
                                onClick={() => toggleSpacepetCheck(item.letter)}
                                className="flex items-center justify-between cursor-pointer mb-2"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-6 h-6 rounded-lg bg-[#C5A059]/20 text-[#F3E5AB] font-bold text-xs flex items-center justify-center border border-[#C5A059]/40">
                                    {item.letter}
                                  </span>
                                  <span className="text-xs font-bold text-white">{item.word}</span>
                                </div>
                                <div
                                  className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                                    state.applied
                                      ? "bg-[#C5A059] border-[#C5A059] text-[#0A192F]"
                                      : "border-slate-600 bg-black/40"
                                  }`}
                                >
                                  {state.applied && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </div>
                              </div>

                              {state.applied && (
                                <textarea
                                  rows={2}
                                  value={state.note}
                                  onChange={(e) => updateSpacepetNote(item.letter, e.target.value)}
                                  placeholder={`How will you apply this ${item.word.toLowerCase()}?`}
                                  className="w-full p-2.5 rounded-lg bg-[#050B14]/90 border border-[#1A2F5A] text-xs text-white focus:outline-none focus:border-[#C5A059] resize-none"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => setWizardStage(3)}
                          className="flex-1 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-semibold hover:bg-white/10"
                        >
                          &larr; Back
                        </button>
                        <button
                          onClick={() => setWizardStage(5)}
                          className="flex-2 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] text-xs font-bold hover:brightness-110 flex items-center justify-center gap-1"
                        >
                          <span>Next: Stage 5 (Review)</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STAGE 5: REVIEW & FEEDBACK */}
                  {wizardStage === 5 && (
                    <div className="rounded-3xl glass-panel bg-[#0A192F]/90 border border-emerald-500/40 p-6 space-y-4 shadow-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Stage 5: Study Evaluation &amp; Encouragement</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        Review Your Exegetical Harvest
                      </h3>

                      <div className="p-4 rounded-2xl bg-[#050B14]/80 border border-emerald-500/30 space-y-2 text-xs">
                        <span className="font-bold text-[#F3E5AB] block">
                          Exegetical Self-Check Summary:
                        </span>
                        <p className="text-slate-300 leading-relaxed">
                          You successfully observed Paul&apos;s joyful posture in chains and his emphasis on <span className="text-[#E5C378]">koinōnia</span> (gospel partnership).
                        </p>
                        <div className="pt-2 border-t border-[#1A2F5A] text-slate-300 space-y-1">
                          <p className="text-emerald-300 font-semibold">What You Captured Well:</p>
                          <p>&bull; Clear identification of the theological anchor in Phil 1:6 (God guarantees completion).</p>
                          <p>&bull; Authentic personal application of the SPACEPETS promise &amp; attitude lenses.</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <button
                          onClick={handleSaveStudy}
                          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg hover:brightness-110"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#0A192F]" />
                          <span>Complete &amp; Save Study to Notebook</span>
                        </button>

                        <Link
                          href="/notebook"
                          className="w-full text-center py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 block transition-colors"
                        >
                          View Saved Studies in Notebook &rarr;
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* OPTION B: FULL PRE-WRITTEN ANALYSIS MODE                   */}
          {/* ========================================================== */}
          {studyMode === "analysis" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Scripture Reader (5 cols) */}
              <div className="lg:col-span-5 rounded-3xl glass-panel bg-[#0A192F]/85 border border-[#1A2F5A] p-5 sm:p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#1A2F5A]">
                  <h2 className="text-lg font-bold text-white tracking-wide">
                    {chapterData.reference}
                  </h2>
                  <span className="text-xs text-[#C5A059]">
                    {chapterData.translation}
                  </span>
                </div>

                <div className="space-y-4 font-serif text-slate-200 text-sm sm:text-base leading-relaxed max-h-[70vh] overflow-y-auto pr-2">
                  {chapterData.verses.map((verse) => (
                    <p key={verse.number} className="relative pl-6">
                      <sup className="absolute left-0 top-1 text-[#C5A059] font-sans font-black text-[11px] select-none">
                        {verse.number}
                      </sup>
                      {verse.words.map((word) => {
                        if (word.strongs) {
                          return (
                            <button
                              key={word.id}
                              onClick={() => setActiveStrongs(word.strongs!)}
                              className="inline-block border-b-2 border-[#C5A059]/60 text-[#F3E5AB] hover:bg-[#C5A059]/20 hover:text-white px-0.5 rounded transition-colors cursor-pointer font-serif"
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
              <div className="lg:col-span-7 rounded-3xl glass-panel bg-[#0A192F]/90 border border-[#C5A059]/30 p-6 sm:p-8 shadow-2xl space-y-6">
                {/* 3 Tabs */}
                <div className="grid grid-cols-3 p-1 rounded-xl bg-[#050B14] border border-[#1A2F5A] text-xs font-semibold">
                  <button
                    onClick={() => setAnalysisTab("observe")}
                    className={`py-2 rounded-lg transition-all cursor-pointer ${
                      analysisTab === "observe"
                        ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    1. Observation
                  </button>

                  <button
                    onClick={() => setAnalysisTab("interpret")}
                    className={`py-2 rounded-lg transition-all cursor-pointer ${
                      analysisTab === "interpret"
                        ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    2. Interpretation
                  </button>

                  <button
                    onClick={() => setAnalysisTab("apply")}
                    className={`py-2 rounded-lg transition-all cursor-pointer ${
                      analysisTab === "apply"
                        ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    3. SPACEPETS
                  </button>
                </div>

                {/* OBSERVATION TAB CONTENT */}
                {analysisTab === "observe" && (
                  <div className="space-y-6">
                    <div className="p-4 rounded-2xl bg-[#050B14]/70 border border-[#1A2F5A]">
                      <span className="text-xs uppercase font-bold text-[#C5A059] block mb-1">
                        Executive Observation Summary:
                      </span>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {chapterData.fullAnalysis.observation.summary}
                      </p>
                    </div>

                    {/* Characters */}
                    <div>
                      <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2">
                        Key People &amp; Roles:
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {chapterData.fullAnalysis.observation.characters.map((char, idx) => (
                          <div key={idx} className="p-3 rounded-xl bg-[#050B14]/60 border border-[#1A2F5A]">
                            <span className="text-xs font-bold text-white block">{char.name}</span>
                            <span className="text-[11px] text-[#E5C378] block">{char.role}</span>
                            <p className="text-[11px] text-slate-400 mt-1">{char.significance}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Repeated Themes */}
                    <div>
                      <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2">
                        Repeated Themes:
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {chapterData.fullAnalysis.observation.repeatedThemes.map((theme, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-[#050B14]/60 border border-[#1A2F5A] text-center">
                            <span className="text-xs font-bold text-[#F3E5AB] block">{theme.word}</span>
                            <span className="text-[10px] text-slate-400 block">{theme.count}x in chapter</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* INTERPRETATION TAB CONTENT */}
                {analysisTab === "interpret" && (
                  <div className="space-y-6">
                    <div className="p-4 rounded-2xl bg-[#050B14]/70 border border-[#C5A059]/30">
                      <span className="text-xs uppercase font-bold text-[#C5A059] block mb-1">
                        Theological Heart:
                      </span>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {chapterData.fullAnalysis.interpretation.theologicalHeart}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                        Exegetical Insights:
                      </h4>
                      {chapterData.fullAnalysis.interpretation.exegeticalInsights.map((insight, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-[#050B14]/60 border border-[#1A2F5A] space-y-1">
                          <span className="text-xs font-bold text-[#F3E5AB] block">{insight.topic}</span>
                          <p className="text-xs text-slate-300 leading-relaxed">{insight.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SPACEPETS APPLICATION TAB CONTENT */}
                {analysisTab === "apply" && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-300">
                      {chapterData.fullAnalysis.application.summary}
                    </p>

                    <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
                      {chapterData.fullAnalysis.application.spacepetsPoints.map((point, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-[#050B14]/70 border border-[#1A2F5A] space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-[#C5A059]/20 text-[#F3E5AB] font-bold text-xs flex items-center justify-center border border-[#C5A059]/30">
                              {point.letter}
                            </span>
                            <span className="text-xs font-bold text-white">{point.title}</span>
                          </div>
                          <p className="text-xs text-slate-200 leading-relaxed pl-8">
                            {point.takeaway}
                          </p>
                          <div className="ml-8 p-2 rounded-lg bg-[#0F2042]/60 border border-[#1A2F5A] text-[11px] text-[#E5C378]">
                            <strong>Practical Step:</strong> {point.actionStep}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* Strong's Original Language Drawer / Modal */}
        {activeStrongs && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="relative w-full max-w-lg rounded-3xl glass-panel bg-[#0A192F]/95 border border-[#C5A059]/40 p-6 sm:p-8 shadow-2xl space-y-4 text-white">
              <button
                onClick={() => setActiveStrongs(null)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[#C5A059]/20 text-[#F3E5AB] border border-[#C5A059]/40">
                  {activeStrongs.number}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {activeStrongs.partOfSpeech} • Used {activeStrongs.usageCount}x in NT
                </span>
              </div>

              <div>
                <h3 className="text-3xl font-black text-white font-serif">
                  {activeStrongs.lemma}
                </h3>
                <p className="text-xs text-[#E5C378] font-mono mt-0.5">
                  Transliteration: <span className="font-bold">{activeStrongs.transliteration}</span> ({activeStrongs.pronunciation})
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#050B14]/80 border border-[#1A2F5A]">
                <span className="text-xs uppercase font-bold text-[#C5A059] block mb-1">
                  Lexical Definition:
                </span>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {activeStrongs.definition}
                </p>
              </div>

              {activeStrongs.theologicalNote && (
                <div className="p-3.5 rounded-xl bg-[#0F2042]/80 border border-[#C5A059]/20 text-xs text-slate-300 leading-relaxed">
                  <span className="font-bold text-[#F3E5AB] block mb-1">Inductive Theological Nuance:</span>
                  {activeStrongs.theologicalNote}
                </div>
              )}

              <button
                onClick={() => setActiveStrongs(null)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold text-xs uppercase"
              >
                Close Lexicon Note
              </button>
            </div>
          </div>
        )}

        {/* Historical Context Drawer */}
        {isContextDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
            <div className="w-full max-w-md bg-[#0A192F] border-l border-[#C5A059]/30 h-full p-6 sm:p-8 overflow-y-auto space-y-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-[#1A2F5A]">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#C5A059]" />
                  <h3 className="text-lg font-bold text-white">Historical Context</h3>
                </div>
                <button
                  onClick={() => setIsContextDrawerOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {chapterData.contextNotes.map((note, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-[#050B14]/80 border border-[#1A2F5A] space-y-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30 inline-block">
                      {note.category}
                    </span>
                    <h4 className="text-sm font-bold text-white">{note.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{note.content}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setIsContextDrawerOpen(false)}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
              >
                Back to Scripture
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
