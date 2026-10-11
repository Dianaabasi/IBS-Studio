"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SAMPLE_PASSAGE, InteractiveWord } from "@/lib/demo-data/sample-study";
import {
  Search,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Info,
  Layers,
  HeartHandshake,
  Compass,
  Eye,
  Check,
  Tag,
  ArrowRight,
} from "lucide-react";

export function InteractiveStudyDemo() {
  const [activeTab, setActiveTab] = useState<"observe" | "interpret" | "apply">("observe");
  const [selectedWord, setSelectedWord] = useState<InteractiveWord | null>(
    // Default to 'partnership' (koinōnia)
    SAMPLE_PASSAGE.verses[2].words.find((w) => w.strongs?.number === "G2842") || null
  );
  const [highlightKeywords, setHighlightKeywords] = useState(true);
  const [checkedSpacepets, setCheckedSpacepets] = useState<Record<string, boolean>>({
    P: true,
    T: true,
  });

  const toggleSpacepetCheck = (letter: string) => {
    setCheckedSpacepets((prev) => ({
      ...prev,
      [letter]: !prev[letter],
    }));
  };

  return (
    <section id="demo" className="py-20 sm:py-28 relative overflow-hidden bg-[#0A192F]/60">
      {/* Decorative background grid and gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(#1A2F5A_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-[#152E5C]/50 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-xs font-semibold text-[#E5C378]">
            <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Live Interactive Demo</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Experience the <span className="gold-text-gradient">Study Sandbox</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            Switch between the three inductive stages below on{" "}
            <span className="text-[#F3E5AB] font-semibold">Philippians 1:3–6</span>. Tap highlighted Greek words to reveal Strong&apos;s lexicon insights.
          </p>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center justify-center pt-4 w-full">
            <div className="inline-flex max-w-full overflow-x-auto p-1 sm:p-1.5 rounded-2xl glass-panel bg-[#0F2042]/90 border border-[#C5A059]/30 shadow-xl">
              <button
                onClick={() => setActiveTab("observe")}
                className={`relative px-3 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 ${
                  activeTab === "observe" ? "text-[#0A192F]" : "text-slate-300 hover:text-white"
                }`}
              >
                {activeTab === "observe" && (
                  <motion.div
                    layoutId="active-demo-pill"
                    className="absolute inset-0 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] rounded-xl shadow-md"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Eye className="w-4 h-4" />
                  <span>1. Observe<span className="hidden sm:inline">ation</span></span>
                </span>
              </button>

              <button
                onClick={() => setActiveTab("interpret")}
                className={`relative px-3 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 ${
                  activeTab === "interpret" ? "text-[#0A192F]" : "text-slate-300 hover:text-white"
                }`}
              >
                {activeTab === "interpret" && (
                  <motion.div
                    layoutId="active-demo-pill"
                    className="absolute inset-0 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] rounded-xl shadow-md"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  <span>2. Interpret<span className="hidden sm:inline">ation</span></span>
                </span>
              </button>

              <button
                onClick={() => setActiveTab("apply")}
                className={`relative px-3 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 ${
                  activeTab === "apply" ? "text-[#0A192F]" : "text-slate-300 hover:text-white"
                }`}
              >
                {activeTab === "apply" && (
                  <motion.div
                    layoutId="active-demo-pill"
                    className="absolute inset-0 bg-gradient-to-r from-[#C5A059] to-[#D4AF37] rounded-xl shadow-md"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4" />
                  <span>3. Apply <span className="hidden sm:inline">(SPACEPETS)</span></span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Workspace Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-6xl mx-auto">
          {/* Left Column: Interactive Scripture Reader (7 Cols) */}
          <div className="lg:col-span-7 rounded-2xl glass-panel bg-[#0F2042]/80 border border-[#C5A059]/30 p-4 sm:p-7 shadow-2xl">
            {/* Passage Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#1A2F5A]">
              <div>
                <span className="text-lg font-bold text-white tracking-wide">
                  {SAMPLE_PASSAGE.reference}
                </span>
                <span className="text-xs text-slate-400 block sm:inline sm:ml-2">
                  ({SAMPLE_PASSAGE.genre} • {SAMPLE_PASSAGE.toneMode})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setHighlightKeywords(!highlightKeywords)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                    highlightKeywords
                      ? "bg-[#C5A059]/20 border-[#C5A059]/50 text-[#F3E5AB]"
                      : "bg-[#050B14]/40 border-[#1A2F5A] text-slate-400"
                  }`}
                >
                  <Tag className="w-3 h-3" />
                  <span>{highlightKeywords ? "Keywords Active" : "Keywords Off"}</span>
                </button>
              </div>
            </div>

            {/* Verses Text */}
            <div className="scripture-text text-base sm:text-lg leading-loose text-slate-200 space-y-4">
              {SAMPLE_PASSAGE.verses.map((verse) => (
                <p key={verse.number} className="relative">
                  <sup className="text-[#C5A059] font-sans font-bold text-xs mr-1.5 select-none">
                    {verse.number}
                  </sup>
                  {verse.words.map((word) => {
                    const isSelected = selectedWord?.id === word.id;
                    const hasStrongs = Boolean(word.strongs);

                    return (
                      <span key={word.id} className="inline-block mr-1">
                        {hasStrongs ? (
                          <button
                            type="button"
                            onClick={() => setSelectedWord(word)}
                            className={`px-1 py-0.5 rounded transition-all cursor-pointer inline-flex items-center gap-0.5 ${
                              isSelected
                                ? "bg-[#C5A059] text-[#0A192F] font-bold shadow-md ring-2 ring-[#F3E5AB]"
                                : word.isKeyword && highlightKeywords
                                ? "bg-amber-400/15 border-b-2 border-[#C5A059] text-[#F3E5AB] font-semibold hover:bg-[#C5A059]/30"
                                : "hover:bg-white/10 border-b border-dotted border-slate-500 text-slate-100"
                            }`}
                          >
                            <span>{word.text}</span>
                            {word.strongs && (
                              <span className="text-[9px] font-sans opacity-60 ml-0.5">
                                {word.strongs.number}
                              </span>
                            )}
                          </button>
                        ) : (
                          <span>{word.text}</span>
                        )}
                      </span>
                    );
                  })}
                </p>
              ))}
            </div>

            {/* Hint footnote */}
            <div className="mt-6 pt-3 border-t border-[#1A2F5A]/50 flex items-center justify-between text-xs text-slate-400 font-sans">
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#C5A059]" />
                Click underlined words to inspect Greek lemmas & definitions
              </span>
              <span className="hidden sm:inline text-[#E5C378]">Translation: ESV/WEB</span>
            </div>
          </div>

          {/* Right Column: Dynamic Stage Inspector (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <AnimatePresence mode="wait">
              {activeTab === "observe" && (
                <motion.div
                  key="observe-tab"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl glass-panel bg-[#0F2042] border border-sky-500/30 p-5 shadow-xl">
                    <div className="flex items-center gap-2 mb-3 text-sky-400 font-semibold text-sm">
                      <Eye className="w-4 h-4" />
                      <span>Observation Breakdown</span>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-slate-400 block font-medium mb-1">Key Characters:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {SAMPLE_PASSAGE.observationData.characters.map((char) => (
                            <span
                              key={char}
                              className="px-2 py-0.5 rounded-md bg-[#050B14] text-slate-200 border border-[#1A2F5A]"
                            >
                              {char}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#1A2F5A]/60">
                        <span className="text-slate-400 block font-medium mb-1">
                          Repeated Keywords & Markers:
                        </span>
                        <div className="space-y-1.5">
                          {SAMPLE_PASSAGE.observationData.repeatedWords.map((item) => (
                            <div
                              key={item.word}
                              className="p-2 rounded-lg bg-[#050B14]/60 border border-[#1A2F5A] flex items-start justify-between gap-2"
                            >
                              <div>
                                <span className="font-semibold text-amber-300">{item.word}</span>
                                <p className="text-[11px] text-slate-400 mt-0.5">{item.note}</p>
                              </div>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-400/20 text-[#F3E5AB]">
                                {item.count}x
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#1A2F5A]/60">
                        <span className="text-slate-400 block font-medium mb-1">Passage Structure:</span>
                        <p className="text-slate-300 italic bg-[#050B14]/40 p-2 rounded-lg border border-[#1A2F5A]">
                          {SAMPLE_PASSAGE.observationData.structure}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "interpret" && (
                <motion.div
                  key="interpret-tab"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  {/* Selected Word Lexicon Card */}
                  {selectedWord?.strongs ? (
                    <div className="rounded-2xl glass-panel bg-[#0F2042] border border-[#C5A059]/50 p-5 shadow-xl">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#C5A059]/20 text-[#F3E5AB] border border-[#C5A059]/40">
                              {selectedWord.strongs.number}
                            </span>
                            <span className="text-lg font-serif font-bold text-white">
                              {selectedWord.strongs.lemma}
                            </span>
                            <span className="text-xs text-slate-400 italic">
                              ({selectedWord.strongs.transliteration})
                            </span>
                          </div>
                          <p className="text-[11px] text-[#C5A059] font-medium mt-1">
                            {selectedWord.strongs.partOfSpeech} • {selectedWord.strongs.occurrences} NT occurrences
                          </p>
                        </div>
                      </div>

                      <div className="bg-[#050B14]/70 rounded-xl p-3 border border-[#1A2F5A] space-y-2 mb-3">
                        <p className="text-xs text-slate-300">
                          <strong className="text-white block mb-0.5">Pronunciation:</strong>
                          <code className="text-[#E5C378]">{selectedWord.strongs.pronunciation}</code>
                        </p>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          <strong className="text-white block mb-0.5">Biblical Definition:</strong>
                          {selectedWord.strongs.definition}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {/* Historical Context Card */}
                  <div className="rounded-2xl glass-panel bg-[#0F2042]/70 border border-[#1A2F5A] p-4 text-xs space-y-2">
                    <span className="text-xs font-semibold text-[#E5C378] flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-[#C5A059]" />
                      Historical & Cultural Setting
                    </span>
                    <p className="text-slate-300 leading-relaxed">
                      {SAMPLE_PASSAGE.interpretationData.historicalContext}
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === "apply" && (
                <motion.div
                  key="apply-tab"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-3"
                >
                  <div className="text-xs text-slate-400 flex items-center justify-between pb-1">
                    <span>Applicable SPACEPETS items:</span>
                    <span className="text-[#C5A059]">Interactive Checkboxes</span>
                  </div>

                  {SAMPLE_PASSAGE.spacepetsTakeaways.map((item) => {
                    const isChecked = checkedSpacepets[item.letter];
                    return (
                      <div
                        key={`${item.letter}-${item.title}`}
                        onClick={() => toggleSpacepetCheck(item.letter)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isChecked
                            ? "bg-[#0F2042] border-[#C5A059]/50 shadow-md"
                            : "bg-[#050B14]/60 border-[#1A2F5A] opacity-70"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-[#C5A059]/20 text-[#F3E5AB] font-bold text-xs flex items-center justify-center border border-[#C5A059]/40">
                              {item.letter}
                            </span>
                            <span className="text-xs font-bold text-white">{item.title}</span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                              isChecked
                                ? "bg-[#C5A059] border-[#C5A059] text-[#0A192F]"
                                : "border-slate-600 bg-black/40"
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed pl-8">
                          {item.content}
                        </p>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
