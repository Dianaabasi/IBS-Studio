"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useStudies } from "@/hooks/useStudies";
import { computeStudyStats } from "@/lib/stats/study-stats";
import {
  ArrowRightIcon,
  BookOpenIcon,
  BookmarkCheckIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  FlameIcon,
  RefreshIcon,
  SparklesIcon,
  AlertCircleIcon,
  CalendarDaysIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";

interface DailyVerseData {
  reference: string;
  text: string;
  translation: string;
  bookSlug: string;
  chapterNumber: number;
}

function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { studies, loading: studiesLoading, error: studiesError, retry } = useStudies();

  const [greeting, setGreeting] = useState("Good morning");
  const [dailyVerse, setDailyVerse] = useState<DailyVerseData | null>(null);
  const [verseLoading, setVerseLoading] = useState(true);
  const [verseError, setVerseError] = useState(false);
  const [selectedActivityDayKey, setSelectedActivityDayKey] = useState<string | null>(null);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting(t("dashboard.greetingMorning", "Good morning"));
    else if (hour < 18) setGreeting(t("dashboard.greetingAfternoon", "Good afternoon"));
    else setGreeting(t("dashboard.greetingEvening", "Good evening"));
  }, [t]);

  const fetchDailyVerse = useCallback(async () => {
    setVerseLoading(true);
    setVerseError(false);
    try {
      const res = await fetch("/api/daily-verse", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load daily verse");
      const data = (await res.json()) as DailyVerseData;
      setDailyVerse(data);
    } catch {
      setVerseError(true);
    } finally {
      setVerseLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDailyVerse();
  }, [fetchDailyVerse]);

  const rawName = user?.displayName || user?.email?.split("@")[0] || "Friend";
  const firstName = rawName.split(" ")[0];

  const stats = useMemo(() => computeStudyStats(studies), [studies]);
  const latestStudy = studies[0] || null;
  const recentStudies = studies.slice(0, 3);
  const maxWeeklyCount = useMemo(
    () => Math.max(1, ...stats.weeklyActivity.map((d) => d.count)),
    [stats.weeklyActivity]
  );

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-12">
        {/* 1. GREETING */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#0F2042] tracking-tight">
            {greeting},{" "}
            <span className="italic text-[#855E1B]">{firstName}.</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
            {t("dashboard.subtitle", "What would you like to study in Scripture today?")}
          </p>
        </motion.div>

        {/* 2. DAILY VERSE */}
        <section aria-label="Verse of the Day">
          {verseLoading ? (
            <div className="rounded-2xl surface-card p-5 sm:p-6 animate-pulse space-y-3">
              <div className="h-4 w-28 rounded bg-[#EAE3D5]" />
              <div className="h-5 w-full rounded bg-[#EAE3D5]/75" />
              <div className="h-4 w-48 rounded bg-[#EAE3D5]/75" />
            </div>
          ) : verseError || !dailyVerse ? (
            <div className="rounded-2xl surface-card p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-[#475569]">
                <AlertCircleIcon className="w-4 h-4 text-[#855E1B] shrink-0" />
                <span>Couldn&apos;t load today&apos;s verse.</span>
              </div>
              <Button
                variant="soft"
                size="sm"
                onClick={() => void fetchDailyVerse()}
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Retry</span>
              </Button>
            </div>
          ) : (
            <div className="rounded-2xl surface-card border-l-4 border-l-[#C5A059] p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35">
                  <SparklesIcon className="w-3 h-3 text-[#9E7324]" />
                  <span>Verse of the Day</span>
                </span>
                <span className="text-[11px] font-medium text-[#64748B]">
                  {dailyVerse.translation}
                </span>
              </div>

              <blockquote className="scripture-text text-base sm:text-lg text-[#161B26] leading-relaxed">
                &ldquo;{dailyVerse.text}&rdquo;
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs font-bold text-[#0F2042]">
                  — {dailyVerse.reference}
                </span>
                <Link
                  href={`/study/${dailyVerse.bookSlug}/${dailyVerse.chapterNumber}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#855E1B] hover:text-[#0F2042] transition-colors"
                >
                  <span>Study this chapter</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* 3. CONTINUE WHERE YOU LEFT OFF (HERO CARD) */}
        <section aria-label="Continue studying">
          {studiesLoading ? (
            <div className="rounded-3xl surface-elevated p-6 sm:p-8 animate-pulse space-y-4">
              <div className="h-4 w-40 rounded bg-[#EAE3D5]" />
              <div className="h-8 w-56 rounded-xl bg-[#EAE3D5]" />
              <div className="h-4 w-3/4 rounded bg-[#EAE3D5]/75" />
              <div className="h-11 w-40 rounded-xl bg-[#EAE3D5]" />
            </div>
          ) : studiesError ? (
            <div className="rounded-3xl surface-elevated p-6 sm:p-8 border border-rose-200 bg-rose-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircleIcon className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-bold text-[#0F2042]">
                    Couldn&apos;t load your studies
                  </h2>
                  <p className="text-xs text-[#475569] mt-0.5">{studiesError}</p>
                </div>
              </div>
              <Button
                variant="primary"
                size="md"
                onClick={retry}
                className="shrink-0"
              >
                <RefreshIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                <span>Retry</span>
              </Button>
            </div>
          ) : latestStudy ? (
            <div className="rounded-3xl surface-elevated p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#855E1B]">
                  Continue Where You Left Off
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      latestStudy.status === "completed"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {latestStudy.status === "completed" ? "Completed" : "In Progress"}
                  </span>
                  <span className="text-xs text-[#64748B]">
                    {formatRelativeTime(latestStudy.updatedAt)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F2042]">
                  {latestStudy.bookName} {latestStudy.chapterNumber}
                </h2>
                <p className="text-xs font-medium text-[#64748B]">
                  {latestStudy.mode === "guided"
                    ? "Step-by-Step Guided Study"
                    : "Full Exegetical Analysis"}
                </p>
                {latestStudy.keyTakeaway && (
                  <p className="text-sm text-[#475569] italic bg-[#FAF7F2] p-3.5 rounded-xl border border-black/8 mt-2">
                    &ldquo;{latestStudy.keyTakeaway}&rdquo;
                  </p>
                )}
              </div>

              <div>
                <Button
                  href={`/study/${latestStudy.bookSlug}/${latestStudy.chapterNumber}`}
                  variant="primary"
                  size="md"
                  hasTrailingIcon
                >
                  <span>Resume Study</span>
                  <ArrowRightIcon className="w-4 h-4 text-[#F3E5AB]" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl surface-elevated p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#855E1B]">
                  Begin Your Study
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#0F2042]">
                  Start your first inductive study
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Open any book in the Bible Reader or step into our guided Philippians 1 study to save observations, Strong&apos;s notes, and SPACEPETS takeaways.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <Button href="/bible" variant="primary" size="md">
                  <BookOpenIcon className="w-4 h-4 text-[#F3E5AB]" />
                  <span>Open Bible Reader</span>
                </Button>
                <Button
                  href="/study/philippians/1"
                  variant="outline"
                  size="md"
                  hasTrailingIcon
                >
                  <span>Try Philippians 1</span>
                  <ArrowRightIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                </Button>
              </div>
            </div>
          )}
        </section>

        {/* 4. THREE REAL COMPUTED STAT TILES */}
        <section aria-label="Study progress summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Streak */}
          <div className="rounded-2xl surface-card p-5 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">Study Streak</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800">
                <FlameIcon className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-2">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2042] tabular-nums">
                {stats.streakDays} {stats.streakDays === 1 ? "day" : "days"}
              </div>
              <span className="text-[11px] font-medium text-[#64748B] mt-0.5 block">
                {stats.streakDays > 0
                  ? "Consecutive days active"
                  : "Start a study to begin your streak"}
              </span>
            </div>
          </div>

          {/* Chapters Completed */}
          <div className="rounded-2xl surface-card p-5 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">Chapters Completed</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <CheckCircleIcon className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-2">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2042] tabular-nums">
                {stats.completedCount}
              </div>
              <span className="text-[11px] font-medium text-[#64748B] mt-0.5 block tabular-nums">
                {stats.inProgressCount} in progress
              </span>
            </div>
          </div>

          {/* SPACEPETS Applied */}
          <div className="rounded-2xl surface-card p-5 flex flex-col justify-between min-h-[124px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#475569]">SPACEPETS Applied</span>
              <div className="w-8 h-8 rounded-lg bg-[#FAF5E4] border border-[#C5A059]/40 flex items-center justify-center text-[#855E1B]">
                <BookmarkCheckIcon className="w-4 h-4" />
              </div>
            </div>
            <div className="pt-2">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2042] tabular-nums">
                {stats.totalSpacepetsApplied}
              </div>
              <span className="text-[11px] font-medium text-[#64748B] mt-0.5 block">
                Personal application notes
              </span>
            </div>
          </div>
        </section>

        {/* 5. REAL 7-DAY STUDY ACTIVITY STRIP */}
        <section
          aria-label="7-day study activity"
          className="rounded-2xl surface-card p-4 sm:p-6 space-y-4 overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarDaysIcon className="w-4 h-4 text-[#855E1B]" />
              <h2 className="text-sm font-bold text-[#0F2042]">
                Last 7 Days Activity
              </h2>
            </div>
            {(() => {
              const selectedDay = stats.weeklyActivity.find(
                (d) => d.dateKey === selectedActivityDayKey
              );
              if (selectedDay) {
                return (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 tabular-nums">
                    {selectedDay.dayLabel}: {selectedDay.count}{" "}
                    {selectedDay.count === 1 ? "study" : "studies"}
                  </span>
                );
              }
              return (
                <span className="text-xs text-[#64748B]">
                  Study sessions recorded per day
                </span>
              );
            })()}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-4 pt-3 sm:pt-6">
            {stats.weeklyActivity.map((day) => {
              const heightPercent =
                day.count === 0
                  ? 12
                  : Math.max(24, Math.round((day.count / maxWeeklyCount) * 100));
              const isSelected = selectedActivityDayKey === day.dateKey;

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedActivityDayKey((prev) =>
                      prev === day.dateKey ? null : day.dateKey
                    )
                  }
                  aria-label={`${day.dayLabel} (${day.dateKey}): ${day.count} ${
                    day.count === 1 ? "study" : "studies"
                  }`}
                  className="relative min-w-0 flex flex-col items-center gap-1.5 sm:gap-2 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2042] rounded-lg py-1"
                >
                  {/* Desktop hover/focus tooltip (out of flow so it never widens the column) */}
                  <span className="hidden sm:inline-block opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-semibold bg-[#0F2042] text-white px-2 py-0.5 rounded whitespace-nowrap pointer-events-none tabular-nums z-10 shadow-xs">
                    {day.count} {day.count === 1 ? "study" : "studies"}
                  </span>

                  {/* Mobile always-visible compact count */}
                  <span className="sm:hidden text-[10px] font-bold text-[#64748B] tabular-nums leading-none">
                    {day.count}
                  </span>

                  {/* Bar track with fixed height so percentage scales cleanly */}
                  <div className="h-20 sm:h-24 w-full flex items-end justify-center">
                    <span
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full max-w-[36px] sm:max-w-[44px] rounded-md sm:rounded-lg transition-colors duration-150 block ${
                        day.count === 0
                          ? "bg-[#EAE3D5]/70"
                          : day.isToday
                          ? "bg-[#0F2042] ring-2 ring-[#C5A059]/60"
                          : "bg-[#9E7324] group-hover:bg-[#855E1B]"
                      } ${isSelected ? "ring-2 ring-[#0F2042]" : ""}`}
                    />
                  </div>

                  <span
                    className={`text-[10px] sm:text-[11px] font-semibold truncate max-w-full ${
                      day.isToday || isSelected
                        ? "text-[#0F2042] font-bold"
                        : "text-[#64748B]"
                    }`}
                  >
                    {day.dayLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 6. RECENT STUDIES (UP TO 3) */}
        <section aria-label="Recent studies" className="rounded-2xl surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0F2042]">Recent Studies</h2>
            <Link
              href="/notebook"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#855E1B] hover:text-[#0F2042] transition-colors"
            >
              <span>View all in Notebook</span>
              <ChevronRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          {studiesLoading ? (
            <div className="space-y-2.5 animate-pulse">
              {[0, 1].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-[#FAF7F2]" />
              ))}
            </div>
          ) : recentStudies.length === 0 ? (
            <p className="text-xs text-[#64748B] py-2">
              Your recent chapter studies will appear here as soon as you save notes in Study Studio or the Bible Reader.
            </p>
          ) : (
            <div className="space-y-2">
              {recentStudies.map((study) => (
                <Link
                  key={study.id}
                  href={`/study/${study.bookSlug}/${study.chapterNumber}`}
                  className="min-h-[52px] flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3EFE6] border border-black/6 transition-colors duration-150 group"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-[#0F2042] group-hover:text-[#855E1B] transition-colors">
                        {study.bookName} {study.chapterNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          study.status === "completed"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {study.status === "completed" ? "Completed" : "In Progress"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      {study.mode === "guided" ? "Guided Study" : "Full Analysis"} •{" "}
                      {formatRelativeTime(study.updatedAt)}
                    </p>
                  </div>

                  <ChevronRightIcon className="w-4 h-4 text-[#64748B] group-hover:text-[#0F2042] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
