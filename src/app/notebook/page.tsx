"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/app/AuthGuard";
import { AppHeader } from "@/components/app/AppHeader";
import { useAuth } from "@/context/AuthContext";
import { getLocalUserStudies, UserStudyNote } from "@/lib/storage/user-studies";
import {
  BookmarkCheck,
  BookOpen,
  Calendar,
  Clock,
  ArrowRight,
  Sparkles,
  Search,
  CheckCircle2,
  FileText,
  Printer,
  ChevronRight,
  Trash2,
} from "lucide-react";

export default function NotebookPage() {
  const { user } = useAuth();
  const [studies, setStudies] = useState<UserStudyNote[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "in-progress" | "completed">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setStudies(getLocalUserStudies(user?.uid));
  }, [user]);

  const filteredStudies = studies.filter((study) => {
    const matchesStatus =
      statusFilter === "ALL" || study.status === statusFilter;
    const matchesSearch =
      study.bookName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (study.observations.paraphrase &&
        study.observations.paraphrase.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#050B14] text-slate-100 flex flex-col">
        <AppHeader />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
          {/* Notebook Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1A2F5A]">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5A059]/15 text-[#F3E5AB] border border-[#C5A059]/30 text-xs font-semibold mb-2">
                <BookmarkCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Personal Exegetical Archive</span>
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                My Studies Notebook
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Your saved observations, word study discoveries, and SPACEPETS transformation points.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2042] hover:bg-[#1A2F5A] text-slate-200 border border-[#1A2F5A] text-xs font-semibold transition-all cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Print Notes</span>
              </button>

              <Link
                href="/study/philippians/1"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F] text-xs font-bold shadow-md hover:brightness-110 transition-all"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>New Study</span>
              </Link>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes, scriptures, reflections..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0A192F] border border-[#1A2F5A] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <div className="flex items-center p-0.5 rounded-xl bg-[#0A192F] border border-[#1A2F5A] text-xs font-semibold">
              {(["ALL", "in-progress", "completed"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    statusFilter === filter
                      ? "bg-gradient-to-r from-[#C5A059] to-[#D4AF37] text-[#0A192F]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {filter === "ALL" ? "All Studies" : filter === "in-progress" ? "In Progress" : "Completed"}
                </button>
              ))}
            </div>
          </div>

          {/* Studies Cards List */}
          {filteredStudies.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-3xl glass-panel bg-[#0A192F]/60 border border-[#1A2F5A] space-y-4">
              <FileText className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Studies Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                You haven&apos;t recorded any notes matching your search. Open the interactive study studio to begin.
              </p>
              <Link
                href="/study/philippians/1"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#C5A059] text-[#0A192F] font-bold text-xs"
              >
                <span>Study Philippians 1</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredStudies.map((study) => {
                const appliedSpacepets = Object.entries(study.spacepetsAnswers || {}).filter(
                  ([_, val]) => val.applied
                );
                return (
                  <div
                    key={study.id}
                    className="rounded-3xl glass-panel bg-[#0A192F]/80 border border-[#1A2F5A] hover:border-[#C5A059]/40 p-6 flex flex-col justify-between transition-all hover:shadow-xl space-y-5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-bold text-white">
                          {study.bookName} {study.chapterNumber}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            study.status === "completed"
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {study.status === "completed" ? "Completed" : "In Progress"}
                        </span>
                      </div>

                      {/* Observations Highlight */}
                      {study.observations.paraphrase && (
                        <div className="p-3 rounded-xl bg-[#050B14]/70 border border-[#1A2F5A] text-xs">
                          <span className="text-[11px] font-bold text-[#E5C378] block mb-1">
                            Personal Paraphrase:
                          </span>
                          <p className="text-slate-300 line-clamp-3 leading-relaxed italic">
                            &ldquo;{study.observations.paraphrase}&rdquo;
                          </p>
                        </div>
                      )}

                      {/* Interpretation Summary */}
                      {study.interpretations.wordStudyNotes && (
                        <div className="text-xs text-slate-300">
                          <span className="font-bold text-slate-400 block mb-0.5">Original Language Findings:</span>
                          <p className="line-clamp-2 text-slate-300">{study.interpretations.wordStudyNotes}</p>
                        </div>
                      )}

                      {/* Applied SPACEPETS */}
                      {appliedSpacepets.length > 0 && (
                        <div>
                          <span className="text-[11px] font-bold uppercase text-[#C5A059] block mb-1.5">
                            Applied SPACEPETS Lenses:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {appliedSpacepets.map(([letter, item]) => (
                              <span
                                key={letter}
                                className="px-2 py-0.5 rounded-md bg-[#050B14] border border-[#1A2F5A] text-[10px] font-semibold text-[#F3E5AB]"
                                title={item.note}
                              >
                                {letter} &bull; {item.note.slice(0, 24)}...
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-[#1A2F5A] text-xs">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Updated {new Date(study.updatedAt).toLocaleDateString()}</span>
                      </div>

                      <Link
                        href={`/study/${study.bookSlug}/${study.chapterNumber}`}
                        className="flex items-center gap-1 font-bold text-[#F3E5AB] hover:underline"
                      >
                        <span>Open in Studio</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </AuthGuard>
  );
}
