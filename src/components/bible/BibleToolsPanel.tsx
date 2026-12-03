"use client";

import { BookMetadata } from "@/lib/bible-data/books-catalog";
import { ChapterToolsData } from "@/lib/bible-data/bible-tools";
import {
  BookOpenIcon,
  CheckIcon,
  HelpCircleIcon,
  InfoIcon,
  LandmarkIcon,
  LoaderIcon,
  MessageSquareIcon,
  SaveIcon,
  SendIcon,
  SparklesIcon,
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

interface BibleToolsPanelProps {
  book: BookMetadata;
  selectedChapter: number;
  chapterTools: ChapterToolsData;
  activeToolTab: "intro" | "ibs" | "commentary" | "context";
  onChangeToolTab: (tab: "intro" | "ibs" | "commentary" | "context") => void;
  commentarySubTab: "exposition" | "notes" | "ubf" | "tyndale";
  onChangeCommentarySubTab: (sub: "exposition" | "notes" | "ubf" | "tyndale") => void;
  commentaryVerseFilter: number | "ALL";
  onClearVerseFilter: () => void;
  dynamicKeywords: { word: string; occurrences: number }[];
  userObservationNote: string;
  onChangeObservationNote: (val: string) => void;
  onSaveObservationNote: () => void;
  isNoteSaved: boolean;
  spacepetsState: Record<string, { applied: boolean; note: string }>;
  onToggleSpacepets: (letter: string) => void;
  onSpacepetsNoteChange: (letter: string, text: string) => void;
  isAiLoading: boolean;
  aiGeneratedText: string | null;
  onTriggerAiExegesis: (mode: "explain" | "spacepets" | "ibs") => void;
  contextQuestion: string;
  onChangeContextQuestion: (val: string) => void;
  isContextLoading: boolean;
  contextAnswer: string | null;
  onAskContextQuestion: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function BibleToolsPanel({
  book,
  selectedChapter,
  chapterTools,
  activeToolTab,
  onChangeToolTab,
  commentarySubTab,
  onChangeCommentarySubTab,
  commentaryVerseFilter,
  onClearVerseFilter,
  dynamicKeywords,
  userObservationNote,
  onChangeObservationNote,
  onSaveObservationNote,
  isNoteSaved,
  spacepetsState,
  onToggleSpacepets,
  onSpacepetsNoteChange,
  isAiLoading,
  aiGeneratedText,
  onTriggerAiExegesis,
  contextQuestion,
  onChangeContextQuestion,
  isContextLoading,
  contextAnswer,
  onAskContextQuestion,
  onClose,
}: BibleToolsPanelProps) {
  const tabs = [
    { id: "intro" as const, label: "Intro", icon: <InfoIcon className="w-3.5 h-3.5" /> },
    { id: "ibs" as const, label: "IBS", icon: <BookOpenIcon className="w-3.5 h-3.5" /> },
    { id: "commentary" as const, label: "Commentary", icon: <MessageSquareIcon className="w-3.5 h-3.5" /> },
    { id: "context" as const, label: "Context", icon: <LandmarkIcon className="w-3.5 h-3.5" /> },
  ];

  const currentSub =
    chapterTools.commentary.subViews.find((v) => v.id === commentarySubTab) ||
    chapterTools.commentary.subViews[0];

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

      {/* TAB 1: COMMENTARY */}
      {activeToolTab === "commentary" && (
        <div role="tabpanel" className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { id: "exposition" as const, label: "Exposition" },
              { id: "notes" as const, label: "Notes" },
              { id: "ubf" as const, label: "UBF" },
              { id: "tyndale" as const, label: "Tyndale Notes" },
            ].map((sub) => {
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

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0F2042] tracking-tight">
                {currentSub.title}
              </h3>
              {commentaryVerseFilter !== "ALL" && (
                <button
                  type="button"
                  onClick={onClearVerseFilter}
                  className="text-[11px] font-semibold text-[#855E1B] hover:underline shrink-0 cursor-pointer"
                >
                  Verse {commentaryVerseFilter} (Clear)
                </button>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 text-xs text-[#161B26] leading-relaxed whitespace-pre-line max-h-[460px] overflow-y-auto overscroll-contain">
              {currentSub.content}
            </div>

            <span className="text-[11px] text-[#64748B] block text-right font-mono">
              Source: {currentSub.source}
            </span>
          </div>
        </div>
      )}

      {/* TAB 2: INTRO */}
      {activeToolTab === "intro" && (
        <div role="tabpanel" className="space-y-3.5 text-xs text-[#475569] max-h-[520px] overflow-y-auto overscroll-contain pr-1">
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B]">
              Chapter Core Message
            </span>
            <h4 className="text-sm font-bold text-[#0F2042]">
              {chapterTools.intro.title}
            </h4>
            <p className="leading-relaxed text-[#161B26]">
              {chapterTools.intro.bigIdea}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B]">
              Key Memory Verse
            </span>
            <p className="text-[#0F2042] scripture-text italic text-sm">
              &ldquo;{chapterTools.intro.keyVerse}&rdquo;
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF5E4]/60 border border-[#C5A059]/35 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5">
                <SparklesIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                <span>AI Theological Exegesis</span>
              </span>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onTriggerAiExegesis("explain")}
                disabled={isAiLoading}
              >
                {isAiLoading ? (
                  <LoaderIcon className="w-3.5 h-3.5 animate-spin text-[#F3E5AB]" />
                ) : (
                  <span>Explain Chapter</span>
                )}
              </Button>
            </div>

            {aiGeneratedText && (
              <div className="p-3.5 rounded-xl bg-white border border-black/8 text-xs text-[#161B26] leading-relaxed whitespace-pre-line">
                {aiGeneratedText}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: IBS */}
      {activeToolTab === "ibs" && (
        <div role="tabpanel" className="space-y-4 text-xs text-[#475569] max-h-[520px] overflow-y-auto overscroll-contain pr-1">
          {/* Dynamic Keywords */}
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
              Frequent Words in {book.name} {selectedChapter}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {dynamicKeywords.map((k) => (
                <span
                  key={k.word}
                  className="px-2.5 py-1 rounded-lg bg-white border border-black/8 text-[11px] text-[#161B26] flex items-center gap-1.5"
                >
                  <span className="font-semibold text-[#0F2042]">{k.word}</span>
                  <span className="text-[10px] font-mono font-bold text-[#855E1B] tabular-nums">
                    {k.occurrences}x
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Personal Observation Notepad */}
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="bible-observation-note"
                className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block"
              >
                Your Chapter Observations
              </label>
              {isNoteSaved && (
                <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                  <CheckIcon className="w-3.5 h-3.5" /> Saved
                </span>
              )}
            </div>

            <textarea
              id="bible-observation-note"
              rows={3}
              value={userObservationNote}
              onChange={(e) => onChangeObservationNote(e.target.value)}
              placeholder="Record key observations, repeated words, and what you see in the text..."
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-black/15 text-[#161B26] text-xs placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] leading-relaxed resize-none"
            />

            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={onSaveObservationNote}
            >
              <SaveIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span>Save Observation Note</span>
            </Button>
          </div>

          {/* SPACEPETS Checklist */}
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B]">
                SPACEPETS Application Framework
              </span>
              <button
                type="button"
                onClick={() => onTriggerAiExegesis("spacepets")}
                disabled={isAiLoading}
                className="text-[11px] font-semibold text-[#0F2042] hover:text-[#855E1B] flex items-center gap-1 cursor-pointer"
              >
                <SparklesIcon className="w-3 h-3 text-[#855E1B]" />
                <span>AI Suggestions</span>
              </button>
            </div>

            <div className="space-y-2">
              {SPACEPETS_LIST.map((item) => {
                const current = spacepetsState[item.letter] || {
                  applied: false,
                  note: "",
                };
                return (
                  <div
                    key={item.letter + item.title}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      current.applied
                        ? "bg-[#FAF5E4] border-[#C5A059]/50"
                        : "bg-white border-black/8"
                    }`}
                  >
                    <label className="flex items-center gap-2 cursor-pointer select-none min-h-[28px]">
                      <input
                        type="checkbox"
                        checked={current.applied}
                        onChange={() => onToggleSpacepets(item.letter)}
                        className="rounded border-black/25 accent-[#0F2042]"
                      />
                      <span className="font-bold text-[#0F2042] text-xs">
                        [{item.letter}] {item.title}
                      </span>
                    </label>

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
          </div>
        </div>
      )}

      {/* TAB 4: CONTEXT */}
      {activeToolTab === "context" && (
        <div role="tabpanel" className="space-y-3.5 text-xs text-[#475569] max-h-[520px] overflow-y-auto overscroll-contain pr-1">
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B]">
              Historical Setting
            </span>
            <p className="text-[#0F2042] font-medium leading-relaxed">
              {chapterTools.context.historicalEra}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block">
              Ancient Customs &amp; Idioms
            </span>
            <ul className="space-y-1.5 list-disc list-inside text-[#161B26]">
              {chapterTools.context.culturalCustoms.map((c, i) => (
                <li key={i} className="leading-relaxed">
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF5E4]/60 border border-[#C5A059]/35 space-y-2.5">
            <label
              htmlFor="bible-context-question"
              className="text-xs font-bold text-[#0F2042] flex items-center gap-1.5"
            >
              <HelpCircleIcon className="w-3.5 h-3.5 text-[#855E1B]" />
              <span>Ask Context Question</span>
            </label>

            <form onSubmit={onAskContextQuestion} className="flex gap-2">
              <input
                id="bible-context-question"
                type="text"
                placeholder="e.g. Why did God rest on the seventh day?"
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

            {contextAnswer && (
              <div className="p-3.5 rounded-xl bg-white border border-black/8 text-xs text-[#161B26] leading-relaxed whitespace-pre-line">
                {contextAnswer}
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
