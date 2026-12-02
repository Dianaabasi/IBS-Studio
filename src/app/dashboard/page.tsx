"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { BOOKS_CATALOG } from "@/lib/bible-data/books-catalog";
import { getLocalUserStudies, UserStudyNote } from "@/lib/storage/user-studies";
import {
  BookOpen,
  ArrowRight,
  Sparkles,
  Flame,
  Clock,
  Search,
  ChevronRight,
  Tag,
  BookmarkCheck,
  Check,
  Library,
} from "lucide-react";

const WEEKLY_STUDY_DATA = [
  { day: "Mon", minutes: 35, verses: 12, height: "45%", active: false },
  { day: "Tue", minutes: 55, verses: 24, height: "70%", active: false },
  { day: "Wed", minutes: 25, verses: 10, height: "35%", active: false },
  { day: "Thu", minutes: 85, verses: 42, height: "100%", active: true },
  { day: "Fri", minutes: 40, verses: 18, height: "55%", active: false },
  { day: "Sat", minutes: 20, verses: 8, height: "30%", active: false },
  { day: "Sun", minutes: 60, verses: 30, height: "78%", active: false },
];

const SPACEPETS_ITEMS = [
  { letter: "S", title: "Sin to confess", example: "Self-sufficiency before prayer (Phil 1:4)" },
  { letter: "P", title: "Promise to claim", example: "God will complete the good work (Phil 1:6)", highlighted: true },
  { letter: "A", title: "Attitude to adjust", example: "Abound in love with discernment (Phil 1:9)" },
  { letter: "C", title: "Command to obey", example: "Approve what is excellent (Phil 1:10)" },
  { letter: "E", title: "Example to follow", example: "Paul's rejoicing in chains (Phil 1:18)" },
  { letter: "P", title: "Prayer to echo", example: "For righteous fruits to God's glory (Phil 1:11)" },
  { letter: "E", title: "Error to avoid", example: "Preaching from envy or rivalry (Phil 1:15)" },
  { letter: "T", title: "Truth to believe", example: "For to me to live is Christ (Phil 1:21)" },
  { letter: "S", title: "Something to praise", example: "God's faithful covenant defense (Phil 1:7)" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [greeting, setGreeting] = useState("Good morning");
  const [selectedFilter, setSelectedFilter] = useState<"ALL" | "OT" | "NT">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [studies, setStudies] = useState<UserStudyNote[]>([]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting(t("dashboard.greetingMorning", "Good morning"));
    else if (hour < 18) setGreeting(t("dashboard.greetingAfternoon", "Good afternoon"));
    else setGreeting(t("dashboard.greetingEvening", "Good evening"));

    setStudies(getLocalUserStudies(user?.uid));
  }, [user, t]);

  const rawName = user?.displayName || user?.email?.split("@")[0] || "Berean";
  const firstName = rawName.split(" ")[0];

  const activeStudy = studies[0] || {
    bookSlug: "philippians",
    bookName: "Philippians",
    chapterNumber: 1,
    status: "in-progress",
    keyTakeaway: "He who began a good work in you will complete it until the day of Jesus Christ.",
  };

  const totalVerses = 1450 + studies.length * 30;
  const totalNotes = studies.length;
  const activeSpacepetsCount = studies.reduce((acc, s) => {
    return acc + Object.keys(s.spacepetsAnswers || {}).length;
  }, 3);

  const filteredBooks = BOOKS_CATALOG.filter((b) => {
    const matchesFilter =
      selectedFilter === "ALL" || b.testament === selectedFilter;
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.genre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <AppLayout>
      <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto pb-12">
        {/* 1. TOP HEADER: Greeting + Resume CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#0F2042] tracking-tight">
              {greeting},{" "}
              <span className="italic font-semibold text-[#855E1B]">
                {firstName}.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
              {t(
                "dashboard.subtitle",
                "Track your inductive study journey across all 66 books of Scripture."
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/study/${activeStudy.bookSlug}/${activeStudy.chapterNumber}`}
              className="min-h-[44px] inline-flex items-center gap-2 ps-5 pe-4 py-2.5 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white font-semibold text-xs shadow-sm transition-[background-color,transform] duration-150 ease-out active:scale-[0.96]"
            >
              <Sparkles className="w-4 h-4 text-[#F3E5AB]" />
              <span>{t("dashboard.resumeStudio", "Resume Studio")}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#F3E5AB]" />
            </Link>
          </div>
        </div>

        {/* 2. TOP STAT CARDS: Unified Light Cards with Tinted Icon Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Verses Observed */}
          <div className="rounded-2xl p-5 sm:p-6 surface-card flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">
                {t("dashboard.versesObserved", "Verses Observed")}
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F2042] tracking-tight tabular-nums">
                {totalVerses.toLocaleString()}
              </div>
              <span className="text-[11px] font-semibold text-emerald-800 mt-1 block">
                {t("dashboard.versesObservedSub", "+18% this month")}
              </span>
            </div>
          </div>

          {/* Card 2: Active Study */}
          <div className="rounded-2xl p-5 sm:p-6 surface-card flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">
                {t("dashboard.activeStudy", "Active Study")}
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/40 flex items-center justify-center text-[#855E1B]">
                <BookmarkCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2042] tracking-tight truncate">
                {activeStudy.bookName} {activeStudy.chapterNumber}
              </div>
              <span className="text-[11px] font-semibold text-[#855E1B] mt-1 block">
                {activeStudy.status === "completed" ? "Completed" : "Observation Phase"}
              </span>
            </div>
          </div>

          {/* Card 3: Time Studied */}
          <div className="rounded-2xl p-5 sm:p-6 surface-card flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">
                {t("dashboard.studyTime", "Time Studied")}
              </span>
              <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F2042] tracking-tight tabular-nums">
                {150 + totalNotes * 25} min
              </div>
              <span className="text-[11px] font-semibold text-sky-800 mt-1 block">
                {totalNotes} {totalNotes === 1 ? "Study Note" : "Study Notes"} Saved
              </span>
            </div>
          </div>

          {/* Card 4: Day Streak */}
          <div className="rounded-2xl p-5 sm:p-6 surface-card flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">
                {t("dashboard.studyStreak", "Day Streak")}
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800">
                <Flame className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-3">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#0F2042] tracking-tight tabular-nums">
                12 Days
              </div>
              <span className="text-[11px] font-semibold text-amber-800 mt-1 block">
                {t("dashboard.studyStreakSub", "Best: 21 days")}
              </span>
            </div>
          </div>
        </div>

        {/* 3. MIDDLE ROW: 7-Day Chart (Left) + Current Focus (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Card: 7-Day Inductive Study Volume Chart */}
          <div className="lg:col-span-7 rounded-3xl surface-elevated p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F2042] tracking-tight">
                {t("dashboard.chartTitle", "Your Inductive Study Week")}
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {t(
                  "dashboard.chartSubtitle",
                  "Daily Scripture reading & inductive observation minutes"
                )}
              </p>
            </div>

            {/* Bar Chart Visualization */}
            <div className="py-8 sm:py-10">
              <div className="h-48 flex items-end justify-between gap-2.5 sm:gap-4 px-1 sm:px-3">
                {WEEKLY_STUDY_DATA.map((item) => (
                  <button
                    key={item.day}
                    type="button"
                    aria-label={`${item.day}: ${item.minutes} minutes, ${item.verses} verses observed`}
                    className="flex-1 flex flex-col items-center gap-3 h-full justify-end group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042] rounded-xl"
                  >
                    {/* Tooltip on hover or keyboard focus */}
                    <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 text-[10px] font-semibold bg-[#0F2042] px-2 py-1 rounded-md text-white select-none pointer-events-none whitespace-nowrap shadow-xs tabular-nums">
                      {item.verses}v ({item.minutes}m)
                    </span>

                    {/* Bar */}
                    <span
                      style={{ height: item.height }}
                      className={`w-full rounded-xl transition-colors duration-150 block ${
                        item.active
                          ? "bg-[#0F2042] ring-2 ring-[#C5A059]/60"
                          : "bg-[#EAE3D5] group-hover:bg-[#D6CFC2]"
                      }`}
                    />

                    {/* Day Label */}
                    <span
                      className={`text-xs font-semibold ${
                        item.active ? "text-[#0F2042] font-bold" : "text-[#64748B]"
                      }`}
                    >
                      {item.day}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-black/8 text-xs text-[#475569]">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#0F2042]" />
                Peak study day: Thursday (85 mins observed)
              </span>
              <Link
                href="/notebook"
                className="text-xs font-semibold text-[#855E1B] hover:text-[#0F2042] hover:underline flex items-center gap-1 transition-colors duration-150"
              >
                <span>View All Notes</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Card: Current Inductive Focus & SPACEPETS */}
          <div className="lg:col-span-5 rounded-3xl surface-elevated p-6 sm:p-7 flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F2042] tracking-tight">
                  {t("dashboard.activeCardTitle", "Current Study Focus")}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 shrink-0">
                  Philippians 1:3–6
                </span>
              </div>

              {/* Scripture Excerpt */}
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-black/8">
                <p className="text-xs sm:text-sm scripture-text text-[#161B26] italic leading-relaxed">
                  &ldquo;He who began a good work in you will complete it until the day of Jesus Christ.&rdquo;
                </p>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>Author: Paul • c. AD 61</span>
                  <span className="text-[#855E1B] font-semibold">ESV / WEB</span>
                </div>
              </div>

              {/* SPACEPETS Points Tracker */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F2042] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#855E1B]" />
                    <span>SPACEPETS Inductive Applications</span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-[#855E1B] tabular-nums">
                    {activeSpacepetsCount} Applied
                  </span>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto overscroll-contain pr-1">
                  {SPACEPETS_ITEMS.slice(0, 4).map((item) => (
                    <div
                      key={item.letter + item.title}
                      className={`p-2.5 rounded-xl text-xs flex items-center justify-between gap-2 border ${
                        item.highlighted
                          ? "bg-[#FAF5E4] border-[#C5A059]/45 text-[#0F2042] font-medium"
                          : "bg-[#FAF7F2] border-black/6 text-[#475569]"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="w-5 h-5 rounded-md bg-white border border-[#C5A059]/35 text-[#855E1B] font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                          {item.letter}
                        </span>
                        <span className="truncate text-[11px]">{item.example}</span>
                      </div>
                      {item.highlighted && (
                        <Check className="w-3.5 h-3.5 text-[#855E1B] shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Launch Studio Action */}
            <div className="pt-2">
              <Link
                href={`/study/${activeStudy.bookSlug}/${activeStudy.chapterNumber}`}
                className="w-full min-h-[44px] py-3 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white font-semibold text-xs shadow-sm flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#F3E5AB]" />
                <span>{t("dashboard.openStudio", "Open in Studio")}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 4. BOTTOM SECTION: Scripture Library Explorer (66 Books) */}
        <div className="rounded-3xl surface-elevated p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Library className="w-5 h-5 text-[#855E1B]" />
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F2042] tracking-tight">
                  {t("dashboard.scriptureLibrary", "Scripture Library (66 Books)")}
                </h2>
              </div>
              <p className="text-xs text-[#475569] mt-0.5">
                {t(
                  "dashboard.scriptureLibrarySub",
                  "Select any biblical book to begin observation, cross-referencing, and hermeneutical study."
                )}
              </p>
            </div>

            <Link
              href="/bible"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#855E1B] hover:text-[#0F2042] hover:underline transition-colors duration-150"
            >
              <span>Explore Entire Bible Reader</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Search & Testament Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1 w-full">
              <label htmlFor="dashboard-book-search" className="sr-only">
                Search Bible books
              </label>
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                id="dashboard-book-search"
                type="search"
                placeholder="Search Bible books by name, genre, or author (e.g. Genesis, Romans, Paul)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] transition-colors"
              />
            </div>

            {/* Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter by testament"
              className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-black/8 shrink-0 overflow-x-auto"
            >
              {(["ALL", "OT", "NT"] as const).map((filter) => {
                const isActive = selectedFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedFilter(filter)}
                    className={`relative min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-150 cursor-pointer shrink-0 ${
                      isActive ? "text-white" : "text-[#475569] hover:text-[#0F2042]"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="dashboard-testament-pill"
                        className="absolute inset-0 bg-[#0F2042] rounded-lg shadow-xs"
                        transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                      />
                    )}
                    <span className="relative z-10 tabular-nums">
                      {filter === "ALL"
                        ? `${t("common.all", "All")} (66)`
                        : filter === "OT"
                        ? `${t("common.ot", "Old Testament")} (39)`
                        : `${t("common.nt", "New Testament")} (27)`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Books Grid */}
          {filteredBooks.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF7F2] border border-black/8 p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#0F2042]">
                No books match &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-xs text-[#475569]">
                Try searching for another book title, author, or literary genre, or reset your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedFilter("ALL");
                }}
                className="mt-2 inline-flex items-center px-4 py-2 rounded-xl bg-white border border-black/10 text-xs font-semibold text-[#0F2042] hover:bg-[#F3EFE6] transition-colors cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBooks.slice(0, 9).map((book) => (
                <div
                  key={book.slug}
                  className="rounded-2xl bg-[#FAF7F2] border border-black/8 hover:border-[#C5A059]/50 hover:bg-white p-5 transition-[background-color,border-color,box-shadow] duration-150 ease-out hover:shadow-sm flex flex-col justify-between group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-semibold text-[#855E1B] tabular-nums">
                        {book.testament === "NT" ? "New Testament" : "Old Testament"} • {book.chaptersCount} Chs
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${book.genreBg} ${book.genreColor} border ${book.genreBorder}`}
                      >
                        {book.genre.split("/")[0].trim()}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#0F2042] group-hover:text-[#855E1B] transition-colors duration-150">
                        {book.name}
                      </h3>
                      <p className="text-xs text-[#475569] mt-1 line-clamp-2 leading-relaxed">
                        {book.purpose}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-black/8 text-[11px] text-[#475569]">
                      <span className="font-bold text-[#0F2042] block mb-0.5">
                        Inductive Reading Rule:
                      </span>
                      <p className="line-clamp-2">{book.readingTip}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-black/8">
                    <Link
                      href={`/books/${book.slug}`}
                      className="min-h-[36px] text-xs font-semibold text-[#475569] hover:text-[#0F2042] flex items-center gap-1 transition-colors duration-150"
                    >
                      <span>Overview</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href={`/study/${book.slug}/1`}
                      className="min-h-[36px] inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-white text-xs font-semibold transition-[background-color,transform] duration-150 ease-out active:scale-[0.96] shadow-xs"
                    >
                      Study Ch 1
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredBooks.length > 9 && (
            <div className="text-center pt-2">
              <Link
                href="/bible"
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EFE6] text-[#0F2042] border border-black/10 text-xs font-semibold transition-[background-color,transform] duration-150 ease-out active:scale-[0.96]"
              >
                <span>View all {filteredBooks.length} books in the Bible Reader</span>
                <ChevronRight className="w-4 h-4 text-[#855E1B]" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
