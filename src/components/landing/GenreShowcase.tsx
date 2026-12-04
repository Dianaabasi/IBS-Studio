"use client";

import { useState } from "react";
import { BIBLICAL_GENRES, GenreInfo } from "@/lib/demo-data/genres";
import { LibraryIcon, CompassIcon } from "@/components/ui/icons";

const GENRE_LIGHT_ACCENT: Record<string, string> = {
  epistle: "text-amber-800",
  gospel: "text-sky-800",
  "historical-narrative": "text-emerald-800",
  "poetry-psalms": "text-teal-800",
  wisdom: "text-rose-800",
  "law-torah": "text-blue-800",
  prophets: "text-orange-800",
  apocalyptic: "text-indigo-800",
};

export function GenreShowcase() {
  const [selectedGenre, setSelectedGenre] = useState<GenreInfo>(BIBLICAL_GENRES[0]);

  return (
    <section
      id="genres"
      className="py-16 sm:py-24 relative overflow-hidden bg-[#F3EFE6]/75 border-y border-black/6 w-full"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-xs font-semibold text-[#855E1B]">
            <LibraryIcon className="w-3.5 h-3.5 text-[#9E7324]" />
            <span>Dual-Axis Classification</span>
          </div>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#0F2042] tracking-tight">
            Read Scripture According to <br />
            <span className="gold-text-gradient">Its God-Given Genre</span>
          </h2>
          <p className="text-sm sm:text-base text-[#475569] max-w-2xl mx-auto leading-relaxed">
            A Psalm is read differently from a Law code, and an Epistle differs from Apocalyptic vision. IBS Studio tags every book and chapter with its literary genre and mode to deliver tailored inductive guidance.
          </p>
        </div>

        {/* 2-Column Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">
          {/* Left: Genre Selector Grid (7 Cols) */}
          <div
            role="group"
            aria-label="Biblical genres"
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
          >
            {BIBLICAL_GENRES.map((genre) => {
              const isSelected = selectedGenre.id === genre.id;
              const accentClass = GENRE_LIGHT_ACCENT[genre.id] || "text-[#0F2042]";

              return (
                <button
                  type="button"
                  key={genre.id}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedGenre(genre)}
                  className={`p-4 rounded-2xl border text-left transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#0F2042] border-[#0F2042] shadow-md ring-2 ring-[#C5A059]/50"
                      : "surface-card hover:bg-[#FAF5E4]/60 hover:border-[#C5A059]/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`text-xs font-bold ${
                        isSelected ? "text-[#F3E5AB]" : accentClass
                      }`}
                    >
                      {genre.name}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono shrink-0 ${
                        isSelected
                          ? "bg-white/15 text-white border border-white/20"
                          : "bg-[#FAF7F2] text-[#475569] border border-black/8"
                      }`}
                    >
                      {genre.sampleBook}
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-snug line-clamp-2 ${
                      isSelected ? "text-slate-200" : "text-[#475569]"
                    }`}
                  >
                    {genre.signals}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Genre Deep Dive Card & Tone Table (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl surface-elevated border border-[#C5A059]/35 p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-black/8">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B]">
                    Active Classification
                  </span>
                  <h3 className="text-xl font-bold text-[#0F2042] mt-0.5">{selectedGenre.name}</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                  e.g. {selectedGenre.sampleBook}
                </span>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#0F2042] block mb-1">
                  Biblical Examples:
                </span>
                <p className="text-xs text-[#475569] font-mono">{selectedGenre.examples}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
                <span className="text-[11px] uppercase font-bold text-[#855E1B] flex items-center gap-1.5">
                  <CompassIcon className="w-3.5 h-3.5 text-[#9E7324]" />
                  What This Signals to the Reader:
                </span>
                <p className="text-xs text-[#161B26] leading-relaxed">
                  {selectedGenre.signals}
                </p>
              </div>
            </div>

            {/* Literary Mode Matrix Quick Reference */}
            <div className="rounded-2xl surface-card p-5 text-xs space-y-2.5">
              <span className="text-xs font-bold text-[#0F2042] uppercase tracking-wider block">
                Independent Axis: Literary Mode / Tone
              </span>
              <p className="text-[#475569] text-[11px] leading-relaxed">
                Genre identifies <em className="text-[#161B26] font-medium">what kind of book it is</em>; tone identifies{" "}
                <em className="text-[#161B26] font-medium">how a specific passage functions</em>:
              </p>
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-black/8">
                  <span className="font-bold text-sky-800 block mb-0.5">Descriptive</span>
                  <span className="text-[11px] text-[#475569] leading-snug block">
                    Reports what happened; not an automatic command to imitate.
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF7F2] border border-black/8">
                  <span className="font-bold text-amber-800 block mb-0.5">Prescriptive</span>
                  <span className="text-[11px] text-[#475569] leading-snug block">
                    Directly commands; evaluate binding audience and covenant context.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
