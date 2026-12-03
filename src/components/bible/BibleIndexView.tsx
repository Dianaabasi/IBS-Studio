"use client";

import { ALL_BIBLE_BOOKS, BookMetadata } from "@/lib/bible-data/books-catalog";
import type { ChapterBookmark } from "@/lib/storage/profile-repo";
import { ArrowRightIcon, BookmarkIcon, SearchIcon, XIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { PillTabs } from "@/components/ui/PillTabs";

interface BibleIndexViewProps {
  books: BookMetadata[];
  bookmarkedChapters: ChapterBookmark[];
  indexFilter: "ALL" | "OT" | "NT" | "SAVED";
  onChangeFilter: (filter: "ALL" | "OT" | "NT" | "SAVED") => void;
  isSearchOpen: boolean;
  onToggleSearch: (open: boolean) => void;
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  onSelectBook: (slug: string) => void;
  onSelectBookmarkedChapter: (bookSlug: string, chapterNumber: number) => void;
  onRemoveBookmarkedChapter: (bookSlug: string, chapterNumber: number) => void;
}

export function BibleIndexView({
  books,
  bookmarkedChapters,
  indexFilter,
  onChangeFilter,
  isSearchOpen,
  onToggleSearch,
  searchQuery,
  onChangeSearch,
  onSelectBook,
  onSelectBookmarkedChapter,
  onRemoveBookmarkedChapter,
}: BibleIndexViewProps) {
  const filters: { id: "ALL" | "OT" | "NT" | "SAVED"; label: string }[] = [
    { id: "ALL", label: "All (66)" },
    { id: "OT", label: "Old Testament (39)" },
    { id: "NT", label: "New Testament (27)" },
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredBookmarks = bookmarkedChapters
    .map((bm) => {
      const book = ALL_BIBLE_BOOKS.find((b) => b.slug === bm.bookSlug);
      return book ? { ...bm, book } : null;
    })
    .filter((item): item is ChapterBookmark & { book: BookMetadata } => {
      if (!item) return false;
      if (!q) return true;
      const label = `${item.book.name} ${item.chapterNumber}`.toLowerCase();
      return label.includes(q) || item.book.slug.includes(q);
    });

  // Count bookmarks per book for subtle indicator on book grid
  const bookmarkCountByBook = bookmarkedChapters.reduce<Record<string, number>>(
    (acc, bm) => {
      acc[bm.bookSlug] = (acc[bm.bookSlug] || 0) + 1;
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-6">
      {/* Top Bar: Title & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F2042] tracking-tight">
            Bible Index
          </h1>
          <p className="text-xs text-[#475569] mt-0.5">
            Select any of the 66 canonical books to read and study.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isSearchOpen ? (
            <div className="relative flex items-center">
              <label htmlFor="bible-index-search" className="sr-only">
                Search biblical books
              </label>
              <input
                id="bible-index-search"
                type="search"
                placeholder={
                  indexFilter === "SAVED"
                    ? "Search bookmarked chapters..."
                    : "Search books..."
                }
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                autoFocus
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-black/15 text-xs text-[#161B26] placeholder:text-[#64748B] focus:outline-none focus:border-[#0F2042] w-48 sm:w-64 shadow-xs"
              />
              <IconButton
                variant="ghost"
                size="md"
                aria-label="Close search"
                onClick={() => {
                  onToggleSearch(false);
                  onChangeSearch("");
                }}
                className="ml-1"
              >
                <XIcon className="w-4 h-4" />
              </IconButton>
            </div>
          ) : (
            <IconButton
              variant="soft"
              size="md"
              onClick={() => onToggleSearch(true)}
              aria-label="Search Books"
            >
              <SearchIcon className="w-4 h-4" />
            </IconButton>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <PillTabs
          items={filters}
          value={indexFilter}
          onChange={onChangeFilter}
          ariaLabel="Filter Bible index"
          layoutId="bible-index-filter-pill"
          size="sm"
        />

        <button
          type="button"
          aria-pressed={indexFilter === "SAVED"}
          onClick={() =>
            onChangeFilter(indexFilter === "SAVED" ? "ALL" : "SAVED")
          }
          aria-label="Filter bookmarked chapters"
          className={`min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold border transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.96] cursor-pointer inline-flex items-center gap-1.5 tabular-nums ${
            indexFilter === "SAVED"
              ? "bg-[#FAF5E4] text-[#855E1B] border-[#C5A059]"
              : "bg-white text-[#475569] hover:text-[#0F2042] border-black/8"
          }`}
        >
          <BookmarkIcon
            className={`w-3.5 h-3.5 ${
              indexFilter === "SAVED" || bookmarkedChapters.length > 0
                ? "fill-[#9E7324] text-[#855E1B]"
                : ""
            }`}
          />
          <span>Bookmarked ({bookmarkedChapters.length})</span>
        </button>
      </div>

      {/* SAVED CHAPTER BOOKMARKS VIEW */}
      {indexFilter === "SAVED" ? (
        bookmarkedChapters.length === 0 ? (
          <div className="rounded-3xl surface-card p-10 sm:p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF5E4] border border-[#C5A059]/35 text-[#855E1B] flex items-center justify-center mx-auto">
              <BookmarkIcon className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-[#0F2042]">
              No bookmarked chapters yet
            </p>
            <p className="text-xs text-[#475569] max-w-sm mx-auto leading-relaxed">
              Open any book and tap the bookmark icon on a chapter tile or inside the Scripture reader to save chapters here.
            </p>
          </div>
        ) : filteredBookmarks.length === 0 ? (
          <div className="rounded-2xl surface-card p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#0F2042]">
              No bookmarked chapters match &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-xs text-[#475569]">
              Try clearing your search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredBookmarks.map(({ book, chapterNumber }) => (
              <div
                key={`${book.slug}:${chapterNumber}`}
                className="relative rounded-2xl surface-card surface-card-hover p-4 flex items-center justify-between gap-3 group"
              >
                <button
                  type="button"
                  onClick={() => onSelectBookmarkedChapter(book.slug, chapterNumber)}
                  className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1E26] rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <BookmarkIcon className="w-3.5 h-3.5 fill-[#9E7324] text-[#855E1B] shrink-0" />
                    <span className="text-sm font-bold text-[#0F2042] group-hover:text-[#855E1B] transition-colors truncate tabular-nums">
                      {book.name} {chapterNumber}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5 pl-5.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${book.genreBg} ${book.genreColor} border ${book.genreBorder}`}
                    >
                      {book.genre}
                    </span>
                    <ArrowRightIcon className="w-3 h-3 text-[#64748B] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>

                <IconButton
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove bookmark for ${book.name} ${chapterNumber}`}
                  onClick={() => onRemoveBookmarkedChapter(book.slug, chapterNumber)}
                  className="shrink-0 text-[#64748B] hover:text-rose-700 hover:bg-rose-50"
                >
                  <XIcon className="w-4 h-4" />
                </IconButton>
              </div>
            ))}
          </div>
        )
      ) : books.length === 0 ? (
        <div className="rounded-2xl surface-card p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0F2042]">
            No biblical books match your filter
          </p>
          <p className="text-xs text-[#475569]">
            Try clearing your search query or switching back to All.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-3">
          {books.map((book) => {
            const savedCount = bookmarkCountByBook[book.slug] || 0;
            return (
              <button
                key={book.slug}
                type="button"
                onClick={() => onSelectBook(book.slug)}
                className="relative min-h-[72px] rounded-2xl p-3 surface-card surface-card-hover text-center flex flex-col items-center justify-center gap-1 group cursor-pointer active:scale-[0.97] transition-transform duration-150"
              >
                {savedCount > 0 && (
                  <span
                    title={`${savedCount} bookmarked ${savedCount === 1 ? "chapter" : "chapters"}`}
                    className="absolute top-2 right-2 inline-flex items-center gap-0.5 text-[10px] font-bold text-[#855E1B] tabular-nums"
                  >
                    <BookmarkIcon className="w-3 h-3 fill-[#9E7324] text-[#855E1B]" />
                    {savedCount > 1 ? savedCount : null}
                  </span>
                )}
                <span className="text-xs sm:text-sm font-bold text-[#0F2042] group-hover:text-[#855E1B] transition-colors line-clamp-1">
                  {book.name}
                </span>
                <span className="text-[11px] text-[#64748B] font-medium tabular-nums">
                  {book.chaptersCount}ch
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
