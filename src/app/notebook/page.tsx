"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useStudies } from "@/hooks/useStudies";
import { deleteStudy, updateStudyStatus } from "@/lib/storage/studies-repo";
import type { UserStudyNote } from "@/lib/storage/user-studies";
import { ALL_BIBLE_BOOKS, getBookBySlug } from "@/lib/bible-data/books-catalog";
import { SPACEPETS_FRAMEWORK } from "@/lib/bible-data/spacepets";
import { FormattedAiText } from "@/components/bible/FormattedAiText";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BookmarkCheckIcon,
  BookOpenIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  DownloadIcon,
  EyeIcon,
  FileTextIcon,
  ListOrderedIcon,
  LoaderIcon,
  PrinterIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
  XIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PillTabs } from "@/components/ui/PillTabs";

type SortOption = "recent" | "canonical" | "completed";
type TestamentFilter = "ALL" | "OT" | "NT";

function resolveAppliedSpacepets(
  answers?: Record<string, { applied: boolean; note: string }>
) {
  if (!answers) return [];
  const results: { label: string; letter: string; note: string }[] = [];
  const seenKeys = new Set<string>();

  for (const fw of SPACEPETS_FRAMEWORK) {
    if (answers[fw.key]?.applied) {
      results.push({
        label: fw.word,
        letter: fw.letter,
        note: answers[fw.key].note || "",
      });
      seenKeys.add(fw.key);
    }
  }

  for (const [k, val] of Object.entries(answers)) {
    if (!val?.applied || seenKeys.has(k) || k.includes("-")) continue;
    const match = SPACEPETS_FRAMEWORK.find((f) => f.letter === k);
    results.push({
      label: match ? match.word : k,
      letter: k,
      note: val.note || "",
    });
  }

  return results;
}

function exportStudiesAsMarkdown(studies: UserStudyNote[]) {
  const lines = studies.map((s) => {
    const obs = s.observations || {};
    const intr = s.interpretations || {};
    const spacepets = resolveAppliedSpacepets(s.spacepetsAnswers)
      .map((item) => `- **[${item.letter}] ${item.label}:** ${item.note || "(Applied)"}`)
      .join("\n");

    const outlineMd = (obs.outlineSections || [])
      .map((sec) => `- **vv. ${sec.startVerse}–${sec.endVerse}:** ${sec.title}`)
      .join("\n");

    const fiveWsMd = [
      obs.characters && `- **Who:** ${obs.characters}`,
      obs.what && `- **What:** ${obs.what}`,
      obs.when && `- **When:** ${obs.when}`,
      obs.where && `- **Where:** ${obs.where}`,
      obs.why && `- **Why:** ${obs.why}`,
      obs.keyVerbsCommands && `- **Key Verbs & Commands:** ${obs.keyVerbsCommands}`,
      obs.repeatedThemes && `- **Repeated Themes:** ${obs.repeatedThemes}`,
    ]
      .filter(Boolean)
      .join("\n");

    const structureLogicMd = [
      obs.genre && `- **Genre / Literary Form:** ${obs.genre}`,
      obs.connectors && `- **Connectors (Therefore/Because):** ${obs.connectors}`,
      obs.contrastsComparisons && `- **Contrasts & Comparisons:** ${obs.contrastsComparisons}`,
      obs.causeAndEffect && `- **Cause & Effect:** ${obs.causeAndEffect}`,
    ]
      .filter(Boolean)
      .join("\n");

    const questionsMd = (obs.questions || []).map((q, i) => `${i + 1}. ${q}`).join("\n");

    const crossRefsMd = (intr.crossReferences || [])
      .map((cr) => `- **${cr.reference}**${cr.insight ? ` — ${cr.insight}` : ""}`)
      .join("\n");

    const contextMd = [
      intr.contextBefore && `- **Preceding Context:** ${intr.contextBefore}`,
      intr.contextAfter && `- **Following Context:** ${intr.contextAfter}`,
      intr.contextReflection && `- **Historical / Book Context:** ${intr.contextReflection}`,
    ]
      .filter(Boolean)
      .join("\n");

    return [
      `## ${s.bookName} ${s.chapterNumber} (${
        s.status === "completed" ? "Completed" : "In Progress"
      })`,
      `_Updated: ${new Date(s.updatedAt).toLocaleDateString()}_`,
      intr.mainIdea ? `\n### Main Idea (One Sentence)\n> ${intr.mainIdea}` : "",
      obs.paraphrase ? `\n### First Impressions\n${obs.paraphrase}` : "",
      structureLogicMd ? `\n### Structure, Genre & Logic\n${structureLogicMd}` : "",
      outlineMd ? `\n### Passage Outline\n${outlineMd}` : "",
      fiveWsMd ? `\n### 5 W's & Key Verbs\n${fiveWsMd}` : "",
      questionsMd ? `\n### Study Questions\n${questionsMd}` : "",
      obs.facts ? `\n### Additional Observations\n${obs.facts}` : "",
      contextMd ? `\n### Immediate & Literary Context\n${contextMd}` : "",
      crossRefsMd ? `\n### Cross-References\n${crossRefsMd}` : "",
      intr.authorIntent ? `\n### Authorial Intent\n${intr.authorIntent}` : "",
      intr.wordStudyNotes ? `\n### Original Language (Strong's)\n${intr.wordStudyNotes}` : "",
      intr.christConnection
        ? `\n### Christ-Centred & Redemptive Link\n${intr.christConnection}`
        : "",
      spacepets ? `\n### SPACEPETS Applications\n${spacepets}` : "",
      s.keyTakeaway ? `\n### Personal Takeaway\n${s.keyTakeaway}` : "",
      s.aiReviewSummary ? `\n### AI Study Review\n${s.aiReviewSummary}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const blob = new Blob(
    [`# IBS Studio — My Studies Notebook\n\n${lines.join("\n\n---\n\n")}\n`],
    {
      type: "text/markdown;charset=utf-8",
    }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ibs-studies-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

function PrintableStudyDossier({ studies }: { studies: UserStudyNote[] }) {
  if (!studies.length) return null;

  return (
    <div className="print-only text-[#111827] font-sans">
      {studies.map((study) => {
        const obs = study.observations || {};
        const intr = study.interpretations || {};
        const appliedSpacepets = resolveAppliedSpacepets(study.spacepetsAnswers);

        return (
          <article key={study.id} className="print-study-dossier space-y-5 pb-6">
            <header className="border-b-2 border-[#0F2042] pb-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest font-bold text-[#855E1B]">
                  IBS Studio &mdash; Personal Exegetical Study
                </p>
                <h1 className="text-2xl font-serif font-bold text-[#0F2042] mt-0.5">
                  {study.bookName} {study.chapterNumber}
                </h1>
                {obs.genre && (
                  <p className="text-xs text-[#475569] mt-0.5">{obs.genre}</p>
                )}
              </div>
              <div className="text-right text-[11px] text-[#475569]">
                <p className="font-bold uppercase tracking-wider text-[#0F2042]">
                  {study.status === "completed" ? "Completed" : "In Progress"}
                </p>
                <p>Updated {new Date(study.updatedAt).toLocaleDateString()}</p>
              </div>
            </header>

            {(intr.mainIdea || intr.christConnection) && (
              <section className="grid grid-cols-2 gap-3 print-avoid-break">
                {intr.mainIdea && (
                  <div className="p-3 rounded-lg border border-black/15 bg-[#FAF7F2]">
                    <h2 className="text-[10px] uppercase font-bold tracking-wider text-[#0F2042] mb-1">
                      Main Idea (One Sentence)
                    </h2>
                    <p className="text-xs leading-relaxed font-medium">{intr.mainIdea}</p>
                  </div>
                )}
                {intr.christConnection && (
                  <div className="p-3 rounded-lg border border-[#C5A059]/60 bg-[#FAF5E4]/60">
                    <h2 className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B] mb-1">
                      Christ-Centred &amp; Redemptive Link
                    </h2>
                    <p className="text-xs leading-relaxed">{intr.christConnection}</p>
                  </div>
                )}
              </section>
            )}

            {obs.paraphrase && (
              <section className="print-avoid-break">
                <h2 className="text-[11px] uppercase font-bold tracking-wider text-[#855E1B] mb-1">
                  First Impressions &amp; Scratchpad
                </h2>
                <p className="text-xs leading-relaxed whitespace-pre-line">{obs.paraphrase}</p>
              </section>
            )}

            {obs.outlineSections && obs.outlineSections.length > 0 && (
              <section className="print-avoid-break space-y-1.5">
                <h2 className="text-[11px] uppercase font-bold tracking-wider text-[#0F2042]">
                  Passage Outline
                </h2>
                <ul className="space-y-1 text-xs">
                  {obs.outlineSections.map((sec) => (
                    <li key={sec.id}>
                      <strong className="font-mono text-[#855E1B]">
                        vv. {sec.startVerse}&ndash;{sec.endVerse}:
                      </strong>{" "}
                      {sec.title}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(obs.characters ||
              obs.what ||
              obs.when ||
              obs.where ||
              obs.why ||
              obs.keyVerbsCommands ||
              obs.repeatedThemes ||
              obs.connectors ||
              obs.contrastsComparisons ||
              obs.causeAndEffect ||
              (obs.questions?.length ?? 0) > 0 ||
              obs.facts) && (
              <section className="print-avoid-break space-y-1.5 text-xs border-t border-black/10 pt-3">
                <h2 className="text-[11px] uppercase font-bold tracking-wider text-[#0F2042]">
                  Observation (&ldquo;What Does It Say?&rdquo;)
                </h2>
                {obs.characters && <p><strong>Who:</strong> {obs.characters}</p>}
                {obs.what && <p><strong>What:</strong> {obs.what}</p>}
                {obs.when && <p><strong>When:</strong> {obs.when}</p>}
                {obs.where && <p><strong>Where:</strong> {obs.where}</p>}
                {obs.why && <p><strong>Why:</strong> {obs.why}</p>}
                {obs.keyVerbsCommands && (
                  <p><strong>Key Verbs &amp; Commands:</strong> {obs.keyVerbsCommands}</p>
                )}
                {obs.repeatedThemes && (
                  <p><strong>Repeated Themes:</strong> {obs.repeatedThemes}</p>
                )}
                {obs.connectors && (
                  <p><strong>Logical Connectors:</strong> {obs.connectors}</p>
                )}
                {obs.contrastsComparisons && (
                  <p><strong>Contrasts &amp; Comparisons:</strong> {obs.contrastsComparisons}</p>
                )}
                {obs.causeAndEffect && (
                  <p><strong>Cause &amp; Effect:</strong> {obs.causeAndEffect}</p>
                )}
                {obs.questions && obs.questions.length > 0 && (
                  <div>
                    <strong>Questions Logged:</strong>
                    <ul className="list-disc pl-5 mt-0.5 space-y-0.5">
                      {obs.questions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {obs.facts && (
                  <p className="whitespace-pre-line">
                    <strong>Additional Observations:</strong> {obs.facts}
                  </p>
                )}
              </section>
            )}

            {(intr.contextBefore ||
              intr.contextAfter ||
              intr.authorIntent ||
              intr.wordStudyNotes ||
              (intr.crossReferences?.length ?? 0) > 0) && (
              <section className="print-avoid-break space-y-1.5 text-xs border-t border-black/10 pt-3">
                <h2 className="text-[11px] uppercase font-bold tracking-wider text-[#0F2042]">
                  Interpretation (&ldquo;What Does It Mean?&rdquo;)
                </h2>
                {intr.contextBefore && (
                  <p><strong>Preceding Context:</strong> {intr.contextBefore}</p>
                )}
                {intr.contextAfter && (
                  <p><strong>Following Context:</strong> {intr.contextAfter}</p>
                )}
                {intr.authorIntent && (
                  <p className="whitespace-pre-line">
                    <strong>Authorial Intent:</strong> {intr.authorIntent}
                  </p>
                )}
                {intr.crossReferences && intr.crossReferences.length > 0 && (
                  <div>
                    <strong>Cross-References:</strong>
                    <ul className="list-disc pl-5 mt-0.5 space-y-0.5">
                      {intr.crossReferences.map((cr) => (
                        <li key={cr.id}>
                          <strong>{cr.reference}</strong>
                          {cr.insight ? ` — ${cr.insight}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {intr.wordStudyNotes && (
                  <p className="whitespace-pre-line">
                    <strong>Original Language (Strong&apos;s):</strong> {intr.wordStudyNotes}
                  </p>
                )}
              </section>
            )}

            {appliedSpacepets.length > 0 && (
              <section className="print-avoid-break space-y-1.5 text-xs border-t border-black/10 pt-3">
                <h2 className="text-[11px] uppercase font-bold tracking-wider text-[#855E1B]">
                  SPACEPETS Applications
                </h2>
                {appliedSpacepets.map((sp, idx) => (
                  <p key={`${sp.letter}-${idx}`}>
                    <strong>[{sp.letter}] {sp.label}:</strong> {sp.note || "(Applied)"}
                  </p>
                ))}
              </section>
            )}

            {study.keyTakeaway && (
              <section className="print-avoid-break space-y-1 text-xs border-t border-black/10 pt-3">
                <h2 className="text-[11px] uppercase font-bold tracking-wider text-[#855E1B]">
                  Personal Takeaway &amp; Prayer
                </h2>
                <p className="whitespace-pre-line leading-relaxed">{study.keyTakeaway}</p>
              </section>
            )}

            {study.aiReviewSummary && (
              <section className="space-y-1 text-xs border-t border-black/10 pt-3">
                <h2 className="text-[11px] uppercase font-bold tracking-wider text-[#855E1B]">
                  AI Pastoral &amp; Exegetical Review
                </h2>
                <FormattedAiText text={study.aiReviewSummary} />
              </section>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default function NotebookPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { studies, loading, error, retry } = useStudies();

  // Filter & Sort State
  const [statusFilter, setStatusFilter] = useState<"ALL" | "in-progress" | "completed">("ALL");
  const [testamentFilter, setTestamentFilter] = useState<TestamentFilter>("ALL");
  const [bookFilter, setBookFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [searchQuery, setSearchQuery] = useState("");

  // Action & Modal States
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingStatusId, setTogglingStatusId] = useState<string | null>(null);
  const [activeViewStudy, setActiveViewStudy] = useState<UserStudyNote | null>(null);
  const [printTargetStudies, setPrintTargetStudies] = useState<UserStudyNote[]>([]);

  // New Study Picker Modal State
  const [isNewStudyOpen, setIsNewStudyOpen] = useState(false);
  const [pickerTestament, setPickerTestament] = useState<TestamentFilter>("ALL");
  const [pickerBookSlug, setPickerBookSlug] = useState<string>("genesis");
  const [pickerChapter, setPickerChapter] = useState<number>(1);

  useEffect(() => {
    if (!activeViewStudy && !isNewStudyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveViewStudy(null);
        setIsNewStudyOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeViewStudy, isNewStudyOpen]);

  // Books present in user's saved studies (respecting testament filter), sorted canonically
  const availableSavedBooks = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; order: number }>();
    for (const s of studies) {
      const meta = getBookBySlug(s.bookSlug);
      if (testamentFilter !== "ALL" && meta?.testament !== testamentFilter) continue;
      if (!map.has(s.bookSlug)) {
        map.set(s.bookSlug, {
          slug: s.bookSlug,
          name: s.bookName || meta?.name || s.bookSlug,
          order: meta?.order ?? 999,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.order - b.order);
  }, [studies, testamentFilter]);

  useEffect(() => {
    if (
      bookFilter !== "ALL" &&
      !availableSavedBooks.some((b) => b.slug === bookFilter)
    ) {
      setBookFilter("ALL");
    }
  }, [availableSavedBooks, bookFilter]);

  // Filtered & Sorted Studies
  const filteredStudies = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const filtered = studies.filter((study) => {
      if (statusFilter !== "ALL" && study.status !== statusFilter) return false;

      const meta = getBookBySlug(study.bookSlug);
      if (testamentFilter !== "ALL" && meta?.testament !== testamentFilter) {
        return false;
      }

      if (bookFilter !== "ALL" && study.bookSlug !== bookFilter) {
        return false;
      }

      if (!q) return true;

      const obs = study.observations || {};
      const intr = study.interpretations || {};
      const searchableBlob = [
        study.bookName,
        `${study.bookName} ${study.chapterNumber}`,
        obs.genre,
        obs.paraphrase,
        obs.characters,
        obs.what,
        obs.when,
        obs.where,
        obs.why,
        obs.keyVerbsCommands,
        obs.repeatedThemes,
        obs.connectors,
        obs.contrastsComparisons,
        obs.causeAndEffect,
        obs.facts,
        ...(obs.questions || []),
        ...(obs.outlineSections || []).map((s) => s.title),
        intr.mainIdea,
        intr.christConnection,
        intr.authorIntent,
        intr.wordStudyNotes,
        intr.contextBefore,
        intr.contextAfter,
        ...(intr.crossReferences || []).map((c) => `${c.reference} ${c.insight}`),
        study.keyTakeaway,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableBlob.includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "canonical") {
        const orderA = getBookBySlug(a.bookSlug)?.order ?? 999;
        const orderB = getBookBySlug(b.bookSlug)?.order ?? 999;
        if (orderA !== orderB) return orderA - orderB;
        return a.chapterNumber - b.chapterNumber;
      }
      if (sortBy === "completed") {
        if (a.status !== b.status) {
          return a.status === "completed" ? -1 : 1;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [studies, statusFilter, testamentFilter, bookFilter, searchQuery, sortBy]);

  const hasActiveFilters =
    statusFilter !== "ALL" ||
    testamentFilter !== "ALL" ||
    bookFilter !== "ALL" ||
    searchQuery.trim().length > 0;

  const clearAllFilters = () => {
    setStatusFilter("ALL");
    setTestamentFilter("ALL");
    setBookFilter("ALL");
    setSearchQuery("");
  };

  // Trigger clean dossier print
  const triggerPrintStudies = (targets: UserStudyNote[]) => {
    if (!targets.length || typeof window === "undefined") return;
    setPrintTargetStudies(targets);
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print();
      }, 60);
    });
  };

  const handleToggleStatus = async (study: UserStudyNote) => {
    if (!user?.uid) return;
    const nextStatus: UserStudyNote["status"] =
      study.status === "completed" ? "in-progress" : "completed";
    setTogglingStatusId(study.id);
    try {
      await updateStudyStatus(
        user.uid,
        study.bookSlug,
        study.chapterNumber,
        nextStatus
      );
      if (activeViewStudy?.id === study.id) {
        setActiveViewStudy({
          ...activeViewStudy,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error("Failed to update study status:", err);
    } finally {
      setTogglingStatusId(null);
    }
  };

  const handleConfirmDelete = async (study: UserStudyNote) => {
    if (!user?.uid) return;
    setDeletingId(study.id);
    try {
      await deleteStudy(user.uid, study.bookSlug, study.chapterNumber);
      setConfirmDeleteId(null);
      if (activeViewStudy?.id === study.id) {
        setActiveViewStudy(null);
      }
    } catch (err) {
      console.error("Failed to delete study:", err);
    } finally {
      setDeletingId(null);
    }
  };

  // New Study Picker Helpers
  const pickerBooks = useMemo(() => {
    if (pickerTestament === "ALL") return ALL_BIBLE_BOOKS;
    return ALL_BIBLE_BOOKS.filter((b) => b.testament === pickerTestament);
  }, [pickerTestament]);

  const selectedPickerBook = useMemo(() => {
    return (
      pickerBooks.find((b) => b.slug === pickerBookSlug) ||
      pickerBooks[0] ||
      ALL_BIBLE_BOOKS[0]
    );
  }, [pickerBooks, pickerBookSlug]);

  useEffect(() => {
    if (selectedPickerBook && pickerChapter > selectedPickerBook.chaptersCount) {
      setPickerChapter(1);
    }
  }, [selectedPickerBook, pickerChapter]);

  const existingPickerStudy = useMemo(() => {
    return studies.find(
      (s) =>
        s.bookSlug.toLowerCase() === selectedPickerBook.slug.toLowerCase() &&
        s.chapterNumber === pickerChapter
    );
  }, [studies, selectedPickerBook.slug, pickerChapter]);

  return (
    <AppLayout>
      {/* Clean Print-Only Full Study Dossier */}
      <PrintableStudyDossier
        studies={printTargetStudies.length ? printTargetStudies : filteredStudies}
      />

      {/* Interactive Screen UI */}
      <div className="no-print space-y-6 sm:space-y-8 max-w-6xl mx-auto pb-12">
        {/* Notebook Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-black/8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5E4] text-[#855E1B] border border-[#C5A059]/40 text-xs font-semibold mb-2">
              <BookmarkCheckIcon className="w-3.5 h-3.5 text-[#9E7324]" />
              <span>Personal Exegetical Archive</span>
            </div>
            <h1 className="text-3xl font-serif font-bold text-[#0F2042] tracking-tight">
              My Studies Notebook
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] mt-1">
              Every outline, 5 W&apos;s observation, cross-reference, main idea, Christ link, and SPACEPETS application you&apos;ve saved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filteredStudies.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportStudiesAsMarkdown(filteredStudies)}
                >
                  <DownloadIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                  <span>Export .md</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => triggerPrintStudies(filteredStudies)}
                >
                  <PrinterIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                  <span>Print Notes</span>
                </Button>
              </>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsNewStudyOpen(true)}
            >
              <BookOpenIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span>New Study</span>
            </Button>
          </div>
        </div>

        {/* Search, Status, Testament, Book & Sort Controls */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <label htmlFor="notebook-search" className="sr-only">
                Search saved studies
              </label>
              <SearchIcon className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="notebook-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books, main ideas, cross-refs, notes..."
                className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] shadow-xs"
              />
            </div>

            <PillTabs
              items={[
                { id: "ALL" as const, label: "All Studies" },
                { id: "in-progress" as const, label: "In Progress" },
                { id: "completed" as const, label: "Completed" },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
              ariaLabel="Filter studies by status"
              layoutId="notebook-filter-pill"
              size="sm"
              className="self-start sm:self-auto"
            />
          </div>

          {studies.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {/* Testament Quick Filter */}
                <div className="inline-flex items-center rounded-full bg-white border border-black/10 p-0.5 text-[11px] font-semibold">
                  {(
                    [
                      { id: "ALL" as const, label: "All" },
                      { id: "OT" as const, label: "Old Testament" },
                      { id: "NT" as const, label: "New Testament" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTestamentFilter(opt.id)}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                        testamentFilter === opt.id
                          ? "bg-[#0F2042] text-white"
                          : "text-[#475569] hover:text-[#0F2042]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Book Filter */}
                <select
                  aria-label="Filter by book"
                  value={bookFilter}
                  onChange={(e) => setBookFilter(e.target.value)}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-white border border-black/12 text-xs font-semibold text-[#0F2042] focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Saved Books ({availableSavedBooks.length})</option>
                  {availableSavedBooks.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-[#855E1B] hover:text-[#0F2042] cursor-pointer px-2 py-1"
                  >
                    Clear filters
                  </button>
                )}

                <label htmlFor="notebook-sort" className="text-[11px] font-semibold text-[#64748B]">
                  Sort:
                </label>
                <select
                  id="notebook-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-white border border-black/12 text-xs font-semibold text-[#0F2042] focus:outline-none cursor-pointer"
                >
                  <option value="recent">Recently Updated</option>
                  <option value="canonical">Biblical Book Order</option>
                  <option value="completed">Completed First</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Loading / Error / Empty / List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="rounded-3xl bg-white border border-black/6 p-6 h-56 space-y-4"
              >
                <div className="h-5 w-40 rounded bg-[#EAE3D5]" />
                <div className="h-16 w-full rounded-xl bg-[#EAE3D5]/70" />
                <div className="h-4 w-32 rounded bg-[#EAE3D5]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl surface-elevated p-6 sm:p-8 border border-rose-200 bg-rose-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircleIcon className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-[#0F2042]">
                  Couldn&apos;t load your notebook
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">{error}</p>
              </div>
            </div>
            <Button variant="primary" size="md" onClick={retry} className="shrink-0">
              <RefreshIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span>Retry</span>
            </Button>
          </div>
        ) : filteredStudies.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl surface-elevated space-y-4">
            <FileTextIcon className="w-12 h-12 text-[#9E7324]/60 mx-auto" />
            <h2 className="text-lg font-bold text-[#0F2042]">
              {studies.length === 0 ? "No Saved Studies Yet" : "No Matching Studies"}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] max-w-sm mx-auto leading-relaxed">
              {studies.length === 0
                ? "Start a new chapter study directly in Study Studio to record observations, cross-references, main ideas, and SPACEPETS applications."
                : "Try adjusting your search, testament, book, or status filters."}
            </p>
            {studies.length === 0 ? (
              <Button
                variant="primary"
                size="md"
                hasTrailingIcon
                onClick={() => setIsNewStudyOpen(true)}
              >
                <span>Start New Study</span>
                <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
              </Button>
            ) : (
              <Button variant="soft" size="md" onClick={clearAllFilters}>
                Clear All Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredStudies.map((study) => {
              const obs = study.observations || {};
              const intr = study.interpretations || {};
              const appliedSpacepets = resolveAppliedSpacepets(study.spacepetsAnswers);
              const outlineCount = obs.outlineSections?.length || 0;
              const crossRefCount = intr.crossReferences?.length || 0;
              const questionCount = obs.questions?.length || 0;
              const isConfirming = confirmDeleteId === study.id;
              const isDeleting = deletingId === study.id;
              const isTogglingStatus = togglingStatusId === study.id;
              const isCompleted = study.status === "completed";

              const primarySummary =
                intr.mainIdea || obs.paraphrase || study.keyTakeaway || obs.facts || "";

              return (
                <div
                  key={study.id}
                  className="rounded-3xl surface-elevated p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-lg font-serif font-bold text-[#0F2042] block">
                          {study.bookName} {study.chapterNumber}
                        </span>
                        {obs.genre && (
                          <span className="text-[11px] font-medium text-[#855E1B]">
                            {obs.genre}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                        >
                          {isCompleted ? "Completed" : "In Progress"}
                        </span>

                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(study)}
                          disabled={isTogglingStatus}
                          title={
                            isCompleted
                              ? "Reopen study as In Progress"
                              : "Mark study as Completed"
                          }
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                            isCompleted
                              ? "bg-white border-black/12 text-[#475569] hover:text-[#0F2042]"
                              : "bg-[#FAF5E4] border-[#C5A059]/45 text-[#855E1B] hover:bg-[#F3E5AB]/70"
                          }`}
                        >
                          {isTogglingStatus ? (
                            <LoaderIcon className="w-3 h-3 animate-spin" />
                          ) : (
                            <CheckIcon className="w-3 h-3" />
                          )}
                          <span>{isCompleted ? "Reopen" : "Complete"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Metadata Counters */}
                    {(outlineCount > 0 || crossRefCount > 0 || questionCount > 0) && (
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                        {outlineCount > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-black/8 text-[#0F2042] tabular-nums">
                            {outlineCount} Outline {outlineCount === 1 ? "Section" : "Sections"}
                          </span>
                        )}
                        {crossRefCount > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-black/8 text-[#0F2042] tabular-nums">
                            {crossRefCount} Cross-{crossRefCount === 1 ? "Ref" : "Refs"}
                          </span>
                        )}
                        {questionCount > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-900 tabular-nums">
                            {questionCount} {questionCount === 1 ? "Question" : "Questions"}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Main Idea or Primary Observation Callout */}
                    {primarySummary && (
                      <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-black/8 text-xs">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#855E1B] block mb-1">
                          {intr.mainIdea
                            ? "Main Idea (One Sentence)"
                            : obs.paraphrase
                            ? "First Impressions"
                            : "Study Notes"}
                        </span>
                        <p className="text-[#161B26] line-clamp-3 leading-relaxed font-medium">
                          {primarySummary}
                        </p>
                      </div>
                    )}

                    {/* Christ-Centred Link Preview */}
                    {intr.christConnection && (
                      <div className="text-xs text-[#475569]">
                        <span className="font-bold text-[#855E1B] block mb-0.5">
                          Christ-Centred Link
                        </span>
                        <p className="line-clamp-2 leading-relaxed">{intr.christConnection}</p>
                      </div>
                    )}

                    {/* Applied SPACEPETS Pills */}
                    {appliedSpacepets.length > 0 && (
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block mb-1.5">
                          Applied SPACEPETS ({appliedSpacepets.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {appliedSpacepets.map((item, idx) => (
                            <span
                              key={`${item.letter}-${idx}`}
                              className="px-2.5 py-0.5 rounded-md bg-[#FAF5E4] border border-[#C5A059]/35 text-[11px] font-semibold text-[#0F2042]"
                              title={`${item.label}: ${item.note}`}
                            >
                              {item.letter}
                              {item.note
                                ? ` • ${item.note.slice(0, 20)}${item.note.length > 20 ? "…" : ""}`
                                : ` • ${item.label}`}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-black/8 text-xs">
                    <div className="flex items-center gap-1.5 text-[#64748B]">
                      <ClockIcon className="w-3.5 h-3.5" />
                      <span>Updated {new Date(study.updatedAt).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => void handleConfirmDelete(study)}
                            disabled={isDeleting}
                          >
                            {isDeleting ? "Deleting..." : "Confirm"}
                          </Button>
                          <Button
                            variant="soft"
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <>
                          <IconButton
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteId(study.id)}
                            aria-label={`Delete ${study.bookName} ${study.chapterNumber} study`}
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                          </IconButton>

                          <Button
                            variant="soft"
                            size="sm"
                            onClick={() => setActiveViewStudy(study)}
                          >
                            <EyeIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                            <span>View Notes</span>
                          </Button>
                        </>
                      )}

                      <Link
                        href={`/study/${study.bookSlug}/${study.chapterNumber}`}
                        className="inline-flex items-center gap-1 font-bold text-[#855E1B] hover:text-[#0F2042] hover:underline transition-colors pl-1"
                      >
                        <span>Open in Studio</span>
                        <ChevronRightIcon className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* FULL STUDY NOTES VIEWER MODAL */}
        <AnimatePresence>
          {activeViewStudy && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="study-viewer-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.2 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                onClick={() => setActiveViewStudy(null)}
                className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25 } }}
                exit={{ opacity: 0, scale: 0.99, y: -8, transition: { duration: 0.15 } }}
                className="relative z-10 w-full max-w-3xl max-h-[88vh] overflow-y-auto overscroll-contain rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-8 space-y-6 text-[#161B26]"
              >
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/8">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2
                        id="study-viewer-title"
                        className="text-2xl font-serif font-bold text-[#0F2042]"
                      >
                        {activeViewStudy.bookName} {activeViewStudy.chapterNumber}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          activeViewStudy.status === "completed"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {activeViewStudy.status === "completed" ? "Completed" : "In Progress"}
                      </span>

                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(activeViewStudy)}
                        disabled={togglingStatusId === activeViewStudy.id}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF5E4] border border-[#C5A059]/45 text-[#855E1B] hover:bg-[#F3E5AB]/70 transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        {togglingStatusId === activeViewStudy.id ? (
                          <LoaderIcon className="w-3 h-3 animate-spin" />
                        ) : (
                          <CheckCircleIcon className="w-3 h-3" />
                        )}
                        <span>
                          {activeViewStudy.status === "completed"
                            ? "Reopen as In Progress"
                            : "Mark Completed"}
                        </span>
                      </button>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      {activeViewStudy.observations?.genre
                        ? `${activeViewStudy.observations.genre} • `
                        : ""}
                      Last updated {new Date(activeViewStudy.updatedAt).toLocaleString()}
                    </p>
                  </div>

                  <IconButton
                    variant="ghost"
                    size="sm"
                    aria-label="Close study viewer"
                    onClick={() => setActiveViewStudy(null)}
                  >
                    <XIcon className="w-5 h-5" />
                  </IconButton>
                </div>

                {/* Main Idea & Christ-Centred Link */}
                {(activeViewStudy.interpretations?.mainIdea ||
                  activeViewStudy.interpretations?.christConnection) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeViewStudy.interpretations?.mainIdea && (
                      <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/10 space-y-1">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#0F2042] block">
                          Main Idea (One Sentence)
                        </span>
                        <p className="text-xs text-[#161B26] font-medium leading-relaxed">
                          {activeViewStudy.interpretations.mainIdea}
                        </p>
                      </div>
                    )}
                    {activeViewStudy.interpretations?.christConnection && (
                      <div className="p-4 rounded-2xl bg-[#FAF5E4]/65 border border-[#C5A059]/45 space-y-1">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B] block">
                          Christ-Centred &amp; Redemptive Link
                        </span>
                        <p className="text-xs text-[#161B26] leading-relaxed">
                          {activeViewStudy.interpretations.christConnection}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* First Impressions */}
                {activeViewStudy.observations?.paraphrase && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B] block">
                      First Impressions &amp; Scratchpad
                    </span>
                    <p className="text-xs text-[#161B26] leading-relaxed whitespace-pre-line">
                      {activeViewStudy.observations.paraphrase}
                    </p>
                  </div>
                )}

                {/* Outline Sections */}
                {activeViewStudy.observations?.outlineSections &&
                  activeViewStudy.observations.outlineSections.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs uppercase font-bold tracking-wider text-[#475569] flex items-center gap-1.5">
                        <ListOrderedIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                        <span>Passage Outline</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeViewStudy.observations.outlineSections.map((sec) => (
                          <div
                            key={sec.id}
                            className="p-3 rounded-xl bg-[#FAF7F2] border border-black/8 text-xs flex items-center justify-between gap-2"
                          >
                            <span className="font-semibold text-[#0F2042]">{sec.title}</span>
                            <span className="font-mono font-bold text-[#855E1B] tabular-nums">
                              vv. {sec.startVerse}&ndash;{sec.endVerse}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Observations: 5 W's, Verbs, Logic, Questions, Extra Facts */}
                {(activeViewStudy.observations?.characters ||
                  activeViewStudy.observations?.what ||
                  activeViewStudy.observations?.when ||
                  activeViewStudy.observations?.where ||
                  activeViewStudy.observations?.why ||
                  activeViewStudy.observations?.keyVerbsCommands ||
                  activeViewStudy.observations?.repeatedThemes ||
                  activeViewStudy.observations?.connectors ||
                  activeViewStudy.observations?.contrastsComparisons ||
                  activeViewStudy.observations?.causeAndEffect ||
                  (activeViewStudy.observations?.questions?.length ?? 0) > 0 ||
                  activeViewStudy.observations?.facts) && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2.5 text-xs">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#0F2042] block">
                      Observation Notes (&ldquo;What Does It Say?&rdquo;)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeViewStudy.observations?.characters && (
                        <p>
                          <strong>Who:</strong> {activeViewStudy.observations.characters}
                        </p>
                      )}
                      {activeViewStudy.observations?.what && (
                        <p>
                          <strong>What:</strong> {activeViewStudy.observations.what}
                        </p>
                      )}
                      {activeViewStudy.observations?.when && (
                        <p>
                          <strong>When:</strong> {activeViewStudy.observations.when}
                        </p>
                      )}
                      {activeViewStudy.observations?.where && (
                        <p>
                          <strong>Where:</strong> {activeViewStudy.observations.where}
                        </p>
                      )}
                      {activeViewStudy.observations?.why && (
                        <p className="sm:col-span-2">
                          <strong>Why:</strong> {activeViewStudy.observations.why}
                        </p>
                      )}
                    </div>
                    {activeViewStudy.observations?.keyVerbsCommands && (
                      <p>
                        <strong>Key Verbs &amp; Commands:</strong>{" "}
                        {activeViewStudy.observations.keyVerbsCommands}
                      </p>
                    )}
                    {activeViewStudy.observations?.repeatedThemes && (
                      <p>
                        <strong>Repeated Themes:</strong>{" "}
                        {activeViewStudy.observations.repeatedThemes}
                      </p>
                    )}
                    {activeViewStudy.observations?.connectors && (
                      <p>
                        <strong>Logical Connectors:</strong>{" "}
                        {activeViewStudy.observations.connectors}
                      </p>
                    )}
                    {activeViewStudy.observations?.contrastsComparisons && (
                      <p>
                        <strong>Contrasts &amp; Comparisons:</strong>{" "}
                        {activeViewStudy.observations.contrastsComparisons}
                      </p>
                    )}
                    {activeViewStudy.observations?.causeAndEffect && (
                      <p>
                        <strong>Cause &amp; Effect:</strong>{" "}
                        {activeViewStudy.observations.causeAndEffect}
                      </p>
                    )}
                    {activeViewStudy.observations?.questions &&
                      activeViewStudy.observations.questions.length > 0 && (
                        <div>
                          <strong>Questions Logged:</strong>
                          <ul className="list-disc pl-5 mt-1 space-y-0.5">
                            {activeViewStudy.observations.questions.map((q, idx) => (
                              <li key={idx}>{q}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {activeViewStudy.observations?.facts && (
                      <p className="whitespace-pre-line">
                        <strong>Additional Observations:</strong>{" "}
                        {activeViewStudy.observations.facts}
                      </p>
                    )}
                  </div>
                )}

                {/* Interpretation: Context, Cross-References, Intent, Word Study */}
                {(activeViewStudy.interpretations?.contextBefore ||
                  activeViewStudy.interpretations?.contextAfter ||
                  activeViewStudy.interpretations?.authorIntent ||
                  activeViewStudy.interpretations?.wordStudyNotes ||
                  (activeViewStudy.interpretations?.crossReferences?.length ?? 0) > 0) && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2.5 text-xs">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#0F2042] block">
                      Interpretation Notes (&ldquo;What Does It Mean?&rdquo;)
                    </span>
                    {activeViewStudy.interpretations?.contextBefore && (
                      <p>
                        <strong>Preceding Context:</strong>{" "}
                        {activeViewStudy.interpretations.contextBefore}
                      </p>
                    )}
                    {activeViewStudy.interpretations?.contextAfter && (
                      <p>
                        <strong>Following Context:</strong>{" "}
                        {activeViewStudy.interpretations.contextAfter}
                      </p>
                    )}
                    {activeViewStudy.interpretations?.authorIntent && (
                      <p className="whitespace-pre-line">
                        <strong>Authorial Intent:</strong>{" "}
                        {activeViewStudy.interpretations.authorIntent}
                      </p>
                    )}
                    {activeViewStudy.interpretations?.crossReferences &&
                      activeViewStudy.interpretations.crossReferences.length > 0 && (
                        <div>
                          <strong>Cross-References:</strong>
                          <ul className="list-disc pl-5 mt-1 space-y-0.5">
                            {activeViewStudy.interpretations.crossReferences.map((cr) => (
                              <li key={cr.id}>
                                <span className="font-semibold text-[#855E1B]">
                                  {cr.reference}
                                </span>
                                {cr.insight ? ` — ${cr.insight}` : ""}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {activeViewStudy.interpretations?.wordStudyNotes && (
                      <p className="whitespace-pre-line">
                        <strong>Original Language (Strong&apos;s):</strong>{" "}
                        {activeViewStudy.interpretations.wordStudyNotes}
                      </p>
                    )}
                  </div>
                )}

                {/* Applied SPACEPETS */}
                {resolveAppliedSpacepets(activeViewStudy.spacepetsAnswers).length > 0 && (
                  <div className="p-4 rounded-2xl bg-[#FAF5E4]/55 border border-[#C5A059]/35 space-y-2 text-xs">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B] block">
                      SPACEPETS Personal Applications
                    </span>
                    <div className="space-y-1.5">
                      {resolveAppliedSpacepets(activeViewStudy.spacepetsAnswers).map(
                        (sp, idx) => (
                          <p key={`${sp.letter}-${idx}`}>
                            <strong className="text-[#0F2042]">
                              [{sp.letter}] {sp.label}:
                            </strong>{" "}
                            {sp.note || "(Applied)"}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Personal Takeaway */}
                {activeViewStudy.keyTakeaway && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-1 text-xs">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B] block">
                      Personal Takeaway &amp; Prayer
                    </span>
                    <p className="leading-relaxed whitespace-pre-line">
                      {activeViewStudy.keyTakeaway}
                    </p>
                  </div>
                )}

                {/* Saved AI Review */}
                {activeViewStudy.aiReviewSummary && (
                  <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-black/8 space-y-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#855E1B] flex items-center gap-1">
                      <SparklesIcon className="w-3.5 h-3.5" />
                      AI Pastoral &amp; Exegetical Review
                    </span>
                    <FormattedAiText text={activeViewStudy.aiReviewSummary} />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/8">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => exportStudiesAsMarkdown([activeViewStudy])}
                    >
                      <DownloadIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                      <span>Export (.md)</span>
                    </Button>

                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => triggerPrintStudies([activeViewStudy])}
                    >
                      <PrinterIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                      <span>Print This Study</span>
                    </Button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="soft"
                      size="md"
                      onClick={() => setActiveViewStudy(null)}
                    >
                      Close
                    </Button>
                    <Button
                      href={`/study/${activeViewStudy.bookSlug}/${activeViewStudy.chapterNumber}`}
                      variant="primary"
                      size="md"
                      hasTrailingIcon
                    >
                      <span>Edit in Studio</span>
                      <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* NEW STUDY BOOK & CHAPTER PICKER MODAL */}
        <AnimatePresence>
          {isNewStudyOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-study-picker-title"
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.2 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                onClick={() => setIsNewStudyOpen(false)}
                className="fixed inset-0 bg-[#0F2042]/45 backdrop-blur-xs"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.22 } }}
                exit={{ opacity: 0, scale: 0.99, y: -8, transition: { duration: 0.15 } }}
                className="relative z-10 w-full max-w-md rounded-3xl surface-elevated bg-white border border-black/10 p-6 sm:p-7 space-y-5 text-[#161B26]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#855E1B]">
                      Study Studio
                    </span>
                    <h2
                      id="new-study-picker-title"
                      className="text-xl font-serif font-bold text-[#0F2042]"
                    >
                      Start a Chapter Study
                    </h2>
                    <p className="text-xs text-[#475569] mt-0.5">
                      Choose any Bible book and chapter to launch directly in the 5-Stage Guided Wizard.
                    </p>
                  </div>

                  <IconButton
                    variant="ghost"
                    size="sm"
                    aria-label="Close new study picker"
                    onClick={() => setIsNewStudyOpen(false)}
                  >
                    <XIcon className="w-5 h-5" />
                  </IconButton>
                </div>

                {/* Testament Filter */}
                <PillTabs
                  items={[
                    { id: "ALL" as const, label: "All 66 Books" },
                    { id: "OT" as const, label: "Old Testament" },
                    { id: "NT" as const, label: "New Testament" },
                  ]}
                  value={pickerTestament}
                  onChange={(next) => {
                    setPickerTestament(next);
                    const firstInList =
                      next === "ALL"
                        ? ALL_BIBLE_BOOKS[0]
                        : ALL_BIBLE_BOOKS.find((b) => b.testament === next);
                    if (firstInList) {
                      setPickerBookSlug(firstInList.slug);
                      setPickerChapter(1);
                    }
                  }}
                  ariaLabel="Filter books by testament"
                  layoutId="new-study-testament-pill"
                  fullWidth
                  size="sm"
                />

                {/* Book & Chapter Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="picker-book"
                      className="block text-xs font-bold text-[#0F2042] mb-1"
                    >
                      Book
                    </label>
                    <select
                      id="picker-book"
                      value={selectedPickerBook.slug}
                      onChange={(e) => {
                        setPickerBookSlug(e.target.value);
                        setPickerChapter(1);
                      }}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs font-semibold text-[#0F2042] focus:outline-none focus:border-[#0F2042] cursor-pointer"
                    >
                      {pickerBooks.map((b) => (
                        <option key={b.slug} value={b.slug}>
                          {b.name} ({b.chaptersCount} ch.)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="picker-chapter"
                      className="block text-xs font-bold text-[#0F2042] mb-1"
                    >
                      Chapter
                    </label>
                    <select
                      id="picker-chapter"
                      value={pickerChapter}
                      onChange={(e) => setPickerChapter(parseInt(e.target.value, 10) || 1)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-black/15 text-xs font-semibold text-[#855E1B] focus:outline-none focus:border-[#0F2042] cursor-pointer tabular-nums"
                    >
                      {Array.from(
                        { length: selectedPickerBook.chaptersCount },
                        (_, i) => i + 1
                      ).map((ch) => (
                        <option key={ch} value={ch}>
                          Ch. {ch}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Book Meta & Existing Status Preview */}
                <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-black/8 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-[#0F2042] block">
                      {selectedPickerBook.name} {pickerChapter}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {selectedPickerBook.genre} • {selectedPickerBook.author}
                    </span>
                  </div>
                  {existingPickerStudy ? (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shrink-0 ${
                        existingPickerStudy.status === "completed"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {existingPickerStudy.status === "completed" ? "Completed" : "In Progress"}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-black/10 text-[#475569] shrink-0">
                      New
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="soft"
                    size="md"
                    onClick={() => setIsNewStudyOpen(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    hasTrailingIcon
                    onClick={() => {
                      setIsNewStudyOpen(false);
                      router.push(`/study/${selectedPickerBook.slug}/${pickerChapter}`);
                    }}
                    className="flex-[2]"
                  >
                    <span>
                      {existingPickerStudy?.status === "completed"
                        ? "Review in Studio"
                        : existingPickerStudy
                        ? "Resume in Studio"
                        : "Launch in Study Studio"}
                    </span>
                    <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
