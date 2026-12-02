"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SAMPLE_PASSAGE, InteractiveWord } from "@/lib/demo-data/sample-study";
import {
  Sparkles,
  Info,
  HeartHandshake,
  Compass,
  Eye,
  Check,
  Tag,
} from "lucide-react";

export function InteractiveStudyDemo() {
  const [activeTab, setActiveTab] = useState<"observe" | "interpret" | "apply">("observe");
  const [selectedWord, setSelectedWord] = useState<InteractiveWord | null>(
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

  const tabs = [
    { id: "observe" as const, label: "1. Observe", desktopSuffix: "ation", icon: Eye },
    { id: "interpret" as const, label: "2. Interpret", desktopSuffix: "ation", icon: Compass },
    { id: "apply" as const, label: "3. Apply", desktopSuffix: " (SPACEPETS)", icon: HeartHandshake },
  ];

  return (
    <section
      id="demo"
      className="py-16 sm:py-24 relative overflow-hidden bg-[#F3EFE6]/75 border-y border-black/6 w-full"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-xs font-semibold text-[#855E1B]">
            <Sparkles className="w-3.5 h-3.5 text-[#9E7324]" />
            <span>Live Interactive Demo</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0F2042] tracking-tight">
            Experience the <span className="gold-text-gradient">Study Sandbox</span>
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            Switch between the three inductive stages below on{" "}
            <span className="text-[#0F2042] font-semibold">Philippians 1:3–6</span>. Tap highlighted Greek words to reveal Strong&apos;s lexicon insights.
          </p>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center justify-center pt-4 w-full">
            <div
              role="tablist"
              aria-label="Inductive study stages"
              className="inline-flex max-w-full overflow-x-auto p-1.5 rounded-2xl bg-white border border-black/8 shadow-sm"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors duration-150 flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 active:scale-[0.96] ${
                      isActive ? "text-white" : "text-[#475569] hover:text-[#0F2042]"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-demo-pill"
                        className="absolute inset-0 bg-[#0F2042] rounded-xl shadow-xs"
                        transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <Icon className={`w-4 h-4 ${isActive ? "text-[#F3E5AB]" : ""}`} />
                      <span>
                        {tab.label}
                        <span className="hidden sm:inline">{tab.desktopSuffix}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Workspace Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-6xl mx-auto">
          {/* Left Column: Interactive Scripture Reader (7 Cols) */}
          <div className="lg:col-span-7 rounded-2xl surface-elevated p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-black/8">
              <div>
                <span className="text-lg font-bold text-[#0F2042] tracking-wide">
                  {SAMPLE_PASSAGE.reference}
                </span>
                <span className="text-xs text-[#475569] block sm:inline sm:ml-2">
                  ({SAMPLE_PASSAGE.genre} • {SAMPLE_PASSAGE.toneMode})
                </span>
              </div>

              <button
                type="button"
                aria-pressed={highlightKeywords}
                onClick={() => setHighlightKeywords(!highlightKeywords)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer flex items-center gap-1.5 ${
                  highlightKeywords
                    ? "bg-[#FAF5E4] border-[#C5A059]/45 text-[#855E1B]"
                    : "bg-[#FAF7F2] border-black/10 text-[#475569]"
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>{highlightKeywords ? "Keywords Active" : "Keywords Off"}</span>
              </button>
            </div>

            {/* Verses Text */}
            <div className="scripture-text text-base sm:text-lg leading-loose text-[#161B26] space-y-4">
              {SAMPLE_PASSAGE.verses.map((verse) => (
                <p key={verse.number} className="relative">
                  <sup className="text-[#855E1B] font-sans font-bold text-xs mr-1.5 select-none">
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
                            onClick={() => {
                              setSelectedWord(word);
                              setActiveTab("interpret");
                            }}
                            className={`px-1.5 py-0.5 rounded-md transition-[color,background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer inline-flex items-center gap-0.5 ${
                              isSelected
                                ? "bg-[#0F2042] text-white font-semibold shadow-xs ring-2 ring-[#C5A059]/50"
                                : word.isKeyword && highlightKeywords
                                ? "bg-[#FAF5E4] border-b-2 border-[#9E7324] text-[#0F2042] font-semibold hover:bg-[#F3E5AB]/55"
                                : "hover:bg-[#F3EFE6] border-b border-dotted border-slate-400 text-[#161B26]"
                            }`}
                          >
                            <span>{word.text}</span>
                            {word.strongs && (
                              <span
                                className={`text-[10px] font-sans ml-0.5 ${
                                  isSelected ? "text-[#F3E5AB]" : "text-[#64748B]"
                                }`}
                              >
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
            <div className="mt-6 pt-3.5 border-t border-black/8 flex items-center justify-between text-xs text-[#475569] font-sans">
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#855E1B]" />
                Click underlined words to inspect Greek lemmas &amp; definitions
              </span>
              <span className="hidden sm:inline font-medium text-[#855E1B]">Translation: ESV/WEB</span>
            </div>
          </div>

          {/* Right Column: Dynamic Stage Inspector (5 Cols) */}
          <div className="lg:col-span-5 space-y-4" role="tabpanel">
            <AnimatePresence mode="wait" initial={false}>
              {activeTab === "observe" && (
                <motion.div
                  key="observe-tab"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.25, ease: "easeOut" } }}
                  exit={{ opacity: 0, x: -8, transition: { duration: 0.15, ease: "easeOut" } }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl surface-card border border-sky-200 p-5">
                    <div className="flex items-center gap-2 mb-3 text-sky-800 font-semibold text-sm">
                      <Eye className="w-4 h-4" />
                      <span>Observation Breakdown</span>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div>
                        <span className="text-[#475569] block font-semibold mb-1.5">Key Characters:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {SAMPLE_PASSAGE.observationData.characters.map((char) => (
                            <span
                              key={char}
                              className="px-2.5 py-1 rounded-md bg-[#FAF7F2] text-[#161B26] border border-black/8 font-medium"
                            >
                              {char}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-black/8">
                        <span className="text-[#475569] block font-semibold mb-1.5">
                          Repeated Keywords &amp; Markers:
                        </span>
                        <div className="space-y-2">
                          {SAMPLE_PASSAGE.observationData.repeatedWords.map((item) => (
                            <div
                              key={item.word}
                              className="p-2.5 rounded-xl bg-[#FAF7F2] border border-black/8 flex items-start justify-between gap-2"
                            >
                              <div>
                                <span className="font-semibold text-[#0F2042]">{item.word}</span>
                                <p className="text-[11px] text-[#475569] mt-0.5">{item.note}</p>
                              </div>
                              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/30 shrink-0">
                                {item.count}x
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-black/8">
                        <span className="text-[#475569] block font-semibold mb-1.5">Passage Structure:</span>
                        <p className="text-[#161B26] italic bg-[#FAF7F2] p-2.5 rounded-xl border border-black/8">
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
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.25, ease: "easeOut" } }}
                  exit={{ opacity: 0, x: -8, transition: { duration: 0.15, ease: "easeOut" } }}
                  className="space-y-4"
                >
                  {selectedWord?.strongs ? (
                    <div className="rounded-2xl surface-card border border-[#C5A059]/45 p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                              {selectedWord.strongs.number}
                            </span>
                            <span className="text-lg font-serif font-bold text-[#0F2042]">
                              {selectedWord.strongs.lemma}
                            </span>
                            <span className="text-xs text-[#475569] italic">
                              ({selectedWord.strongs.transliteration})
                            </span>
                          </div>
                          <p className="text-[11px] text-[#855E1B] font-medium mt-1">
                            {selectedWord.strongs.partOfSpeech} • {selectedWord.strongs.occurrences} NT occurrences
                          </p>
                        </div>
                      </div>

                      <div className="bg-[#FAF7F2] rounded-xl p-3.5 border border-black/8 space-y-2.5">
                        <p className="text-xs text-[#475569]">
                          <strong className="text-[#0F2042] block mb-0.5">Pronunciation:</strong>
                          <code className="text-[#855E1B] font-semibold">{selectedWord.strongs.pronunciation}</code>
                        </p>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          <strong className="text-[#0F2042] block mb-0.5">Biblical Definition:</strong>
                          {selectedWord.strongs.definition}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  <div className="rounded-2xl surface-card p-5 text-xs space-y-2">
                    <span className="text-xs font-semibold text-[#0F2042] flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-[#855E1B]" />
                      Historical &amp; Cultural Setting
                    </span>
                    <p className="text-[#475569] leading-relaxed">
                      {SAMPLE_PASSAGE.interpretationData.historicalContext}
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === "apply" && (
                <motion.div
                  key="apply-tab"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.25, ease: "easeOut" } }}
                  exit={{ opacity: 0, x: -8, transition: { duration: 0.15, ease: "easeOut" } }}
                  className="space-y-3"
                >
                  <div className="text-xs text-[#475569] flex items-center justify-between pb-1">
                    <span className="font-medium">Applicable SPACEPETS items:</span>
                    <span className="text-[#855E1B] font-semibold">Interactive Checkboxes</span>
                  </div>

                  {SAMPLE_PASSAGE.spacepetsTakeaways.map((item) => {
                    const isChecked = Boolean(checkedSpacepets[item.letter]);
                    return (
                      <button
                        type="button"
                        key={`${item.letter}-${item.title}`}
                        aria-pressed={isChecked}
                        onClick={() => toggleSpacepetCheck(item.letter)}
                        className={`w-full text-left p-4 rounded-xl border transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer ${
                          isChecked
                            ? "bg-white border-[#C5A059]/55 shadow-sm"
                            : "bg-white/65 border-black/8 opacity-80 hover:opacity-100"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-lg bg-[#FAF5E4] text-[#855E1B] font-bold text-xs flex items-center justify-center border border-[#C5A059]/40">
                              {item.letter}
                            </span>
                            <span className="text-xs font-bold text-[#0F2042]">{item.title}</span>
                          </div>
                          <span
                            aria-hidden="true"
                            className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors duration-150 ${
                              isChecked
                                ? "bg-[#0F2042] border-[#0F2042] text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569] leading-relaxed pl-8.5">
                          {item.content}
                        </p>
                      </button>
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
