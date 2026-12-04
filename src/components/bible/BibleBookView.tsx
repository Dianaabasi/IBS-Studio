"use client";

import { BookMetadata } from "@/lib/bible-data/books-catalog";
import {
  getDivisionStudyGuide,
  parseStartChapter,
} from "@/lib/bible-data/book-intro-guides";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookmarkIcon,
  BookOpenIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CompassIcon,
  LibraryIcon,
  LightbulbIcon,
  ListOrderedIcon,
  SearchIcon,
  UserIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";

interface BibleBookViewProps {
  book: BookMetadata;
  isBookIntroOpen: boolean;
  onToggleIntro: () => void;
  onBackToIndex: () => void;
  onOpenSearch: () => void;
  onSelectChapter: (chapterNum: number) => void;
  isChapterBookmarked: (chapterNum: number) => boolean;
  onToggleChapterBookmark: (chapterNum: number) => void;
}

export function BibleBookView({
  book,
  isBookIntroOpen,
  onToggleIntro,
  onBackToIndex,
  onOpenSearch,
  onSelectChapter,
  isChapterBookmarked,
  onToggleChapterBookmark,
}: BibleBookViewProps) {
  const chapters = Array.from({ length: book.chaptersCount }, (_, i) => i + 1);
  const guide = getDivisionStudyGuide(book.division);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-black/8 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <IconButton
            variant="soft"
            size="md"
            onClick={onBackToIndex}
            aria-label="Back to Bible Index"
            className="shrink-0"
          >
            <ArrowLeftIcon className="w-4 h-4" />
          </IconButton>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F2042] tracking-tight">
                {book.name}
              </h1>
              <span className="text-xs font-mono font-semibold text-[#64748B] tabular-nums">
                {book.testament === "OT" ? "Old Testament" : "New Testament"} · #
                {book.order}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${book.genreBg} ${book.genreColor} border ${book.genreBorder}`}
              >
                {book.genre}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${book.modeBg} ${book.modeColor} border ${book.modeBorder}`}
              >
                {book.literaryMode}
              </span>
            </div>
          </div>
        </div>

        <IconButton
          variant="soft"
          size="md"
          onClick={onOpenSearch}
          aria-label="Search Bible Index"
          className="shrink-0"
        >
          <SearchIcon className="w-4 h-4" />
        </IconButton>
      </div>

      {/* Collapsible Structured Book Introduction */}
      <section
        aria-label={`${book.name} Introduction`}
        className="rounded-3xl surface-elevated overflow-hidden"
      >
        <button
          type="button"
          aria-expanded={isBookIntroOpen}
          onClick={onToggleIntro}
          className="w-full min-h-[56px] flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FAF5E4] border border-[#C5A059]/35 text-[#855E1B] flex items-center justify-center shrink-0">
              <BookOpenIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-sm sm:text-base font-bold text-[#0F2042] block leading-tight">
                {book.name} Introduction &amp; Study Guide
              </span>
              <span className="text-[11px] text-[#64748B] block mt-0.5 truncate tabular-nums">
                {book.division} · {book.author} · {book.dateWritten} ·{" "}
                {book.chaptersCount}{" "}
                {book.chaptersCount === 1 ? "Chapter" : "Chapters"}
              </span>
            </div>
          </div>

          <span className="w-8 h-8 rounded-full bg-[#FAF7F2] border border-black/8 text-[#855E1B] flex items-center justify-center shrink-0">
            {isBookIntroOpen ? (
              <ChevronUpIcon className="w-4 h-4" />
            ) : (
              <ChevronDownIcon className="w-4 h-4" />
            )}
          </span>
        </button>

        {isBookIntroOpen && (
          <div className="px-5 sm:px-6 pb-6 pt-5 space-y-5 border-t border-black/8 bg-[#FAF7F2]">
            {/* Band 1: 4-Tile Quick Facts Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-white border border-black/8 flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/30 text-[#855E1B] flex items-center justify-center shrink-0 mt-0.5">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Author
                  </span>
                  <span className="text-xs font-bold text-[#0F2042] mt-0.5 block leading-snug">
                    {book.author}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-black/8 flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/30 text-[#855E1B] flex items-center justify-center shrink-0 mt-0.5">
                  <CalendarIcon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Date Written
                  </span>
                  <span className="text-xs font-bold text-[#0F2042] mt-0.5 block leading-snug tabular-nums">
                    {book.dateWritten}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-black/8 flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/30 text-[#855E1B] flex items-center justify-center shrink-0 mt-0.5">
                  <LibraryIcon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Canon Division
                  </span>
                  <span className="text-xs font-bold text-[#0F2042] mt-0.5 block leading-snug tabular-nums">
                    {book.division} · {book.chaptersCount}ch
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-black/8 flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/30 text-[#855E1B] flex items-center justify-center shrink-0 mt-0.5">
                  <CompassIcon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Historical Setting
                  </span>
                  <span className="text-xs font-medium text-[#161B26] mt-0.5 block leading-snug">
                    {book.setting}
                  </span>
                </div>
              </div>
            </div>

            {/* Band 2: Theological Purpose & Inductive Reading Lens */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Left (7 cols): Core Purpose, Key Themes & Study Prompts */}
              <div className="lg:col-span-7 rounded-2xl bg-white border border-black/8 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block mb-1">
                      Theological Core &amp; Purpose
                    </span>
                    <p className="text-sm text-[#161B26] leading-relaxed font-medium">
                      {book.purpose}
                    </p>
                  </div>

                  {/* Key Themes */}
                  <div className="pt-2 border-t border-black/6">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block mb-2">
                      Key Recurring Themes
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {guide.themes.map((theme) => (
                        <span
                          key={theme}
                          className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-black/8 text-[11px] font-semibold text-[#0F2042]"
                        >
                          {theme}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 3-Step Inductive Study Prompts */}
                <div className="pt-3 border-t border-black/6 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Inductive Questions to Ask in {book.name}
                  </span>
                  <div className="space-y-1.5">
                    {guide.inductiveQuestions.map((item) => (
                      <div
                        key={item.stage}
                        className="flex items-start gap-2 text-xs leading-relaxed"
                      >
                        <span className="px-2 py-0.5 rounded-md bg-[#FAF5E4] border border-[#C5A059]/35 text-[#855E1B] font-bold text-[10px] uppercase tracking-wider shrink-0 mt-0.5">
                          {item.stage}
                        </span>
                        <span className="text-[#475569]">{item.prompt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right (5 cols): Highlighted Reading Rule & Guardrail */}
              <div className="lg:col-span-5 rounded-2xl bg-[#FAF5E4]/75 border border-[#C5A059]/45 p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 border border-[#C5A059]/40 text-[11px] font-bold text-[#855E1B]">
                    <LightbulbIcon className="w-3.5 h-3.5 text-[#9E7324]" />
                    <span>Key Reading Rule</span>
                  </div>

                  <p className="text-sm font-semibold text-[#0F2042] leading-relaxed">
                    {book.readingTip}
                  </p>

                  <div className="p-3.5 rounded-xl bg-white/80 border border-[#C5A059]/25 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                      {book.division} Study Guardrail
                    </span>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {guide.hermeneuticGuardrail}
                    </p>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  hasTrailingIcon
                  onClick={() => onSelectChapter(1)}
                >
                  <span>Begin Reading {book.name} 1</span>
                  <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                </Button>
              </div>
            </div>

            {/* Band 3: Clickable Literary Structure & Outline */}
            {book.outline && book.outline.length > 0 && (
              <div className="rounded-2xl bg-white border border-black/8 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F2042] flex items-center gap-2">
                    <ListOrderedIcon className="w-4 h-4 text-[#855E1B]" />
                    <span>Literary Structure &amp; Outline</span>
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    Select a section to jump straight to its opening chapter
                  </span>
                </div>

                <div className="divide-y divide-black/6 rounded-xl border border-black/8 overflow-hidden bg-[#FAF7F2]/60">
                  {book.outline.map((sec, idx) => {
                    const startCh = parseStartChapter(
                      sec.chapters,
                      book.chaptersCount
                    );
                    return (
                      <button
                        key={sec.section}
                        type="button"
                        onClick={() => onSelectChapter(startCh)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-white transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/35 text-[#855E1B] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-[#0F2042] group-hover:text-[#855E1B] transition-colors truncate">
                            {sec.section}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-1 rounded-full bg-white border border-black/8 font-mono text-[11px] font-bold text-[#855E1B] tabular-nums">
                            Ch. {sec.chapters}
                          </span>
                          <ArrowRightIcon className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#0F2042] group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Chapter Directory */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#0F2042]">
            Select a Chapter
          </h2>
          <span className="text-xs text-[#64748B] font-mono tabular-nums">
            {book.chaptersCount}{" "}
            {book.chaptersCount === 1 ? "Chapter" : "Chapters"}
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-10 gap-2 sm:gap-2.5">
          {chapters.map((chNum) => {
            const isSaved = isChapterBookmarked(chNum);
            return (
              <div key={chNum} className="relative group aspect-square min-h-[48px]">
                <button
                  type="button"
                  onClick={() => onSelectChapter(chNum)}
                  className={`w-full h-full rounded-xl font-bold text-sm sm:text-base flex items-center justify-center cursor-pointer active:scale-[0.96] transition-[background-color,border-color,color,transform] duration-150 tabular-nums ${
                    isSaved
                      ? "bg-[#FAF5E4]/85 border border-[#C5A059]/65 text-[#0F2042] shadow-xs"
                      : "surface-card surface-card-hover text-[#0F2042] hover:text-[#855E1B]"
                  }`}
                >
                  {chNum}
                </button>

                <button
                  type="button"
                  aria-pressed={isSaved}
                  aria-label={
                    isSaved
                      ? `Remove bookmark for ${book.name} chapter ${chNum}`
                      : `Bookmark ${book.name} chapter ${chNum}`
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleChapterBookmark(chNum);
                  }}
                  className={`absolute top-1 right-1 w-7 h-7 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-[opacity,background-color,color,transform] duration-150 active:scale-[0.92] cursor-pointer ${
                    isSaved
                      ? "opacity-100 text-[#855E1B] hover:bg-[#F3E5AB]/70"
                      : "opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 text-[#64748B] hover:text-[#855E1B] hover:bg-black/5"
                  }`}
                >
                  <BookmarkIcon
                    className={`w-3.5 h-3.5 ${
                      isSaved ? "fill-[#9E7324] text-[#855E1B]" : ""
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
