"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/app/AuthGuard";
import { AppHeader } from "@/components/app/AppHeader";
import { useAuth } from "@/context/AuthContext";
import { BOOKS_CATALOG, BookMetadata } from "@/lib/bible-data/books-catalog";
import { getLocalUserStudies, UserStudyNote } from "@/lib/storage/user-studies";
import {
  BookOpen,
  ArrowRight,
  Sparkles,
  Flame,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  ChevronRight,
  Library,
  Compass,
  FileText,
  Search,
  Tag,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [studies, setStudies] = useState<UserStudyNote[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "NT" | "OT">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setStudies(getLocalUserStudies(user?.uid));
  }, [user]);

  const filteredBooks = BOOKS_CATALOG.filter((b) => {
    const matchesFilter =
      selectedFilter === "ALL" || b.testament === selectedFilter;
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.genre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const activeStudy = studies[0];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#050B14] text-slate-100 flex flex-col">
        <AppHeader />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
          {/* Welcome Banner */}
          <div className="relative rounded-3xl overflow-hidden glass-panel bg-gradient-to-r from-[#0F2042]/90 via-[#0A192F]/90 to-[#050B14]/90 border border-[#C5A059]/30 p-6 sm:p-10 shadow-2xl">
            {/* Ambient gold glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#C5A059]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-xs font-semibold text-[#F3E5AB]">
                <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Inductive Study Sanctuary</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Welcome back,{" "}
                <span className="gold-text-gradient">
                  {user?.displayName || user?.email?.split("@")[0] || "Berean Student"}
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                &ldquo;He who began a good work in you will carry it on to completion until the day of Christ Jesus.&rdquo;{" "}
                <span className="not-italic text-[#F3E5AB] font-semibold">— Philippians 1:6</span>
              </p>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-8 pt-6 border-t border-[#1A2F5A]/80">
              <div className="p-3 rounded-2xl bg-[#050B14]/60 border border-[#1A2F5A]">
                <div className="flex items-center gap-1.5 text-[#C5A059] text-xs font-semibold mb-1">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Study Streak</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white">5 Days</div>
              </div>

              <div className="p-3 rounded-2xl bg-[#050B14]/60 border border-[#1A2F5A]">
                <div className="flex items-center gap-1.5 text-[#C5A059] text-xs font-semibold mb-1">
                  <BookOpen className="w-4 h-4 text-sky-400" />
                  <span>Active Book</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white">Philippians</div>
              </div>

              <div className="p-3 rounded-2xl bg-[#050B14]/60 border border-[#1A2F5A]">
                <div className="flex items-center gap-1.5 text-[#C5A059] text-xs font-semibold mb-1">
                  <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                  <span>Notes Saved</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white">{studies.length} Studies</div>
              </div>

              <div className="p-3 rounded-2xl bg-[#050B14]/60 border border-[#1A2F5A]">
                <div className="flex items-center gap-1.5 text-[#C5A059] text-xs font-semibold mb-1">
                  <Tag className="w-4 h-4 text-purple-400" />
                  <span>SPACEPETS Points</span>
                </div>
                <div className="text-xl sm:text-2xl font-bold text-white">6 Logged</div>
              </div>
            </div>
          </div>

          {/* Active Study Hero Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 rounded-3xl glass-panel bg-[#0A192F]/85 border border-[#C5A059]/30 p-6 sm:p-8 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Active Study in Progress
                  </span>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Last studied 3 hours ago</span>
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
                  Philippians 1:1–11
                </h2>
                <p className="text-sm text-slate-300 mb-6 leading-relaxed">
                  Thanksgiving for gospel partnership (koinōnia) and settled confidence in God&apos;s persevering work.
                </p>

                {/* 3-Stage Progress Bar */}
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#F3E5AB]">Inductive Stages Complete</span>
                    <span className="text-slate-400">Observation &amp; Interpretation Done</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#050B14] overflow-hidden flex border border-[#1A2F5A]">
                    <div className="h-full bg-emerald-500 w-1/3" title="Observe: 100%" />
                    <div className="h-full bg-sky-500 w-1/3" title="Interpret: 100%" />
                    <div className="h-full bg-amber-500 w-1/4" title="Apply: 75%" />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 pt-1">
                    <span className="text-emerald-400 font-semibold">1. Observe ✓</span>
                    <span className="text-sky-400 font-semibold">2. Interpret ✓</span>
                    <span className="text-amber-400 font-semibold">3. Apply (SPACEPETS)</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <Link
                  href="/study/philippians/1"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-sm shadow-lg shadow-[#C5A059]/25 hover:brightness-110 transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#0A192F]" />
                  <span>Resume Study in Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/books/philippians"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-slate-200 border border-[#1A2F5A] text-sm font-semibold transition-all cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#C5A059]" />
                  <span>Book Overview &amp; Outlines</span>
                </Link>
              </div>
            </div>

            {/* Quick Toolkit Launch Sidebar */}
            <div className="lg:col-span-4 rounded-3xl glass-panel bg-[#0A192F]/80 border border-[#1A2F5A] p-6 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#C5A059] mb-3 flex items-center gap-2">
                  <Library className="w-4 h-4" />
                  <span>Inductive Toolset</span>
                </h3>
                <div className="space-y-3">
                  <Link
                    href="/study/philippians/1?tab=observe"
                    className="p-3 rounded-2xl bg-[#050B14]/80 border border-[#1A2F5A] hover:border-[#C5A059]/40 hover:bg-[#0F2042]/80 transition-all block group"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                      <span>1. Observation Workshop</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#C5A059] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Identify characters, repeated words, and literary structure facts.
                    </p>
                  </Link>

                  <Link
                    href="/study/philippians/1?tab=interpret"
                    className="p-3 rounded-2xl bg-[#050B14]/80 border border-[#1A2F5A] hover:border-[#C5A059]/40 hover:bg-[#0F2042]/80 transition-all block group"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                      <span>2. Strong&apos;s Lexicon Engine</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#C5A059] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Explore Greek &amp; Hebrew lemmas, transliteration, and original meanings.
                    </p>
                  </Link>

                  <Link
                    href="/study/philippians/1?tab=apply"
                    className="p-3 rounded-2xl bg-[#050B14]/80 border border-[#1A2F5A] hover:border-[#C5A059]/40 hover:bg-[#0F2042]/80 transition-all block group"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                      <span>3. SPACEPETS Journal</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#C5A059] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      9 diagnostic lenses to translate doctrine into personal life action.
                    </p>
                  </Link>
                </div>
              </div>

              <Link
                href="/notebook"
                className="w-full text-center py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 hover:text-white border border-white/10 transition-colors"
              >
                Open My Studies Notebook &rarr;
              </Link>
            </div>
          </div>

          {/* Scripture Library & Book Navigator */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                  <Library className="w-5 h-5 text-[#C5A059]" />
                  <span>Scripture Library &amp; Classification</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Browse by Biblical Genre, Literary Mode, and inductive reading guidelines.
                </p>
              </div>

              {/* Filters & Search */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search books, genres..."
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-[#0A192F] border border-[#1A2F5A] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="flex items-center p-0.5 rounded-xl bg-[#0A192F] border border-[#1A2F5A] text-xs font-semibold">
                  {(["ALL", "NT", "OT"] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedFilter(filter)}
                      className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                        selectedFilter === filter
                          ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F]"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {filter === "ALL" ? "All" : filter === "NT" ? "New Testament" : "Old Testament"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Book Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredBooks.map((book) => (
                <div
                  key={book.slug}
                  className="rounded-2xl glass-panel bg-[#0A192F]/80 border border-[#1A2F5A] hover:border-[#C5A059]/40 p-5 sm:p-6 transition-all hover:shadow-xl hover:bg-[#0A192F]/95 flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-[#C5A059]">
                        {book.testament === "NT" ? "New Testament" : "Old Testament"} • {book.chaptersCount} Chs
                      </span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${book.genreBg} ${book.genreColor} border ${book.genreBorder}`}>
                        {book.genre.split("/")[0].trim()}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-[#F3E5AB] transition-colors">
                        {book.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {book.purpose}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-[#050B14]/60 border border-[#1A2F5A]/60 text-[11px] text-slate-300">
                      <span className="font-bold text-[#E5C378] block mb-0.5">Inductive Reading Tip:</span>
                      <p className="line-clamp-2 text-slate-300">{book.readingTip}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-[#1A2F5A]">
                    <Link
                      href={`/books/${book.slug}`}
                      className="text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1"
                    >
                      <span>Book Overview</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href={`/study/${book.slug}/1`}
                      className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#C5A059] to-[#D4AF37] hover:brightness-110 text-[#0A192F] text-xs font-bold transition-all shadow-sm"
                    >
                      Study Ch 1
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
