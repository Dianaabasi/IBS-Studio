"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SPACEPETS_ITEMS } from "@/lib/demo-data/spacepets";
import { BookmarkIcon } from "@/components/ui/icons";

export function SpacepetsExplorer() {
  const [selectedIndex, setSelectedIndex] = useState<number>(2);

  const activeItem = SPACEPETS_ITEMS.find((item) => item.index === selectedIndex) || SPACEPETS_ITEMS[1];

  return (
    <section id="spacepets" className="py-16 sm:py-24 relative overflow-hidden w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-xs font-semibold text-[#855E1B]">
            <BookmarkIcon className="w-3.5 h-3.5 text-[#9E7324]" />
            <span>The Application Framework</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#0F2042] tracking-tight">
            The <span className="gold-text-gradient">SPACEPETS</span> Checklist
          </h2>
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl mx-auto leading-relaxed">
            &ldquo;There is only one true interpretation of any Scripture passage, but there can be multiple personal applications.&rdquo; Explore the 9 practical lenses used to translate God&apos;s Word into daily life.
          </p>
        </div>

        {/* 9-Card Interactive Selector Matrix */}
        <div
          role="group"
          aria-label="SPACEPETS principles"
          className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 sm:gap-3 mb-10 max-w-5xl mx-auto"
        >
          {SPACEPETS_ITEMS.map((item) => {
            const isSelected = selectedIndex === item.index;
            return (
              <button
                type="button"
                key={item.index}
                aria-pressed={isSelected}
                onClick={() => setSelectedIndex(item.index)}
                className={`relative p-3 rounded-2xl border text-center transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? "bg-[#0F2042] border-[#0F2042] shadow-md ring-2 ring-[#C5A059]/50"
                    : "surface-card hover:bg-[#FAF5E4]/60 hover:border-[#C5A059]/45"
                }`}
              >
                <span
                  className={`text-xl sm:text-2xl font-black transition-colors duration-150 ${
                    isSelected ? "text-[#F3E5AB]" : "text-[#0F2042]"
                  }`}
                >
                  {item.letter}
                </span>
                <span
                  className={`text-[10px] font-medium leading-tight truncate w-full ${
                    isSelected ? "text-white font-semibold" : "text-[#475569]"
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
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeItem.index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: "easeOut" } }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: "easeOut" } }}
              className="rounded-3xl surface-elevated border border-[#C5A059]/35 p-6 sm:p-8 md:p-10 relative overflow-hidden"
            >
              {/* Subtle watermark */}
              <div
                aria-hidden="true"
                className="absolute top-2 right-6 text-9xl font-black text-[#0F2042]/[0.04] select-none pointer-events-none"
              >
                {activeItem.letter}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-black/8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0F2042] text-[#F3E5AB] font-black text-2xl flex items-center justify-center shadow-sm">
                    {activeItem.letter}
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#0F2042]">
                      {activeItem.word}
                    </h3>
                    <p className="text-xs font-medium text-[#855E1B]">
                      SPACEPETS Principle #{activeItem.index}
                    </p>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                  {activeItem.biblicalExample}
                </span>
              </div>

              {/* Guiding Question */}
              <div className="mb-6 p-4 rounded-xl bg-[#FAF7F2] border border-black/8">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#855E1B] block mb-1">
                  Guiding Question for Your Study:
                </span>
                <p className="text-base sm:text-lg font-semibold text-[#0F2042] italic">
                  &ldquo;{activeItem.question}&rdquo;
                </p>
              </div>

              {/* Grid: Explanation & Sample Takeaway */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#475569] block">
                    How to Apply This:
                  </span>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {activeItem.explanation}
                  </p>
                </div>

                <div className="space-y-2 p-4 rounded-xl bg-[#F3EFE6] border border-black/8">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#855E1B] block">
                    Real-World Reflection Example:
                  </span>
                  <p className="text-sm text-[#161B26] leading-relaxed italic">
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
