"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SPACEPETS_ITEMS, SpacepetsDefinition } from "@/lib/demo-data/spacepets";
import { Bookmark, ChevronDown, CheckCircle, Sparkles, BookOpen } from "lucide-react";

export function SpacepetsExplorer() {
  const [selectedIndex, setSelectedIndex] = useState<number>(2);

  const activeItem = SPACEPETS_ITEMS.find((item) => item.index === selectedIndex) || SPACEPETS_ITEMS[1];

  return (
    <section id="spacepets" className="py-14 sm:py-20 md:py-28 relative overflow-hidden w-full">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-xs font-semibold text-[#E5C378]">
            <Bookmark className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>The Application Framework</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            The <span className="gold-text-gradient">SPACEPETS</span> Checklist
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            &ldquo;There is only one true interpretation of any Scripture passage, but there can be multiple personal applications.&rdquo; Explore the 9 practical lenses used to translate God&apos;s Word into daily life.
          </p>
        </div>

        {/* 9-Card Interactive Pill / Selector Matrix */}
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3 mb-10 max-w-5xl mx-auto">
          {SPACEPETS_ITEMS.map((item) => {
            const isSelected = selectedIndex === item.index;
            return (
              <button
                key={item.index}
                onClick={() => setSelectedIndex(item.index)}
                className={`relative p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                  isSelected
                    ? "bg-gradient-to-b from-[#0F2042] to-[#1A2F5A] border-[#C5A059] shadow-lg shadow-[#C5A059]/20 ring-2 ring-[#C5A059]/40 scale-105"
                    : "glass-panel bg-[#0F2042]/50 border-[#1A2F5A] hover:border-[#C5A059]/40 hover:bg-[#0F2042]/80"
                }`}
              >
                <span
                  className={`text-xl sm:text-2xl font-black transition-colors ${
                    isSelected ? "text-[#F3E5AB]" : "text-slate-400"
                  }`}
                >
                  {item.letter}
                </span>
                <span
                  className={`text-[10px] font-medium leading-tight truncate w-full ${
                    isSelected ? "text-white font-bold" : "text-slate-400"
                  }`}
                >
                  {item.word.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Detailed Expanded Card */}
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="rounded-3xl glass-panel bg-[#0F2042]/90 border border-[#C5A059]/40 p-4 sm:p-8 md:p-10 shadow-2xl relative overflow-hidden"
            >
              {/* Background watermark */}
              <div className="absolute top-2 right-6 text-9xl font-black text-white/[0.03] select-none pointer-events-none">
                {activeItem.letter}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#1A2F5A]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-black text-2xl flex items-center justify-center shadow-lg">
                    {activeItem.letter}
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      {activeItem.word}
                    </h3>
                    <p className="text-xs text-[#E5C378]">SPACEPETS Principle #{activeItem.index}</p>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C5A059]/15 text-[#F3E5AB] border border-[#C5A059]/30">
                  {activeItem.biblicalExample}
                </span>
              </div>

              {/* Guiding Question */}
              <div className="mb-6 p-4 rounded-2xl bg-[#050B14]/80 border border-[#C5A059]/20">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#C5A059] block mb-1">
                  Guiding Question for Your Study:
                </span>
                <p className="text-base sm:text-lg font-semibold text-white italic">
                  &ldquo;{activeItem.question}&rdquo;
                </p>
              </div>

              {/* Grid: Explanation & Sample Takeaway */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                    How to Apply This:
                  </span>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeItem.explanation}
                  </p>
                </div>

                <div className="space-y-2 p-4 rounded-xl bg-[#0A192F]/80 border border-[#1A2F5A]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#E5C378] block">
                    Real-World Reflection Example:
                  </span>
                  <p className="text-sm text-slate-200 leading-relaxed italic">
                    &ldquo;{activeItem.sampleTakeaway}&rdquo;
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
