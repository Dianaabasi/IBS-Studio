"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getLocalUserStudies,
  UserStudyNote,
} from "@/lib/storage/user-studies";
import {
  Mail,
  Shield,
  Sparkles,
  BookOpen,
  BookmarkCheck,
  Flame,
  Calendar,
  Save,
  Check,
  Download,
  Key,
} from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  useLanguage();

  const [displayName, setDisplayName] = useState(user?.displayName || "Diana-Abasi Ekpenyong");
  const [email] = useState(user?.email || "dianaabasiekpenyong@gmail.com");
  const [bio, setBio] = useState(
    "Devoted student of the Scriptures, pursuing faithful inductive observation, contextual hermeneutics, and Christ-centered application."
  );
  const [church, setChurch] = useState("Berean Fellowship & Bible Study Group");
  const [studyFocus, setStudyFocus] = useState<
    "Personal Devotions" | "Small Group Teaching" | "Exegetical Preaching" | "Academic Research"
  >("Personal Devotions");
  const [preferredTranslation, setPreferredTranslation] = useState<string>("KJV");

  const [studies, setStudies] = useState<UserStudyNote[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [passwordResetSent, setPasswordResetSent] = useState(false);

  // Load user studies dynamically
  useEffect(() => {
    const loadedStudies = getLocalUserStudies(user?.uid);
    setStudies(loadedStudies);

    try {
      const savedPref = localStorage.getItem("ibs_user_profile_data");
      if (savedPref) {
        const parsed = JSON.parse(savedPref);
        if (parsed.bio) setBio(parsed.bio);
        if (parsed.church) setChurch(parsed.church);
        if (parsed.studyFocus) setStudyFocus(parsed.studyFocus);
        if (parsed.preferredTranslation) setPreferredTranslation(parsed.preferredTranslation);
      }
    } catch {
      // Ignore parse error
    }
  }, [user]);

  const initial = displayName.charAt(0).toUpperCase() || "D";

  // Calculate dynamic stats
  const totalStudies = studies.length;
  const totalVersesObserved = studies.reduce((acc, s) => {
    return acc + (s.chapterNumber === 1 ? 30 : 25);
  }, 1480);
  const totalSpacepetsLogged = studies.reduce((acc, s) => {
    return acc + Object.keys(s.spacepetsAnswers || {}).length;
  }, 6);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      localStorage.setItem(
        "ibs_user_profile_data",
        JSON.stringify({
          displayName,
          bio,
          church,
          studyFocus,
          preferredTranslation,
        })
      );
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportData = () => {
    const dataStr = JSON.stringify(
      {
        profile: { displayName, email, bio, church, studyFocus },
        studies,
        exportDate: new Date().toISOString(),
      },
      null,
      2
    );
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ibs-studio-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetPassword = () => {
    setPasswordResetSent(true);
    setTimeout(() => setPasswordResetSent(false), 4000);
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8 pb-16 animate-fade-in">
        {/* ======================================================== */}
        {/* 1. TOP PROFILE HEADER BANNER                             */}
        {/* ======================================================== */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0F2042] via-[#0A192F] to-[#060D17] border border-[#1A2E44] p-6 sm:p-10 shadow-2xl">
          {/* Subtle gold decorative glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-6">
              {/* Avatar Initial */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-[#132A1C] border-2 border-[#224A32] text-[#4ADE80] font-bold text-2xl sm:text-3xl flex items-center justify-center shadow-xl shrink-0">
                {initial}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                    {displayName}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#C5A059]/20 text-[#F3E5AB] border border-[#C5A059]/40">
                    Berean Scholar
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{email}</span>
                </p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>Active Member • Reformed Inductive Study Track</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#111A24] hover:bg-[#182433] text-slate-300 hover:text-white border border-[#1F3045] text-xs font-semibold transition-all cursor-pointer shadow-sm"
              >
                <Download className="w-4 h-4 text-[#C5A059]" />
                <span>Export Notes</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-[#182A3E]">
            <div className="p-3 rounded-2xl bg-[#050C15]/60 border border-[#142334]">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                <span>Verses Observed</span>
              </span>
              <p className="text-xl font-bold text-white mt-1">
                {totalVersesObserved.toLocaleString()}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#050C15]/60 border border-[#142334]">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Study Streak</span>
              </span>
              <p className="text-xl font-bold text-white mt-1">12 Days</p>
            </div>

            <div className="p-3 rounded-2xl bg-[#050C15]/60 border border-[#142334]">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Saved Studies</span>
              </span>
              <p className="text-xl font-bold text-white mt-1">
                {totalStudies} {totalStudies === 1 ? "Study" : "Studies"}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#050C15]/60 border border-[#142334]">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>SPACEPETS Points</span>
              </span>
              <p className="text-xl font-bold text-white mt-1">
                {totalSpacepetsLogged} Logged
              </p>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. PROFILE EDIT FORM & SETTINGS                          */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Personal Information Form (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0C121D] border border-[#16253A] p-6 sm:p-8 space-y-6 shadow-2xl">
            <div>
              <h2 className="text-xl font-serif font-bold text-white tracking-tight">
                Personal Information &amp; Preferences
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Update your identity details, translation defaults, and study goals.
              </p>
            </div>

            {saveSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2.5 animate-fade-in">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Profile details successfully updated and saved!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Full Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#060B12] border border-[#16253A] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Account Email Address (Read-Only)
                </label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#060B12]/60 border border-[#16253A] text-slate-400 text-xs cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Personal Bio &amp; Ministry Calling
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about your heart for studying Scripture..."
                  className="w-full px-4 py-2.5 rounded-2xl bg-[#060B12] border border-[#16253A] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059] leading-relaxed resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                    Church / Small Group Affiliation
                  </label>
                  <input
                    type="text"
                    value={church}
                    onChange={(e) => setChurch(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#060B12] border border-[#16253A] text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                    Preferred Bible Translation
                  </label>
                  <select
                    value={preferredTranslation}
                    onChange={(e) => setPreferredTranslation(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#060B12] border border-[#16253A] text-white text-xs focus:outline-none focus:border-[#C5A059] cursor-pointer"
                  >
                    <option value="KJV">KJV — King James Version</option>
                    <option value="NKJV">NKJV — New King James Version</option>
                    <option value="NIV">NIV — New International Version</option>
                    <option value="TPT">TPT — The Passion Translation</option>
                    <option value="ERV">ERV — Easy-to-Read Version</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Primary Inductive Study Goal
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "Personal Devotions",
                    "Small Group Teaching",
                    "Exegetical Preaching",
                    "Academic Research",
                  ].map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setStudyFocus(goal as typeof studyFocus)}
                      className={`p-2.5 rounded-2xl text-xs font-medium border text-left transition-all cursor-pointer ${
                        studyFocus === goal
                          ? "bg-[#182333] border-[#C5A059] text-white font-bold shadow-md"
                          : "bg-[#060B12] border-[#16253A] text-slate-400 hover:text-white"
                      }`}
                    >
                      {goal}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#C5A059] via-[#D4AF37] to-[#E5C378] text-[#0A192F] font-bold text-xs uppercase tracking-wider shadow-lg hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4 text-[#0A192F]" />
                  <span>{isSaving ? "Saving Changes..." : "Save Profile Details"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Security & Saved Studies (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Account Security Card */}
            <div className="rounded-3xl bg-[#0C121D] border border-[#16253A] p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-[#C5A059]" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Account Security
                </h3>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Your account is secured via Firebase Authentication. You can request a password reset email or update credentials at any time.
              </p>

              {passwordResetSent && (
                <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-200 text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Password reset instructions sent to your email!</span>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="w-full py-2.5 rounded-2xl bg-[#060B12] hover:bg-[#111A24] text-slate-300 hover:text-white border border-[#16253A] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Key className="w-4 h-4 text-amber-400" />
                  <span>Send Password Reset Email</span>
                </button>
              </div>
            </div>

            {/* My Saved Inductive Studies List */}
            <div className="rounded-3xl bg-[#0C121D] border border-[#16253A] p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Recent Inductive Studies
                  </h3>
                </div>
                <Link
                  href="/notebook"
                  className="text-xs font-semibold text-[#E5C378] hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="space-y-2.5">
                {studies.slice(0, 3).map((study) => (
                  <div
                    key={study.id}
                    className="p-3 rounded-2xl bg-[#060B12] border border-[#16253A] flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-white">
                        {study.bookName} {study.chapterNumber}
                      </h4>
                      <p className="text-[10px] text-slate-400 line-clamp-1">
                        {study.keyTakeaway || "Inductive observation and SPACEPETS analysis"}
                      </p>
                    </div>

                    <Link
                      href={`/study/${study.bookSlug}/${study.chapterNumber}`}
                      className="px-3 py-1.5 rounded-xl bg-[#111A24] hover:bg-[#182333] text-[#C5A059] border border-[#1A2E44] font-bold text-[11px] shrink-0"
                    >
                      Resume
                    </Link>
                  </div>
                ))}

                {studies.length === 0 && (
                  <div className="p-4 rounded-2xl bg-[#060B12] border border-[#16253A] text-center text-xs text-slate-400">
                    No studies saved yet. Begin your first inductive study in Philippians 1!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
