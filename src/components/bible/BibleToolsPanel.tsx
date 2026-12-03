"use client";

import { BookMetadata } from "@/lib/bible-data/books-catalog";
import type {
  AiChapterContext,
  AiChapterIbs,
  AiChapterIntro,
  AiGuideTab,
} from "@/lib/storage/chapter-guides-repo";
import type {
  CommentaryResponse,
  CommentaryTabId,
} from "@/app/api/bible-commentary/route";
import { FormattedAiText } from "@/components/bible/FormattedAiText";
import {
  AlertCircleIcon,
  BookOpenIcon,
  CheckIcon,
  CompassIcon,
  HelpCircleIcon,
  InfoIcon,
  LandmarkIcon,
  LoaderIcon,
  MessageSquareIcon,
  RefreshIcon,
  SaveIcon,
  SendIcon,
  SparklesIcon,
  UsersIcon,
  XIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PillTabs } from "@/components/ui/PillTabs";

const SPACEPETS_LIST = [
  { letter: "S", title: "Sin to confess" },
  { letter: "P", title: "Promise to claim" },
  { letter: "A", title: "Attitude to adjust" },
  { letter: "C", title: "Command to obey" },
  { letter: "E", title: "Example to follow" },
  { letter: "P", title: "Prayer to echo" },
  { letter: "E", title: "Error to avoid" },
  { letter: "T", title: "Truth to believe" },
  { letter: "S", title: "Something to praise" },
] as const;

export interface ContextChatMessage {
  id: string;
  question: string;
  answer: string;
}

interface BibleToolsPanelProps {
  book: BookMetadata;
  selectedChapter: number;
  activeToolTab: "intro" | "ibs" | "commentary" | "context";
  onChangeToolTab: (tab: "intro" | "ibs" | "commentary" | "context") => void;

  // AI-generated chapter guides (cached in Firestore)
  aiIntro: AiChapterIntro | null;
  aiIbs: AiChapterIbs | null;
  aiContext: AiChapterContext | null;
  aiTabLoading: Record<AiGuideTab, boolean>;
  aiTabError: Record<AiGuideTab, string | null>;
  onRegenerateAiTab: (tab: AiGuideTab) => void;

  // Real open-web Commentaries
  commentarySubTab: CommentaryTabId;
  onChangeCommentarySubTab: (sub: CommentaryTabId) => void;
  commentaryData: CommentaryResponse | null;
  isCommentaryLoading: boolean;
  commentaryError: string | null;
  onRetryCommentary: () => void;
  commentaryVerseFilter: number | "ALL";
  onClearVerseFilter: () => void;

  // IBS My Studies Notes & SPACEPETS
  dynamicKeywords: { word: string; occurrences: number }[];
  userObservationNote: string;
  onChangeObservationNote: (val: string) => void;
  onSaveIbsStudy: () => void;
  isSavingStudy: boolean;
  isNoteSaved: boolean;
  spacepetsState: Record<string, { applied: boolean; note: string }>;
  onToggleSpacepets: (letter: string) => void;
  onSpacepetsNoteChange: (letter: string, text: string) => void;

  // Context Q&A chat
  contextQuestion: string;
  onChangeContextQuestion: (val: string) => void;
  isContextLoading: boolean;
  contextMessages: ContextChatMessage[];
  onAskContextQuestion: (e: React.FormEvent) => void;
  onClose: () => void;
}

function PanelSkeleton() {
  return (
    <div className="space-y-3 animate-pulse" aria-label="Generating study notes">
      <div className="rounded-2xl bg-[#FAF7F2] border border-black/6 p-4 space-y-2.5">
        <div className="h-3 w-28 rounded bg-[#EAE3D5]" />
        <div className="h-4 w-3/4 rounded bg-[#EAE3D5]" />
        <div className="h-3.5 w-full rounded bg-[#EAE3D5]/75" />
        <div className="h-3.5 w-5/6 rounded bg-[#EAE3D5]/75" />
      </div>
      <div className="rounded-2xl bg-[#FAF7F2] border border-black/6 p-4 space-y-2.5">
        <div className="h-3 w-32 rounded bg-[#EAE3D5]" />
        <div className="h-3.5 w-full rounded bg-[#EAE3D5]/75" />
        <div className="h-3.5 w-4/5 rounded bg-[#EAE3D5]/75" />
      </div>
    </div>
  );
}

export function BibleToolsPanel({
  book,
  selectedChapter,
  activeToolTab,
  onChangeToolTab,
  aiIntro,
  aiIbs,
  aiContext,
  aiTabLoading,
  aiTabError,
  onRegenerateAiTab,
  commentarySubTab,
  onChangeCommentarySubTab,
  commentaryData,
  isCommentaryLoading,
  commentaryError,
  onRetryCommentary,
  commentaryVerseFilter,
  onClearVerseFilter,
  dynamicKeywords,
  userObservationNote,
  onChangeObservationNote,
  onSaveIbsStudy,
  isSavingStudy,
  isNoteSaved,
  spacepetsState,
  onToggleSpacepets,
  onSpacepetsNoteChange,
  contextQuestion,
  onChangeContextQuestion,
  isContextLoading,
  contextMessages,
  onAskContextQuestion,
  onClose,
}: BibleToolsPanelProps) {
  const tabs = [
    { id: "intro" as const, label: "Intro", icon: <InfoIcon className="w-3.5 h-3.5" /> },
    { id: "ibs" as const, label: "IBS", icon: <BookOpenIcon className="w-3.5 h-3.5" /> },
    {
      id: "commentary" as const,
      label: "Commentary",
      icon: <MessageSquareIcon className="w-3.5 h-3.5" />,
    },
    {
      id: "context" as const,
      label: "Context",
      icon: <LandmarkIcon className="w-3.5 h-3.5" />,
    },
  ];

  const commentarySubTabs: { id: CommentaryTabId; label: string }[] = [
    { id: "exposition", label: "Exposition" },
    { id: "notes", label: "Notes" },
    { id: "classic", label: "Classic / Gill" },
    { id: "tyndale", label: "Tyndale Notes" },
  ];

  // Filter commentary entries when a verse is clicked in the reader
  const filteredCommentaryEntries = (() => {
    const entries = commentaryData?.entries || [];
    if (commentaryVerseFilter === "ALL") return entries;
    const matched = entries.filter((entry) => {
      if (entry.verseStart === null) return false;
      const end = entry.verseEnd ?? entry.verseStart;
      return commentaryVerseFilter >= entry.verseStart && commentaryVerseFilter <= end;
    });
    return matched.length > 0 ? matched : entries;
  })();

  const hasExactVerseMatch =
    commentaryVerseFilter !== "ALL" &&
    (commentaryData?.entries || []).some((entry) => {
      if (entry.verseStart === null) return false;
      const end = entry.verseEnd ?? entry.verseStart;
      return commentaryVerseFilter >= entry.verseStart && commentaryVerseFilter <= end;
    });

  return (
    <aside
      aria-label="Study tools panel"
      className="lg:col-span-5 rounded-3xl surface-elevated p-4 sm:p-5 space-y-4 lg:sticky lg:top-4"
    >
      {/* Tools Header Bar & Close Button */}
      <div className="flex items-center justify-between pb-3 border-b border-black/8 gap-2">
        <PillTabs
          items={tabs}
          value={activeToolTab}
          onChange={onChangeToolTab}
          ariaLabel="Study tool tabs"
          layoutId="bible-tools-tab-pill"
          size="sm"
          className="overflow-x-auto max-w-full"
        />

        <IconButton
          variant="ghost"
          size="sm"
          onClick={onClose}
          aria-label="Close tools panel"
          className="shrink-0"
        >
          <XIcon className="w-4 h-4" />
        </IconButton>
      </div>

      {/* ================= TAB 1: INTRO (AI AUTO-GENERATED) ================= */}
      {activeToolTab === "intro" && (
        <div
          role="tabpanel"
          className="space-y-3.5 text-xs text-[#475569] max-h-[600px] overflow-y-auto overscroll-contain pr-1"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/35 text-[11px] font-semibold text-[#855E1B]">
              <SparklesIcon className="w-3 h-3 text-[#9E7324]" />
              <span>AI Chapter Overview</span>
            </span>

            <IconButton
              variant="ghost"
              size="sm"
              aria-label="Regenerate chapter introduction"
              disabled={aiTabLoading.intro}
              onClick={() => onRegenerateAiTab("intro")}
            >
              <RefreshIcon
                className={`w-3.5 h-3.5 ${aiTabLoading.intro ? "animate-spin" : ""}`}
              />
            </IconButton>
          </div>

          {aiTabLoading.intro && !aiIntro ? (
            <PanelSkeleton />
          ) : aiTabError.intro && !aiIntro ? (
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2.5">
              <div className="flex items-center gap-2 text-rose-800 font-semibold">
                <AlertCircleIcon className="w-4 h-4 shrink-0" />
                <span>{aiTabError.intro}</span>
              </div>
              <Button
                variant="soft"
                size="sm"
                onClick={() => onRegenerateAiTab("intro")}
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Retry</span>
              </Button>
            </div>
          ) : aiIntro ? (
            <>
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B]">
                  Big Idea · {book.name} {selectedChapter}
                </span>
                <h4 className="text-sm font-bold text-[#0F2042] leading-snug">
                  {aiIntro.title}
                </h4>
                <p className="leading-relaxed text-[#161B26]">{aiIntro.bigIdea}</p>
              </div>

              {aiIntro.keyVerse?.text && (
                <div className="p-4 rounded-2xl bg-[#FAF5E4]/75 border border-[#C5A059]/40 border-l-4 border-l-[#C5A059] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B]">
                      Key Verse
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#0F2042]">
                      {aiIntro.keyVerse.reference}
                    </span>
                  </div>
                  <p className="text-[#0F2042] scripture-text italic text-sm leading-relaxed">
                    &ldquo;{aiIntro.keyVerse.text}&rdquo;
                  </p>
                </div>
              )}

              {aiIntro.chapterFlow?.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                    Chapter Flow
                  </span>
                  <div className="space-y-2">
                    {aiIntro.chapterFlow.map((step, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-white border border-black/6 flex items-start gap-2.5"
                      >
                        <span className="px-2 py-0.5 rounded-md bg-[#FAF5E4] border border-[#C5A059]/35 font-mono text-[10px] font-bold text-[#855E1B] shrink-0 tabular-nums mt-0.5">
                          {step.verses}
                        </span>
                        <span className="text-[#161B26] leading-relaxed">
                          {step.summary}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {aiIntro.christocentricConnection && (
                <div className="p-4 rounded-2xl bg-white border border-black/8 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                    Redemptive Connection
                  </span>
                  <p className="text-[#161B26] leading-relaxed">
                    {aiIntro.christocentricConnection}
                  </p>
                </div>
              )}
            </>
          ) : (
            <PanelSkeleton />
          )}
        </div>
      )}

      {/* ================= TAB 2: IBS (AI PROMPTS + MY STUDIES NOTES) ================= */}
      {activeToolTab === "ibs" && (
        <div
          role="tabpanel"
          className="space-y-4 text-xs text-[#475569] max-h-[600px] overflow-y-auto overscroll-contain pr-1"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/35 text-[11px] font-semibold text-[#855E1B]">
              <SparklesIcon className="w-3 h-3 text-[#9E7324]" />
              <span>AI Inductive Guide</span>
            </span>

            <IconButton
              variant="ghost"
              size="sm"
              aria-label="Regenerate IBS study prompts"
              disabled={aiTabLoading.ibs}
              onClick={() => onRegenerateAiTab("ibs")}
            >
              <RefreshIcon
                className={`w-3.5 h-3.5 ${aiTabLoading.ibs ? "animate-spin" : ""}`}
              />
            </IconButton>
          </div>

          {/* AI-Generated Observation Questions & Key Terms */}
          {aiTabLoading.ibs && !aiIbs ? (
            <PanelSkeleton />
          ) : aiTabError.ibs && !aiIbs ? (
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
              <p className="text-rose-800 font-semibold">{aiTabError.ibs}</p>
              <Button
                variant="soft"
                size="sm"
                onClick={() => onRegenerateAiTab("ibs")}
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Retry</span>
              </Button>
            </div>
          ) : aiIbs ? (
            <>
              {aiIbs.observationQuestions?.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                    Observation &amp; Study Questions
                  </span>
                  <ol className="space-y-2">
                    {aiIbs.observationQuestions.map((q, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-[#161B26] leading-relaxed"
                      >
                        <span className="w-5 h-5 rounded-full bg-white border border-black/10 text-[10px] font-mono font-bold text-[#855E1B] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {idx + 1}
                        </span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {aiIbs.keyTerms?.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                    Key Terms in {book.name} {selectedChapter}
                  </span>
                  <div className="space-y-2">
                    {aiIbs.keyTerms.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white border border-black/6"
                      >
                        <span className="font-bold text-[#0F2042] block">
                          {item.term}
                        </span>
                        <span className="text-[11px] text-[#475569] leading-relaxed block mt-0.5">
                          {item.meaning}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}

          {/* Dynamic Frequent Words */}
          {dynamicKeywords.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                Repeated Words in Text
              </span>
              <div className="flex flex-wrap gap-1.5">
                {dynamicKeywords.map((k) => (
                  <span
                    key={k.word}
                    className="px-2.5 py-1 rounded-full bg-white border border-black/8 text-[11px] text-[#161B26] flex items-center gap-1.5"
                  >
                    <span className="font-semibold text-[#0F2042]">{k.word}</span>
                    <span className="text-[10px] font-mono font-bold text-[#855E1B] tabular-nums">
                      {k.occurrences}x
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Personal Observation Notepad (Saved to My Studies) */}
          <div className="p-4 rounded-2xl bg-white border border-black/10 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="bible-observation-note"
                className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block"
              >
                Your Chapter Observations
              </label>
              {isNoteSaved && (
                <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                  <CheckIcon className="w-3.5 h-3.5" /> Saved to My Studies
                </span>
              )}
            </div>

            <textarea
              id="bible-observation-note"
              rows={3}
              value={userObservationNote}
              onChange={(e) => onChangeObservationNote(e.target.value)}
              placeholder="Record key observations, repeated words, and what you see in the text..."
              className="w-full px-3 py-2.5 rounded-xl bg-[#FAF7F2] border border-black/15 text-[#161B26] text-xs placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] leading-relaxed resize-none"
            />
          </div>

          {/* SPACEPETS Checklist (Saved to My Studies) */}
          <div className="p-4 rounded-2xl bg-white border border-black/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B]">
                SPACEPETS Application Checklist
              </span>
              <span className="text-[10px] text-[#64748B]">
                Syncs to My Studies
              </span>
            </div>

            <div className="space-y-2">
              {SPACEPETS_LIST.map((item) => {
                const current = spacepetsState[item.letter] || {
                  applied: false,
                  note: "",
                };
                const aiSuggestion = aiIbs?.suggestedSpacepets?.find(
                  (s) =>
                    s.letter.toUpperCase() === item.letter &&
                    s.title.toLowerCase().startsWith(item.title.split(" ")[0].toLowerCase())
                );

                return (
                  <div
                    key={item.letter + item.title}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      current.applied
                        ? "bg-[#FAF5E4] border-[#C5A059]/55"
                        : "bg-[#FAF7F2] border-black/8"
                    }`}
                  >
                    <label className="flex items-center justify-between gap-2 cursor-pointer select-none min-h-[28px]">
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={current.applied}
                          onChange={() => onToggleSpacepets(item.letter)}
                          className="rounded border-black/25 accent-[#1C1E26]"
                        />
                        <span className="font-bold text-[#0F2042] text-xs truncate">
                          [{item.letter}] {item.title}
                        </span>
                      </span>

                      {aiSuggestion && (
                        <span className="px-2 py-0.5 rounded-full bg-white border border-[#C5A059]/40 text-[9px] font-bold uppercase tracking-wider text-[#855E1B] shrink-0">
                          Suggested
                        </span>
                      )}
                    </label>

                    {aiSuggestion && (
                      <p className="text-[11px] text-[#475569] leading-snug mt-1 pl-6">
                        {aiSuggestion.prompt}
                      </p>
                    )}

                    {current.applied && (
                      <input
                        type="text"
                        aria-label={`${item.title} note`}
                        placeholder={`Write your ${item.title.toLowerCase()}...`}
                        value={current.note}
                        onChange={(e) =>
                          onSpacepetsNoteChange(item.letter, e.target.value)
                        }
                        className="w-full mt-2 px-2.5 py-1.5 rounded-lg bg-white border border-black/15 text-[#161B26] text-xs placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <Button
              variant="primary"
              size="md"
              fullWidth
              disabled={isSavingStudy}
              onClick={onSaveIbsStudy}
            >
              {isSavingStudy ? (
                <>
                  <LoaderIcon className="w-3.5 h-3.5 animate-spin text-[#F3E5AB]" />
                  <span>Saving to My Studies...</span>
                </>
              ) : isNoteSaved ? (
                <>
                  <CheckIcon className="w-3.5 h-3.5 text-[#F3E5AB]" strokeWidth={2.5} />
                  <span>Saved to My Studies</span>
                </>
              ) : (
                <>
                  <SaveIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                  <span>Save Observations &amp; SPACEPETS</span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* ================= TAB 3: COMMENTARY (OPEN WEB SOURCES) ================= */}
      {activeToolTab === "commentary" && (
        <div role="tabpanel" className="space-y-3.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {commentarySubTabs.map((sub) => {
              const isSelected = commentarySubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onChangeCommentarySubTab(sub.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]"
                      : "bg-[#FAF7F2] text-[#475569] hover:text-[#0F2042] border border-black/8"
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>

          {isCommentaryLoading ? (
            <PanelSkeleton />
          ) : commentaryError ? (
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-rose-800 font-semibold">
                <AlertCircleIcon className="w-4 h-4 shrink-0" />
                <span>{commentaryError}</span>
              </div>
              <Button variant="soft" size="sm" onClick={onRetryCommentary}>
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Retry</span>
              </Button>
            </div>
          ) : commentaryData ? (
            <div className="space-y-3 max-h-[540px] overflow-y-auto overscroll-contain pr-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F2042]">
                  {commentaryData.sourceName}
                </span>
                {commentaryVerseFilter !== "ALL" && (
                  <button
                    type="button"
                    onClick={onClearVerseFilter}
                    className="px-2.5 py-0.5 rounded-full bg-[#FAF5E4] border border-[#C5A059]/40 text-[11px] font-semibold text-[#855E1B] hover:bg-[#F3E5AB]/70 shrink-0 cursor-pointer"
                  >
                    {hasExactVerseMatch
                      ? `Verse ${commentaryVerseFilter} · Show all`
                      : `Showing full chapter · Clear v.${commentaryVerseFilter}`}
                  </button>
                )}
              </div>

              {commentaryData.introduction && commentaryVerseFilter === "ALL" && (
                <div className="p-4 rounded-2xl bg-[#FAF5E4]/65 border border-[#C5A059]/35 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                    Chapter Overview
                  </span>
                  <p className="text-xs text-[#161B26] leading-relaxed">
                    {commentaryData.introduction}
                  </p>
                </div>
              )}

              {filteredCommentaryEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-[#0F2042]">
                      {entry.heading}
                    </h4>
                    {entry.verseStart !== null && (
                      <span className="px-2 py-0.5 rounded-md bg-white border border-black/8 font-mono text-[10px] font-bold text-[#855E1B] shrink-0 tabular-nums">
                        {entry.verseEnd && entry.verseEnd !== entry.verseStart
                          ? `vv. ${entry.verseStart}–${entry.verseEnd}`
                          : `v. ${entry.verseStart}`}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 text-xs text-[#161B26] leading-relaxed">
                    {entry.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}

              <span className="text-[11px] text-[#64748B] block text-right font-mono pt-1">
                Source: {commentaryData.sourceName}  
              </span>
            </div>
          ) : (
            <PanelSkeleton />
          )}
        </div>
      )}

      {/* ================= TAB 4: CONTEXT (AI BACKGROUND + FORMATTED Q&A) ================= */}
      {activeToolTab === "context" && (
        <div
          role="tabpanel"
          className="space-y-3.5 text-xs text-[#475569] max-h-[600px] overflow-y-auto overscroll-contain pr-1"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF5E4] border border-[#C5A059]/35 text-[11px] font-semibold text-[#855E1B]">
              <SparklesIcon className="w-3 h-3 text-[#9E7324]" />
              <span>AI Historical &amp; Cultural Context</span>
            </span>

            <IconButton
              variant="ghost"
              size="sm"
              aria-label="Regenerate historical context"
              disabled={aiTabLoading.context}
              onClick={() => onRegenerateAiTab("context")}
            >
              <RefreshIcon
                className={`w-3.5 h-3.5 ${aiTabLoading.context ? "animate-spin" : ""}`}
              />
            </IconButton>
          </div>

          {aiTabLoading.context && !aiContext ? (
            <PanelSkeleton />
          ) : aiTabError.context && !aiContext ? (
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-2">
              <p className="text-rose-800 font-semibold">{aiTabError.context}</p>
              <Button
                variant="soft"
                size="sm"
                onClick={() => onRegenerateAiTab("context")}
              >
                <RefreshIcon className="w-3.5 h-3.5" />
                <span>Retry</span>
              </Button>
            </div>
          ) : aiContext ? (
            <>
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] flex items-center gap-1.5">
                  <LandmarkIcon className="w-3 h-3" />
                  <span>Historical Era</span>
                </span>
                <p className="text-[#0F2042] font-medium leading-relaxed">
                  {aiContext.historicalEra}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] flex items-center gap-1.5">
                    <UsersIcon className="w-3 h-3" />
                    <span>Original Audience</span>
                  </span>
                  <p className="text-[#161B26] leading-relaxed">
                    {aiContext.originalAudience}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] flex items-center gap-1.5">
                    <CompassIcon className="w-3 h-3" />
                    <span>Geography</span>
                  </span>
                  <p className="text-[#161B26] leading-relaxed">
                    {aiContext.geographicalSetting}
                  </p>
                </div>
              </div>

              {aiContext.culturalCustoms?.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
                    Ancient Customs &amp; Background
                  </span>
                  <ul className="space-y-1.5 list-disc list-outside pl-4 text-[#161B26]">
                    {aiContext.culturalCustoms.map((c, i) => (
                      <li key={i} className="leading-relaxed">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <PanelSkeleton />
          )}

          {/* Ask Context Question Chat (Formatted AI Replies) */}
          <div className="p-4 rounded-2xl bg-[#FAF5E4]/65 border border-[#C5A059]/40 space-y-3">
            <label
              htmlFor="bible-context-question"
              className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5"
            >
              <HelpCircleIcon className="w-3.5 h-3.5 text-[#855E1B]" />
              <span>Ask Context Question</span>
            </label>

            {contextMessages.length > 0 && (
              <div className="space-y-2.5">
                {contextMessages.map((msg) => (
                  <div key={msg.id} className="space-y-1.5">
                    <div className="px-3 py-2 rounded-xl bg-[#1C1E26] text-white text-xs font-medium leading-relaxed">
                      {msg.question}
                    </div>
                    <div className="p-3.5 rounded-xl bg-white border border-black/8">
                      <FormattedAiText text={msg.answer} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={onAskContextQuestion} className="flex gap-2">
              <input
                id="bible-context-question"
                type="text"
                placeholder={`Ask about ${book.name} ${selectedChapter} customs, geography, or meaning...`}
                value={contextQuestion}
                onChange={(e) => onChangeContextQuestion(e.target.value)}
                className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-white border border-black/15 text-[#161B26] text-xs placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042]"
              />
              <IconButton
                type="submit"
                variant="dark"
                size="md"
                aria-label="Send context question"
                disabled={isContextLoading || !contextQuestion.trim()}
              >
                {isContextLoading ? (
                  <LoaderIcon className="w-3.5 h-3.5 animate-spin text-[#F3E5AB]" />
                ) : (
                  <SendIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                )}
              </IconButton>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
}
