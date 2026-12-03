"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { sendPasswordResetEmail, updateProfile } from "firebase/auth";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { SUPPORTED_LANGUAGES, useLanguage } from "@/context/LanguageContext";
import { auth } from "@/lib/firebase/config";
import { useStudies } from "@/hooks/useStudies";
import { useChapterBookmarks } from "@/hooks/useChapterBookmarks";
import { computeStudyStats } from "@/lib/stats/study-stats";
import {
  SUPPORTED_TRANSLATIONS,
  normalizeTranslationId,
} from "@/lib/bible-data/translations";
import {
  AUDIO_VOICE_OPTIONS,
  DEFAULT_AUDIO_VOICE,
  type AudioVoiceId,
} from "@/lib/bible-data/audio-voices";
import { AUDIO_SPEED_STEPS } from "@/hooks/useBibleAudio";
import type { UserStudyNote } from "@/lib/storage/user-studies";
import {
  getUserProfilePrefs,
  saveUserProfilePrefs,
  type AudioSpeedOption,
  type ReaderFontFamily,
  type ReaderFontSize,
  type StudyFocusOption,
} from "@/lib/storage/profile-repo";
import {
  AlertCircleIcon,
  BookmarkCheckIcon,
  BookmarkIcon,
  BookOpenIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  DownloadIcon,
  FileTextIcon,
  FlameIcon,
  GlobeIcon,
  KeyIcon,
  LoaderIcon,
  LogOutIcon,
  MailIcon,
  PlayIcon,
  SaveIcon,
  ShieldCheckIcon,
  SquareIcon,
  TypeIcon,
  UserIcon,
  VolumeIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PillTabs } from "@/components/ui/PillTabs";

type SettingsTab = "profile" | "reading" | "account";

const STUDY_GOALS: {
  id: StudyFocusOption;
  label: string;
  description: string;
}[] = [
  {
    id: "Personal Devotions",
    label: "Personal Devotions",
    description: "Daily quiet time, prayerful observation, and heart application.",
  },
  {
    id: "Small Group Teaching",
    label: "Small Group Teaching",
    description: "Preparing discussion questions and shared group takeaways.",
  },
  {
    id: "Exegetical Preaching",
    label: "Exegetical Preaching",
    description: "Authorial intent, literary structure, and original-language depth.",
  },
  {
    id: "Academic Research",
    label: "Academic Research",
    description: "Historical-grammatical analysis and cross-book synthesis.",
  },
];

function exportStudiesMarkdown(studies: UserStudyNote[]) {
  const sections = studies.map((s) => {
    const spacepets = Object.entries(s.spacepetsAnswers || {})
      .filter(([, v]) => v?.applied)
      .map(([letter, v]) => `- **[${letter}]** ${v.note || "(Applied)"}`)
      .join("\n");

    return [
      `## ${s.bookName} ${s.chapterNumber} (${
        s.status === "completed" ? "Completed" : "In Progress"
      })`,
      `_Updated: ${new Date(s.updatedAt).toLocaleDateString()}_`,
      s.observations?.paraphrase
        ? `\n### Paraphrase\n${s.observations.paraphrase}`
        : "",
      s.observations?.facts ? `\n### Observations\n${s.observations.facts}` : "",
      s.interpretations?.authorIntent
        ? `\n### Authorial Intent\n${s.interpretations.authorIntent}`
        : "",
      s.interpretations?.wordStudyNotes
        ? `\n### Word Study\n${s.interpretations.wordStudyNotes}`
        : "",
      spacepets ? `\n### SPACEPETS Applications\n${spacepets}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const content =
    studies.length > 0
      ? `# IBS Studio — Personal Study Archive\n\n${sections.join("\n\n---\n\n")}\n`
      : `# IBS Studio — Personal Study Archive\n\nNo saved studies yet.\n`;

  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ibs-studies-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { studies, loading: studiesLoading } = useStudies();
  const { bookmarks, loading: bookmarksLoading } = useChapterBookmarks();

  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Loaded baseline snapshot for dirty checking
  const fallbackName = user?.displayName || user?.email?.split("@")[0] || "";
  const [savedSnapshot, setSavedSnapshot] = useState({
    displayName: fallbackName,
    church: "",
    studyFocus: "Personal Devotions" as StudyFocusOption,
    preferredTranslation: "KJV",
    readerFontSize: "base" as ReaderFontSize,
    readerFontFamily: "serif" as ReaderFontFamily,
    audioSpeed: 1 as AudioSpeedOption,
    audioVoice: DEFAULT_AUDIO_VOICE as AudioVoiceId,
  });

  // Editable form state
  const [displayName, setDisplayName] = useState(fallbackName);
  const [church, setChurch] = useState("");
  const [studyFocus, setStudyFocus] = useState<StudyFocusOption>("Personal Devotions");
  const [preferredTranslation, setPreferredTranslation] = useState("KJV");
  const [readerFontSize, setReaderFontSize] = useState<ReaderFontSize>("base");
  const [readerFontFamily, setReaderFontFamily] = useState<ReaderFontFamily>("serif");
  const [audioSpeed, setAudioSpeed] = useState<AudioSpeedOption>(1);
  const [audioVoice, setAudioVoice] = useState<AudioVoiceId>(DEFAULT_AUDIO_VOICE);

  // Voice audition preview state
  const [previewingVoiceId, setPreviewingVoiceId] = useState<AudioVoiceId | null>(null);
  const [loadingPreviewId, setLoadingPreviewId] = useState<AudioVoiceId | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const [prefsLoading, setPrefsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [passwordResetSent, setPasswordResetSent] = useState(false);
  const [passwordResetError, setPasswordResetError] = useState<string | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const email = user?.email || "";

  // Firebase Auth metadata (provider & join date)
  const authMeta = useMemo(() => {
    const fbUser = user?.uid ? auth.currentUser : null;
    const providerIds = fbUser?.providerData.map((p) => p.providerId) || [];
    const hasGoogle = providerIds.includes("google.com");
    const hasPassword = providerIds.includes("password");

    let joinedLabel: string | null = null;
    if (fbUser?.metadata?.creationTime) {
      const d = new Date(fbUser.metadata.creationTime);
      if (!Number.isNaN(d.getTime())) {
        joinedLabel = d.toLocaleDateString(undefined, {
          month: "short",
          year: "numeric",
        });
      }
    }

    const providerLabel =
      hasGoogle && hasPassword
        ? "Google & Email"
        : hasGoogle
        ? "Google Account"
        : "Email & Password";

    return {
      hasGoogle,
      hasPassword: hasPassword || !hasGoogle,
      providerLabel,
      joinedLabel,
    };
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) {
      setPrefsLoading(false);
      return;
    }
    let isMounted = true;
    setPrefsLoading(true);

    const baseName = user.displayName || user.email?.split("@")[0] || "";

    getUserProfilePrefs(user.uid)
      .then((prefs) => {
        if (!isMounted) return;
        const next = {
          displayName: prefs?.displayName || baseName,
          church: prefs?.church ?? "",
          studyFocus: prefs?.studyFocus || ("Personal Devotions" as StudyFocusOption),
          preferredTranslation: normalizeTranslationId(prefs?.preferredTranslation),
          readerFontSize: prefs?.readerFontSize || ("base" as ReaderFontSize),
          readerFontFamily: prefs?.readerFontFamily || ("serif" as ReaderFontFamily),
          audioSpeed: prefs?.audioSpeed || (1 as AudioSpeedOption),
          audioVoice: prefs?.audioVoice || DEFAULT_AUDIO_VOICE,
        };
        setDisplayName(next.displayName);
        setChurch(next.church);
        setStudyFocus(next.studyFocus);
        setPreferredTranslation(next.preferredTranslation);
        setReaderFontSize(next.readerFontSize);
        setReaderFontFamily(next.readerFontFamily);
        setAudioSpeed(next.audioSpeed);
        setAudioVoice(next.audioVoice);
        setSavedSnapshot(next);
      })
      .catch((err) => {
        console.warn("Could not load profile preferences:", err);
      })
      .finally(() => {
        if (isMounted) setPrefsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user?.uid, user?.displayName, user?.email]);

  const resolvedName =
    displayName.trim() || user?.displayName || email.split("@")[0] || "Student";
  const initial = resolvedName.charAt(0).toUpperCase() || "S";
  const stats = useMemo(() => computeStudyStats(studies), [studies]);

  const stopVoicePreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.onended = null;
      previewAudioRef.current.onerror = null;
      previewAudioRef.current.pause();
      previewAudioRef.current.removeAttribute("src");
    }
    setPreviewingVoiceId(null);
    setLoadingPreviewId(null);
  };

  useEffect(() => {
    return () => {
      stopVoicePreview();
    };
  }, []);

  const handleToggleVoicePreview = async (
    voiceId: AudioVoiceId,
    sampleText: string
  ) => {
    if (previewingVoiceId === voiceId || loadingPreviewId === voiceId) {
      stopVoicePreview();
      return;
    }

    stopVoicePreview();
    setLoadingPreviewId(voiceId);

    try {
      if (!previewAudioRef.current) {
        previewAudioRef.current = new Audio();
      }
      const player = previewAudioRef.current;
      player.src = `/api/bible-audio?v=4&text=${encodeURIComponent(
        sampleText
      )}&voice=${encodeURIComponent(voiceId)}`;
      player.playbackRate = audioSpeed;

      player.onended = () => {
        setPreviewingVoiceId(null);
        setLoadingPreviewId(null);
      };
      player.onerror = () => {
        setPreviewingVoiceId(null);
        setLoadingPreviewId(null);
      };

      await player.play();
      setLoadingPreviewId(null);
      setPreviewingVoiceId(voiceId);
    } catch {
      setLoadingPreviewId(null);
      setPreviewingVoiceId(null);
    }
  };

  const isProfileDirty =
    displayName.trim() !== savedSnapshot.displayName.trim() ||
    church.trim() !== savedSnapshot.church.trim() ||
    studyFocus !== savedSnapshot.studyFocus;

  const isReadingDirty =
    preferredTranslation !== savedSnapshot.preferredTranslation ||
    readerFontSize !== savedSnapshot.readerFontSize ||
    readerFontFamily !== savedSnapshot.readerFontFamily ||
    audioSpeed !== savedSnapshot.audioSpeed ||
    audioVoice !== savedSnapshot.audioVoice;

  const handleSavePrefs = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user?.uid) return;

    setIsSaving(true);
    setSaveError(null);

    const nextSnapshot = {
      displayName: resolvedName,
      church: church.trim(),
      studyFocus,
      preferredTranslation,
      readerFontSize,
      readerFontFamily,
      audioSpeed,
      audioVoice,
    };

    try {
      await saveUserProfilePrefs(user.uid, nextSnapshot);

      if (
        auth.currentUser &&
        resolvedName &&
        auth.currentUser.displayName !== resolvedName
      ) {
        await updateProfile(auth.currentUser, { displayName: resolvedName });
      }

      setSavedSnapshot(nextSnapshot);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2400);
    } catch (err) {
      console.error("Save profile error:", err);
      setSaveError("Couldn't save your settings right now. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify(
      {
        profile: {
          displayName: resolvedName,
          email,
          church: church.trim(),
          studyFocus,
          preferredTranslation,
          readerFontSize,
          readerFontFamily,
          audioSpeed,
          audioVoice,
        },
        bookmarkedChapters: bookmarks,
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

  const handleResetPassword = async () => {
    if (!email) return;
    setPasswordResetError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setPasswordResetSent(true);
      setTimeout(() => setPasswordResetSent(false), 5000);
    } catch (err) {
      console.error("Password reset error:", err);
      setPasswordResetError(
        "Could not send password reset email. Please try again later."
      );
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      router.replace("/");
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  const previewSizeClass =
    readerFontSize === "sm"
      ? "text-xs sm:text-sm"
      : readerFontSize === "lg"
      ? "text-base sm:text-lg"
      : readerFontSize === "xl"
      ? "text-lg sm:text-xl"
      : "text-sm sm:text-base";

  const metricsLoading = studiesLoading || bookmarksLoading;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-16">
        {/* 1. IDENTITY & METRICS HEADER (Concentric rounded-3xl -> rounded-2xl) */}
        <section
          aria-label="Account summary"
          className="rounded-3xl surface-elevated p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {user?.photoURL && !avatarFailed ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.photoURL}
                  alt={resolvedName}
                  onError={() => setAvatarFailed(true)}
                  className="w-16 h-16 rounded-2xl object-cover shrink-0 outline outline-1 -outline-offset-1 outline-black/10"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#1C1E26] text-[#F3E5AB] font-serif font-bold text-2xl flex items-center justify-center shrink-0">
                  {initial}
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F2042] tracking-tight truncate">
                  {resolvedName}
                </h1>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569]">
                  {email && (
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <MailIcon className="w-3.5 h-3.5 text-[#855E1B] shrink-0" />
                      <span className="truncate">{email}</span>
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/35 font-semibold text-[11px]">
                    <ShieldCheckIcon className="w-3 h-3" />
                    <span>{authMeta.providerLabel}</span>
                  </span>

                  {authMeta.joinedLabel && (
                    <span className="inline-flex items-center gap-1 text-[#64748B]">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      <span>Joined {authMeta.joinedLabel}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="shrink-0 self-start sm:self-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab("account")}
              >
                <DownloadIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                <span>Backup &amp; Account</span>
              </Button>
            </div>
          </div>

          {/* 4 Real Study Metrics */}
          {metricsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-black/8 animate-pulse">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-[#FAF7F2] space-y-2"
                >
                  <div className="h-3.5 w-24 rounded bg-[#EAE3D5]" />
                  <div className="h-6 w-16 rounded bg-[#EAE3D5]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-black/8">
              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/6">
                <span className="text-[11px] font-semibold text-[#475569] flex items-center gap-1.5">
                  <FlameIcon className="w-3.5 h-3.5 text-amber-700" />
                  <span>Study Streak</span>
                </span>
                <p className="text-xl font-bold text-[#0F2042] mt-1 tabular-nums">
                  {stats.streakDays} {stats.streakDays === 1 ? "day" : "days"}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/6">
                <span className="text-[11px] font-semibold text-[#475569] flex items-center gap-1.5">
                  <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Completed</span>
                </span>
                <p className="text-xl font-bold text-[#0F2042] mt-1 tabular-nums">
                  {stats.completedCount}{" "}
                  {stats.completedCount === 1 ? "chapter" : "chapters"}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/6">
                <span className="text-[11px] font-semibold text-[#475569] flex items-center gap-1.5">
                  <BookmarkCheckIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                  <span>Saved Studies</span>
                </span>
                <p className="text-xl font-bold text-[#0F2042] mt-1 tabular-nums">
                  {stats.totalStudies}{" "}
                  {stats.totalStudies === 1 ? "study" : "studies"}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/6">
                <span className="text-[11px] font-semibold text-[#475569] flex items-center gap-1.5">
                  <BookmarkIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                  <span>Bookmarks</span>
                </span>
                <p className="text-xl font-bold text-[#0F2042] mt-1 tabular-nums">
                  {bookmarks.length}{" "}
                  {bookmarks.length === 1 ? "chapter" : "chapters"}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* 2. SEGMENTED SETTINGS NAVIGATION */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <PillTabs
            items={[
              {
                id: "profile" as const,
                label: "Profile & Focus",
                icon: <UserIcon className="w-4 h-4" />,
              },
              {
                id: "reading" as const,
                label: "Reading & Audio",
                icon: <BookOpenIcon className="w-4 h-4" />,
              },
              {
                id: "account" as const,
                label: "Account & Data",
                icon: <ShieldCheckIcon className="w-4 h-4" />,
              },
            ]}
            value={activeTab}
            onChange={(nextTab) => {
              stopVoicePreview();
              setActiveTab(nextTab);
            }}
            ariaLabel="Profile and settings sections"
            layoutId="profile-settings-pill"
            size="md"
            className="overflow-x-auto max-w-full"
          />

          {saveSuccess && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
            >
              <CheckIcon className="w-3.5 h-3.5 text-emerald-700" strokeWidth={2.5} />
              <span>Changes saved</span>
            </span>
          )}
        </div>

        {saveError && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5"
          >
            <AlertCircleIcon className="w-4 h-4 text-rose-700 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {/* 3. FOCUSED SETTINGS PANELS */}
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === "profile" && (
            <motion.section
              key="tab-profile"
              role="tabpanel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.15, ease: "easeOut" } }}
              exit={{ opacity: 0, transition: { duration: 0.1, ease: "easeOut" } }}
              className="rounded-3xl surface-elevated p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2042] tracking-tight">
                  Personal Details &amp; Study Focus
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  How your name appears across IBS Studio and the study lens you use most.
                </p>
              </div>

              {prefsLoading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="h-11 rounded-xl bg-[#EAE3D5]" />
                    <div className="h-11 rounded-xl bg-[#EAE3D5]" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="h-20 rounded-2xl bg-[#EAE3D5]" />
                    <div className="h-20 rounded-2xl bg-[#EAE3D5]" />
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handleSavePrefs(e)}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-display-name"
                        className="text-xs font-bold text-[#0F2042] block"
                      >
                        Display Name
                      </label>
                      <input
                        id="profile-display-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Your name"
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/18 text-[#161B26] text-xs placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="profile-church"
                        className="text-xs font-bold text-[#0F2042] block"
                      >
                        Church or Small Group{" "}
                        <span className="font-normal text-[#64748B]">(Optional)</span>
                      </label>
                      <input
                        id="profile-church"
                        type="text"
                        value={church}
                        onChange={(e) => setChurch(e.target.value)}
                        placeholder="e.g. Grace Fellowship · Tuesday Cohort"
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/18 text-[#161B26] text-xs placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-[#0F2042] block">
                      Primary Inductive Study Goal
                    </span>
                    <div
                      role="group"
                      aria-label="Primary inductive study goal"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      {STUDY_GOALS.map((goal) => {
                        const isSelected = studyFocus === goal.id;
                        return (
                          <button
                            key={goal.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setStudyFocus(goal.id)}
                            className={`p-4 rounded-2xl border text-left transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.98] cursor-pointer flex items-start justify-between gap-3 ${
                              isSelected
                                ? "bg-[#FAF5E4]/85 border-[#C5A059] shadow-xs"
                                : "bg-[#FAF7F2] border-black/8 hover:bg-[#F3EFE6]"
                            }`}
                          >
                            <div className="space-y-1">
                              <span className="text-xs font-bold text-[#0F2042] block">
                                {goal.label}
                              </span>
                              <span className="text-[11px] text-[#475569] leading-relaxed block">
                                {goal.description}
                              </span>
                            </div>

                            <span
                              aria-hidden="true"
                              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                isSelected
                                  ? "bg-[#1C1E26] border-[#1C1E26] text-white"
                                  : "border-black/20 bg-white"
                              }`}
                            >
                              {isSelected && (
                                <CheckIcon className="w-3 h-3" strokeWidth={2.5} />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-end">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={!isProfileDirty || isSaving}
                    >
                      {isSaving ? (
                        <>
                          <LoaderIcon className="w-4 h-4 animate-spin text-[#F3E5AB]" />
                          <span>Saving...</span>
                        </>
                      ) : saveSuccess && !isProfileDirty ? (
                        <>
                          <CheckIcon className="w-4 h-4 text-[#F3E5AB]" strokeWidth={2.5} />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <SaveIcon className="w-4 h-4 text-[#F3E5AB]" />
                          <span>Save Profile</span>
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </motion.section>
          )}

          {activeTab === "reading" && (
            <motion.section
              key="tab-reading"
              role="tabpanel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.15, ease: "easeOut" } }}
              exit={{ opacity: 0, transition: { duration: 0.1, ease: "easeOut" } }}
              className="rounded-3xl surface-elevated p-6 sm:p-8 space-y-6"
            >
              <div>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2042] tracking-tight">
                  Reading, Audio &amp; Language Defaults
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  Applied automatically whenever you open the Bible Reader.
                </p>
              </div>

              {/* Default Translation */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[#0F2042] block">
                  Default Bible Translation
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SUPPORTED_TRANSLATIONS.map((tr) => {
                    const isSelected = preferredTranslation === tr.id;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setPreferredTranslation(tr.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-[#FAF5E4]/85 border-[#C5A059] shadow-xs"
                            : "bg-[#FAF7F2] border-black/8 hover:bg-[#F3EFE6]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-white border border-black/8 text-[#0F2042]">
                              {tr.id}
                            </span>
                            <span className="text-xs font-bold text-[#0F2042] truncate">
                              {tr.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#475569] mt-1 line-clamp-1">
                            {tr.shortDesc}
                          </p>
                        </div>

                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-[#1C1E26] text-white flex items-center justify-center shrink-0">
                            <CheckIcon className="w-3 h-3" strokeWidth={2.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Narrator Voice Selection (2 Female, 2 Male) */}
              <div className="space-y-2.5 pt-2 border-t border-black/8">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5">
                    <VolumeIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                    <span>Audio Narrator Voice</span>
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    2 Female · 2 Male — tap play to preview
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Audio narrator voice"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  {AUDIO_VOICE_OPTIONS.map((v) => {
                    const isSelected = audioVoice === v.id;
                    const isPreviewing = previewingVoiceId === v.id;
                    const isPreviewLoading = loadingPreviewId === v.id;

                    return (
                      <div
                        key={v.id}
                        onClick={() => setAudioVoice(v.id)}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setAudioVoice(v.id);
                          }
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.99] cursor-pointer flex items-center justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1E26] ${
                          isSelected
                            ? "bg-[#FAF5E4]/85 border-[#C5A059] shadow-xs"
                            : "bg-[#FAF7F2] border-black/8 hover:bg-[#F3EFE6]"
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-[#0F2042]">
                              {v.name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                v.gender === "Female"
                                  ? "bg-rose-50/80 text-rose-800 border-rose-200/80"
                                  : "bg-sky-50/80 text-sky-800 border-sky-200/80"
                              }`}
                            >
                              {v.gender} · {v.accent}
                            </span>
                            {isSelected && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#855E1B]">
                                <CheckIcon className="w-3 h-3" strokeWidth={2.5} />
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#475569] leading-snug line-clamp-1">
                            {v.description}
                          </p>
                        </div>

                        <IconButton
                          variant={isPreviewing ? "dark" : "outline"}
                          size="sm"
                          aria-label={
                            isPreviewing
                              ? `Stop ${v.name} voice preview`
                              : `Preview ${v.name} (${v.gender}) voice`
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleToggleVoicePreview(v.id, v.sampleText);
                          }}
                          className="shrink-0"
                        >
                          {isPreviewLoading ? (
                            <LoaderIcon className="w-3.5 h-3.5 animate-spin" />
                          ) : isPreviewing ? (
                            <SquareIcon className="w-3 h-3" />
                          ) : (
                            <PlayIcon className="w-3.5 h-3.5 translate-x-px" />
                          )}
                        </IconButton>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Typography + Audio Speed Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-black/8">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5">
                    <TypeIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                    <span>Text Size</span>
                  </span>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-[#FAF7F2] border border-black/8">
                    {(["sm", "base", "lg", "xl"] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        aria-pressed={readerFontSize === sz}
                        onClick={() => setReaderFontSize(sz)}
                        className={`min-h-[34px] rounded-full text-xs font-bold uppercase cursor-pointer transition-colors ${
                          readerFontSize === sz
                            ? "bg-[#1C1E26] text-white"
                            : "text-[#475569] hover:text-[#0F2042]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#0F2042] block">
                    Scripture Typeface
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#FAF7F2] border border-black/8">
                    <button
                      type="button"
                      aria-pressed={readerFontFamily === "serif"}
                      onClick={() => setReaderFontFamily("serif")}
                      className={`min-h-[34px] rounded-full text-xs font-bold font-serif cursor-pointer transition-colors ${
                        readerFontFamily === "serif"
                          ? "bg-[#1C1E26] text-white"
                          : "text-[#475569] hover:text-[#0F2042]"
                      }`}
                    >
                      Serif
                    </button>
                    <button
                      type="button"
                      aria-pressed={readerFontFamily === "sans"}
                      onClick={() => setReaderFontFamily("sans")}
                      className={`min-h-[34px] rounded-full text-xs font-bold font-sans cursor-pointer transition-colors ${
                        readerFontFamily === "sans"
                          ? "bg-[#1C1E26] text-white"
                          : "text-[#475569] hover:text-[#0F2042]"
                      }`}
                    >
                      Sans
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5">
                    <VolumeIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                    <span>Audio Narration Speed</span>
                  </span>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-[#FAF7F2] border border-black/8">
                    {AUDIO_SPEED_STEPS.map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        aria-pressed={audioSpeed === spd}
                        onClick={() => setAudioSpeed(spd)}
                        className={`min-h-[34px] rounded-full text-xs font-mono font-bold tabular-nums cursor-pointer transition-colors ${
                          audioSpeed === spd
                            ? "bg-[#1C1E26] text-white"
                            : "text-[#475569] hover:text-[#0F2042]"
                        }`}
                      >
                        {spd}×
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Scripture Sample Preview */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                  Live Reader Preview ({preferredTranslation})
                </span>
                <p
                  className={`text-[#161B26] leading-relaxed ${
                    readerFontFamily === "serif" ? "scripture-text" : "font-sans"
                  } ${previewSizeClass}`}
                >
                  <sup className="font-mono text-xs font-bold text-[#855E1B] mr-1.5 tabular-nums">
                    105
                  </sup>
                  Your word is a lamp to my feet, and a light for my path.
                </p>
              </div>

              {/* Interface Language (Immediate Sync with LanguageContext) */}
              <div className="space-y-2.5 pt-2 border-t border-black/8">
                <span className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5">
                  <GlobeIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                  <span>Interface Language</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setLanguage(lang.code)}
                        className={`min-h-[44px] px-3.5 py-2.5 rounded-2xl border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? "bg-[#1C1E26] border-[#1C1E26] text-white"
                            : "bg-[#FAF7F2] border-black/8 text-[#161B26] hover:bg-[#F3EFE6]"
                        }`}
                      >
                        <span className="text-xs font-semibold truncate">
                          {lang.flag} {lang.nativeLabel}
                        </span>
                        {isSelected && (
                          <CheckIcon className="w-3.5 h-3.5 text-[#F3E5AB] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={!isReadingDirty || isSaving}
                  onClick={() => void handleSavePrefs()}
                >
                  {isSaving ? (
                    <>
                      <LoaderIcon className="w-4 h-4 animate-spin text-[#F3E5AB]" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <SaveIcon className="w-4 h-4 text-[#F3E5AB]" />
                      <span>Save Reading Defaults</span>
                    </>
                  )}
                </Button>
              </div>
            </motion.section>
          )}

          {activeTab === "account" && (
            <motion.section
              key="tab-account"
              role="tabpanel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.15, ease: "easeOut" } }}
              exit={{ opacity: 0, transition: { duration: 0.1, ease: "easeOut" } }}
              className="space-y-5"
            >
              {/* Sign-In & Security */}
              <div className="rounded-3xl surface-elevated p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2.5">
                  <ShieldCheckIcon className="w-5 h-5 text-[#855E1B]" />
                  <div>
                    <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2042]">
                      Authentication &amp; Security
                    </h2>
                    <p className="text-xs text-[#475569]">
                      Signed in as <strong>{email || "Authenticated User"}</strong> via{" "}
                      <strong>{authMeta.providerLabel}</strong>.
                    </p>
                  </div>
                </div>

                {authMeta.hasPassword ? (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-[#0F2042] block">
                        Password Recovery
                      </span>
                      <span className="text-xs text-[#475569] block">
                        Send a secure Firebase password reset link to {email}.
                      </span>
                    </div>

                    <Button
                      variant="soft"
                      size="sm"
                      disabled={!email || passwordResetSent}
                      onClick={() => void handleResetPassword()}
                      className="shrink-0"
                    >
                      <KeyIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                      <span>
                        {passwordResetSent ? "Reset Link Sent" : "Send Reset Email"}
                      </span>
                    </Button>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 text-xs text-[#475569] leading-relaxed">
                    Your account uses <strong className="text-[#0F2042]">Google Sign-In</strong>. Password and 2-Step Verification settings are managed directly through your Google Account.
                  </div>
                )}

                {passwordResetSent && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckIcon className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Password reset link sent to {email}.</span>
                  </div>
                )}

                {passwordResetError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                    <AlertCircleIcon className="w-4 h-4 text-rose-700 shrink-0" />
                    <span>{passwordResetError}</span>
                  </div>
                )}
              </div>

              {/* Study Archive Export */}
              <div className="rounded-3xl surface-elevated p-6 sm:p-8 space-y-4">
                <div>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2042]">
                    Data Portability &amp; Study Backups
                  </h2>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Download your saved observations, original-language notes, SPACEPETS applications, and chapter bookmarks anytime.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[#0F2042] block">
                        Printable Study Notes (.md)
                      </span>
                      <p className="text-[11px] text-[#475569] mt-0.5 leading-relaxed">
                        Clean Markdown document formatted for small-group prep, Obsidian/Notion, or printing.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => exportStudiesMarkdown(studies)}
                      className="self-start"
                    >
                      <FileTextIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                      <span>Export Markdown</span>
                    </Button>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[#0F2042] block">
                        Complete Account Backup (.json)
                      </span>
                      <p className="text-[11px] text-[#475569] mt-0.5 leading-relaxed">
                        Machine-readable archive including profile preferences, {bookmarks.length} bookmarks, and {studies.length} studies.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleExportJson}
                      className="self-start"
                    >
                      <DownloadIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                      <span>Export JSON</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Session Sign-Out */}
              <div className="rounded-3xl surface-elevated p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-bold text-[#0F2042]">
                    Active Session
                  </h2>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Your notes and chapter bookmarks stay synced to Firestore when you sign out.
                  </p>
                </div>

                {confirmSignOut ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => void handleSignOut()}
                    >
                      <LogOutIcon className="w-3.5 h-3.5" />
                      <span>Confirm Sign Out</span>
                    </Button>
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={() => setConfirmSignOut(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmSignOut(true)}
                    className="shrink-0"
                  >
                    <LogOutIcon className="w-3.5 h-3.5 text-rose-700" />
                    <span>Sign Out</span>
                  </Button>
                )}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
