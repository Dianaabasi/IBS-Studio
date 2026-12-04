"use client";

import { use } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/app/AppLayout";
import { useStudies } from "@/hooks/useStudies";
import { getBookBySlug, BOOKS_CATALOG } from "@/lib/bible-data/books-catalog";
import {
  BookOpenIcon,
  ArrowRightIcon,
  CalendarIcon,
  UserIcon,
  CompassIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  ListOrderedIcon,
  LightbulbIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";

interface BookPageProps {
  params: Promise<{ bookSlug: string }>;
}

export default function BookOverviewPage({ params }: BookPageProps) {
  const resolvedParams = use(params);
  const bookSlug = resolvedParams.bookSlug || "genesis";
  const book = getBookBySlug(bookSlug) || BOOKS_CATALOG[0];
  const { studies } = useStudies();
  const studyMap = new Map(
    studies
      .filter((s) => s.bookSlug.toLowerCase() === book.slug.toLowerCase())
      .map((s) => [s.chapterNumber, s])
  );

  const chapters = Array.from({ length: book.chaptersCount }, (_, i) => i + 1);

  return (
    <AppLayout>
      <div className="space-y-8 sm:space-y-10 max-w-7xl mx-auto pb-12">
        {/* Back link */}
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F2042] transition-colors duration-150"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Back to Study Dashboard</span>
          </Link>
        </div>

        {/* Book Header Card */}
        <div className="relative rounded-3xl overflow-hidden surface-elevated border border-[#C5A059]/35 p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-10 w-96 h-96 bg-[radial-gradient(circle,rgba(197,160,89,0.16),transparent_70%)] pointer-events-none"
          />

          <div className="relative z-10 max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/40 tabular-nums">
                {book.testament === "NT" ? "New Testament" : "Old Testament"} • Book #{book.order}
              </span>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${book.genreBg} ${book.genreColor} border ${book.genreBorder}`}
              >
                Genre: {book.genre}
              </span>

              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${book.modeBg} ${book.modeColor} border ${book.modeBorder}`}
              >
                Mode: {book.literaryMode}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#0F2042] tracking-tight">
              {book.name}
            </h1>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-3xl">
              {book.purpose}
            </p>

            {/* Author, Date & Setting Meta */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-black/8 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/35 flex items-center justify-center text-[#855E1B] shrink-0 mt-0.5">
                  <UserIcon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px] font-semibold">Author</span>
                  <span className="text-[#0F2042] font-semibold">{book.author}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/35 flex items-center justify-center text-[#855E1B] shrink-0 mt-0.5">
                  <CalendarIcon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px] font-semibold">Date Written</span>
                  <span className="text-[#0F2042] font-semibold">{book.dateWritten}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/35 flex items-center justify-center text-[#855E1B] shrink-0 mt-0.5">
                  <CompassIcon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px] font-semibold">Historical Setting</span>
                  <span className="text-[#0F2042] font-semibold line-clamp-2">{book.setting}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Inductive Reading Rule & Structure Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Reading Guidance Card */}
          <div className="lg:col-span-5 rounded-3xl surface-elevated p-6 sm:p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                <LightbulbIcon className="w-3.5 h-3.5 text-amber-700" />
                <span>Genre-Specific Inductive Rule</span>
              </div>

              <h2 className="text-xl font-bold text-[#0F2042]">
                How to Study This Genre Accurately
              </h2>

              <p className="text-sm text-[#161B26] leading-relaxed bg-[#FAF7F2] p-4 rounded-xl border border-black/8">
                {book.readingTip}
              </p>

              <div className="space-y-2.5 text-xs text-[#475569]">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-[#855E1B] shrink-0" />
                  <span>Avoid allegorizing direct commands or historical facts.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-[#855E1B] shrink-0" />
                  <span>Consult original Greek &amp; Hebrew keywords for precise context.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-[#855E1B] shrink-0" />
                  <span>Apply through the 9-lens SPACEPETS framework.</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <Button
                href={`/study/${book.slug}/1`}
                variant="primary"
                size="md"
                fullWidth
                hasTrailingIcon
              >
                <BookOpenIcon className="w-4 h-4 text-[#F3E5AB]" />
                <span>Launch Chapter 1 Studio</span>
                <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
              </Button>
            </div>
          </div>

          {/* Book Outline */}
          <div className="lg:col-span-7 rounded-3xl surface-elevated p-6 sm:p-7">
            <h2 className="text-base font-bold text-[#0F2042] mb-4 flex items-center gap-2">
              <ListOrderedIcon className="w-4 h-4 text-[#855E1B]" />
              <span>Theological Structure &amp; Outline</span>
            </h2>

            <div className="space-y-3">
              {book.outline.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#FAF7F2] border border-black/8 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-[#C5A059]/45 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-[#FAF5E4] text-[#855E1B] text-xs font-bold flex items-center justify-center shrink-0 border border-[#C5A059]/35 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-[#0F2042]">
                      {item.section}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#855E1B] px-2.5 py-1 rounded-lg bg-white border border-black/8 self-start sm:self-auto tabular-nums">
                    {item.chapters}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chapters Grid */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F2042] tracking-tight">
                Chapter Directory
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Select a chapter to jump into the Scripture reader and inductive studio.
              </p>
            </div>
            <span className="text-xs text-[#64748B] font-mono font-semibold tabular-nums">
              {book.chaptersCount} {book.chaptersCount === 1 ? "Chapter" : "Chapters"} Total
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {chapters.map((chNum) => {
              const savedStudy = studyMap.get(chNum);
              const isCompleted = savedStudy?.status === "completed";
              const isInProgress = Boolean(savedStudy && !isCompleted);
              return (
                <div
                  key={chNum}
                  className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 ${
                    savedStudy
                      ? "bg-white border-[#C5A059] shadow-md ring-1 ring-[#C5A059]/35"
                      : "surface-card surface-card-hover"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-[#855E1B] font-bold tabular-nums">
                        Chapter {chNum}
                      </span>
                      {isCompleted ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Completed
                        </span>
                      ) : isInProgress ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                          In Progress
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold text-[#64748B] bg-[#FAF7F2] border border-black/6">
                          Ready
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#0F2042]">
                      {book.name} {chNum}
                    </h3>
                    <p className="text-xs text-[#475569] mt-1 line-clamp-2 leading-relaxed">
                      {savedStudy?.interpretations?.mainIdea ||
                        savedStudy?.keyTakeaway ||
                        `Inductive study of ${book.name} chapter ${chNum}.`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-black/8">
                    <Button
                      href={`/study/${book.slug}/${chNum}`}
                      variant={savedStudy ? "primary" : "soft"}
                      size="sm"
                      fullWidth
                      hasTrailingIcon
                    >
                      <span>
                        {isCompleted
                          ? "Review Study"
                          : isInProgress
                          ? "Resume Study"
                          : "Start Study"}
                      </span>
                      <ArrowRightIcon
                        className={`w-3.5 h-3.5 ${
                          savedStudy ? "text-[#F3E5AB]" : "text-[#855E1B]"
                        }`}
                      />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
