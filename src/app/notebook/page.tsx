"use client";

import { useState } from "react";
import Link from "next/link";
import { AppLayout } from "@/components/app/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useStudies } from "@/hooks/useStudies";
import { deleteStudy } from "@/lib/storage/studies-repo";
import type { UserStudyNote } from "@/lib/storage/user-studies";
import {
  BookmarkCheckIcon,
  BookOpenIcon,
  ClockIcon,
  ArrowRightIcon,
  SearchIcon,
  FileTextIcon,
  PrinterIcon,
  ChevronRightIcon,
  TrashIcon,
  DownloadIcon,
  AlertCircleIcon,
  RefreshIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { PillTabs } from "@/components/ui/PillTabs";

function exportStudiesAsMarkdown(studies: UserStudyNote[]) {
  const lines = studies.map((s) => {
    const spacepets = Object.entries(s.spacepetsAnswers || {})
      .filter(([, v]) => v?.applied)
      .map(([letter, v]) => `- **[${letter}]** ${v.note || "(Applied)"}`)
      .join("\n");

    return [
      `## ${s.bookName} ${s.chapterNumber} (${s.status === "completed" ? "Completed" : "In Progress"})`,
      `_Updated: ${new Date(s.updatedAt).toLocaleDateString()}_`,
      s.observations?.paraphrase ? `\n### Paraphrase\n${s.observations.paraphrase}` : "",
      s.observations?.facts ? `\n### Observations\n${s.observations.facts}` : "",
      s.interpretations?.authorIntent ? `\n### Authorial Intent\n${s.interpretations.authorIntent}` : "",
      s.interpretations?.wordStudyNotes ? `\n### Word Study\n${s.interpretations.wordStudyNotes}` : "",
      spacepets ? `\n### SPACEPETS Applications\n${spacepets}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const blob = new Blob([`# IBS Studio — My Studies Notebook\n\n${lines.join("\n\n---\n\n")}\n`], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ibs-studies-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function NotebookPage() {
  const { user } = useAuth();
  const { studies, loading, error, retry } = useStudies();
  const [statusFilter, setStatusFilter] = useState<"ALL" | "in-progress" | "completed">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredStudies = studies.filter((study) => {
    const matchesStatus =
      statusFilter === "ALL" || study.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      study.bookName.toLowerCase().includes(q) ||
      (study.observations.paraphrase &&
        study.observations.paraphrase.toLowerCase().includes(q)) ||
      (study.observations.facts &&
        study.observations.facts.toLowerCase().includes(q)) ||
      (study.keyTakeaway && study.keyTakeaway.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleConfirmDelete = async (study: UserStudyNote) => {
    if (!user?.uid) return;
    setDeletingId(study.id);
    try {
      await deleteStudy(user.uid, study.bookSlug, study.chapterNumber);
      setConfirmDeleteId(null);
    } catch (err) {
      console.error("Failed to delete study:", err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto pb-12">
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
              Your saved observations, word study discoveries, and SPACEPETS transformation points.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {studies.length > 0 && (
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
                  onClick={handlePrint}
                >
                  <PrinterIcon className="w-3.5 h-3.5 text-[#855E1B]" />
                  <span>Print Notes</span>
                </Button>
              </>
            )}

            <Button href="/bible" variant="primary" size="sm">
              <BookOpenIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
              <span>New Study</span>
            </Button>
          </div>
        </div>

        {/* Search & Filters */}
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
              placeholder="Search notes, books, reflections..."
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
        ) : filteredStudies.length === 0 ? (
          <div className="text-center py-16 px-4 rounded-3xl surface-elevated space-y-4">
            <FileTextIcon className="w-12 h-12 text-[#9E7324]/60 mx-auto" />
            <h2 className="text-lg font-bold text-[#0F2042]">
              {studies.length === 0 ? "No Saved Studies Yet" : "No Matching Studies"}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] max-w-sm mx-auto leading-relaxed">
              {studies.length === 0
                ? "Open the Bible Reader or Study Studio to record observations, Strong's insights, and SPACEPETS applications."
                : "Try clearing your search query or switching to All Studies."}
            </p>
            <Button
              href="/bible"
              variant="primary"
              size="md"
              hasTrailingIcon
            >
              <span>Open Bible Reader</span>
              <ArrowRightIcon className="w-3.5 h-3.5 text-[#F3E5AB]" />
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredStudies.map((study) => {
              const appliedSpacepets = Object.entries(study.spacepetsAnswers || {}).filter(
                ([, val]) => val?.applied
              );
              const isConfirming = confirmDeleteId === study.id;
              const isDeleting = deletingId === study.id;

              return (
                <div
                  key={study.id}
                  className="rounded-3xl surface-elevated p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-lg font-serif font-bold text-[#0F2042]">
                        {study.bookName} {study.chapterNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          study.status === "completed"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        {study.status === "completed" ? "Completed" : "In Progress"}
                      </span>
                    </div>

                    {study.observations.paraphrase && (
                      <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-black/8 text-xs">
                        <span className="text-[11px] font-bold text-[#855E1B] block mb-1">
                          Personal Paraphrase
                        </span>
                        <p className="text-[#161B26] line-clamp-3 leading-relaxed italic">
                          &ldquo;{study.observations.paraphrase}&rdquo;
                        </p>
                      </div>
                    )}

                    {!study.observations.paraphrase && study.observations.facts && (
                      <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-black/8 text-xs">
                        <span className="text-[11px] font-bold text-[#855E1B] block mb-1">
                          Observations
                        </span>
                        <p className="text-[#161B26] line-clamp-3 leading-relaxed">
                          {study.observations.facts}
                        </p>
                      </div>
                    )}

                    {study.interpretations.wordStudyNotes && (
                      <div className="text-xs text-[#475569]">
                        <span className="font-bold text-[#0F2042] block mb-0.5">
                          Original Language Findings
                        </span>
                        <p className="line-clamp-2">{study.interpretations.wordStudyNotes}</p>
                      </div>
                    )}

                    {appliedSpacepets.length > 0 && (
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#855E1B] block mb-1.5">
                          Applied SPACEPETS Lenses
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {appliedSpacepets.map(([letter, item]) => (
                            <span
                              key={letter}
                              className="px-2.5 py-0.5 rounded-md bg-[#FAF5E4] border border-[#C5A059]/35 text-[11px] font-semibold text-[#0F2042]"
                              title={item.note}
                            >
                              {letter}
                              {item.note ? ` • ${item.note.slice(0, 22)}${item.note.length > 22 ? "…" : ""}` : ""}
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
                        <IconButton
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(study.id)}
                          aria-label={`Delete ${study.bookName} ${study.chapterNumber} study`}
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </IconButton>
                      )}

                      <Link
                        href={`/study/${study.bookSlug}/${study.chapterNumber}`}
                        className="inline-flex items-center gap-1 font-bold text-[#855E1B] hover:text-[#0F2042] hover:underline transition-colors"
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
      </div>
    </AppLayout>
  );
}
