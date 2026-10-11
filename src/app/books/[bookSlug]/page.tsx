"use client";

import { use } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/app/AuthGuard";
import { AppHeader } from "@/components/app/AppHeader";
import { getBookBySlug, BOOKS_CATALOG } from "@/lib/bible-data/books-catalog";
import {
  BookOpen,
  ArrowRight,
  Sparkles,
  Bookmark,
  Calendar,
  User,
  Compass,
  CheckCircle2,
  Clock,
  ChevronRight,
  ArrowLeft,
  ListOrdered,
  Lightbulb,
} from "lucide-react";

interface BookPageProps {
  params: Promise<{ bookSlug: string }>;
}

export default function BookOverviewPage({ params }: BookPageProps) {
  const resolvedParams = use(params);
  const bookSlug = resolvedParams.bookSlug || "philippians";
  const book = getBookBySlug(bookSlug) || BOOKS_CATALOG[0];

  const chapters = Array.from({ length: book.chaptersCount }, (_, i) => i + 1);

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#050B14] text-slate-100 flex flex-col">
        <AppHeader currentBookName={book.name} />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
          {/* Back link */}
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Study Dashboard</span>
            </Link>
          </div>

          {/* Book Header Card */}
          <div className="relative rounded-3xl overflow-hidden glass-panel bg-gradient-to-br from-[#0F2042]/90 via-[#0A192F]/90 to-[#050B14]/95 border border-[#C5A059]/40 p-6 sm:p-10 shadow-2xl">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-4xl space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#C5A059]/15 text-[#F3E5AB] border border-[#C5A059]/30">
                  {book.testament === "NT" ? "New Testament" : "Old Testament"} • Book #{book.order}
                </span>

                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${book.genreBg} ${book.genreColor} border ${book.genreBorder}`}>
                  Genre: {book.genre}
                </span>

                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${book.modeBg} ${book.modeColor} border ${book.modeBorder}`}>
                  Mode: {book.literaryMode}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                {book.name}
              </h1>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-3xl">
                {book.purpose}
              </p>

              {/* Author, Date & Setting Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#1A2F5A]/80 text-xs">
                <div className="flex items-start gap-2 text-slate-300">
                  <User className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[11px] font-semibold">Author</span>
                    <span className="text-white font-medium">{book.author}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-slate-300">
                  <Calendar className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[11px] font-semibold">Date Written</span>
                    <span className="text-white font-medium">{book.dateWritten}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2 text-slate-300">
                  <Compass className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-slate-400 block text-[11px] font-semibold">Historical Setting</span>
                    <span className="text-white font-medium line-clamp-2">{book.setting}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Inductive Reading Rule & Structure Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Reading Guidance Card */}
            <div className="lg:col-span-5 rounded-3xl glass-panel bg-[#0A192F]/80 border border-amber-500/30 p-6 sm:p-7 flex flex-col justify-between shadow-xl">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>Genre-Specific Inductive Rule</span>
                </div>

                <h3 className="text-xl font-bold text-white">
                  How to Study This Genre Accurately
                </h3>

                <p className="text-sm text-slate-300 leading-relaxed bg-[#050B14]/60 p-4 rounded-2xl border border-[#1A2F5A]">
                  {book.readingTip}
                </p>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Avoid allegorizing direct commands or historical facts.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Consult original Greek &amp; Hebrew keywords for precise context.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Apply through the 9-lens SPACEPETS framework.</span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <Link
                  href={`/study/${book.slug}/1`}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] font-bold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition-all"
                >
                  <BookOpen className="w-4 h-4 text-[#0A192F]" />
                  <span>Launch Chapter 1 Studio</span>
                </Link>
              </div>
            </div>

            {/* Book Outline */}
            <div className="lg:col-span-7 rounded-3xl glass-panel bg-[#0A192F]/80 border border-[#1A2F5A] p-6 sm:p-7 shadow-xl">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-[#C5A059]" />
                <span>Theological Structure &amp; Outline</span>
              </h3>

              <div className="space-y-3">
                {book.outline.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-[#050B14]/70 border border-[#1A2F5A] flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-[#C5A059]/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[#C5A059]/15 text-[#F3E5AB] text-xs font-bold flex items-center justify-center shrink-0 border border-[#C5A059]/30">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {item.section}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-[#E5C378] px-2.5 py-1 rounded-lg bg-[#0F2042] border border-[#1A2F5A] self-start sm:self-auto">
                      {item.chapters}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chapters Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  Chapter Directory
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select a chapter to jump into the scripture reader and inductive studio.
                </p>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {book.chaptersCount} {book.chaptersCount === 1 ? "Chapter" : "Chapters"} Total
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {chapters.map((chNum) => {
                const isCh1 = chNum === 1;
                return (
                  <div
                    key={chNum}
                    className={`rounded-2xl p-5 border transition-all flex flex-col justify-between gap-4 ${
                      isCh1
                        ? "bg-[#0F2042]/90 border-[#C5A059] shadow-lg shadow-[#C5A059]/10 ring-1 ring-[#C5A059]/30"
                        : "glass-panel bg-[#0A192F]/60 border-[#1A2F5A] hover:border-[#C5A059]/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-[#C5A059] font-bold">
                          Chapter {chNum}
                        </span>
                        {isCh1 ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            In Progress
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold text-slate-400 bg-white/5 border border-white/5">
                            Ready
                          </span>
                        )}
                      </div>

                      <h4 className="text-lg font-bold text-white">
                        {book.name} {chNum}
                      </h4>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                        {isCh1
                          ? "Paul's Thanksgiving, Gospel Partnership (koinōnia), and settled confidence."
                          : `Inductive study of ${book.name} chapter ${chNum}.`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#1A2F5A]">
                      <Link
                        href={`/study/${book.slug}/${chNum}`}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold text-center transition-all ${
                          isCh1
                            ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] shadow-md hover:brightness-110"
                            : "bg-[#0F2042] hover:bg-[#1A2F5A] text-slate-200 border border-[#1A2F5A]"
                        }`}
                      >
                        {isCh1 ? "Resume Study →" : "Start Study →"}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
