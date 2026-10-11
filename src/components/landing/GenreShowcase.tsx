"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BIBLICAL_GENRES, LITERARY_MODES, GenreInfo } from "@/lib/demo-data/genres";
import { Library, BookOpen, Sparkles, Compass, CheckCircle } from "lucide-react";

export function GenreShowcase() {
  const [selectedGenre, setSelectedGenre] = useState<GenreInfo>(BIBLICAL_GENRES[0]);

  return (
    <section id="genres" className="py-14 sm:py-20 md:py-28 relative overflow-hidden bg-[#0A192F]/40 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-xs font-semibold text-[#E5C378]">
            <Library className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Dual-Axis Classification</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Read Scripture According to <br />
            <span className="gold-text-gradient">Its God-Given Genre</span>
          </h2>
          <p className="text-xs sm:text-sm md:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            A Psalm is read differently from a Law code, and an Epistle differs from Apocalyptic vision. IBS Studio tags every book and chapter with its literary genre and mode to deliver tailored inductive guidance.
          </p>
        </div>

        {/* 2-Column Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">
          {/* Left: Genre Selector Grid (7 Cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {BIBLICAL_GENRES.map((genre) => {
              const isSelected = selectedGenre.id === genre.id;
              return (
                <button
                  key={genre.id}
                  onClick={() => setSelectedGenre(genre)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#0F2042] border-[#C5A059] shadow-lg shadow-[#C5A059]/15 ring-2 ring-[#C5A059]/30"
                      : "glass-panel bg-[#0F2042]/50 border-[#1A2F5A] hover:border-[#C5A059]/40 hover:bg-[#0F2042]/70"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-bold ${genre.color}`}>{genre.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10 font-mono">
                      {genre.sampleBook}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-snug line-clamp-2">
                    {genre.signals}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Genre Deep Dive Card & Tone Table (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl glass-panel bg-[#0F2042] border border-[#C5A059]/40 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1A2F5A]">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059]">
                    Active Classification
                  </span>
                  <h3 className="text-xl font-bold text-white mt-0.5">{selectedGenre.name}</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#C5A059]/20 text-[#F3E5AB] border border-[#C5A059]/40">
                  e.g. {selectedGenre.sampleBook}
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-slate-300 block mb-1">
                  Biblical Examples:
                </span>
                <p className="text-xs text-slate-400 font-mono">{selectedGenre.examples}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#050B14]/80 border border-[#C5A059]/20 space-y-1.5">
                <span className="text-[11px] uppercase font-bold text-[#E5C378] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#C5A059]" />
                  What This Signals to the Reader:
                </span>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {selectedGenre.signals}
                </p>
              </div>
            </div>

            {/* Literary Mode Matrix Quick Reference */}
            <div className="rounded-2xl glass-panel bg-[#0A192F]/80 border border-[#1A2F5A] p-4 text-xs space-y-2.5">
              <span className="text-xs font-bold text-white uppercase tracking-wider block">
                Independent Axis: Literary Mode / Tone
              </span>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Genre identifies <em className="text-slate-200">what kind of book it is</em>; tone identifies <em className="text-slate-200">how a specific passage functions</em>:
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="p-2 rounded-lg bg-[#050B14]/50 border border-[#1A2F5A]">
                  <span className="font-bold text-sky-400 block">Descriptive</span>
                  <span className="text-[10px] text-slate-400">Reports what happened; not an automatic command to imitate.</span>
                </div>
                <div className="p-2 rounded-lg bg-[#050B14]/50 border border-[#1A2F5A]">
                  <span className="font-bold text-amber-400 block">Prescriptive</span>
                  <span className="text-[10px] text-slate-400">Directly commands; evaluate binding audience and covenant context.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
