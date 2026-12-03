"use client";

import { useCallback, useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { useAuth } from "@/context/AuthContext";
import {
  ChapterBookmark,
  parseChapterBookmarks,
  saveBookmarkedChapters,
} from "@/lib/storage/profile-repo";

export function useChapterBookmarks() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<ChapterBookmark[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!user?.uid) {
      setBookmarks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const ref = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Record<string, unknown>;
          setBookmarks(parseChapterBookmarks(data.bookmarkedChapters));
        } else {
          setBookmarks([]);
        }
        setLoading(false);
      },
      (err) => {
        console.warn("Could not listen to chapter bookmarks:", err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  const isChapterBookmarked = useCallback(
    (bookSlug: string, chapterNumber: number) => {
      return bookmarks.some(
        (b) => b.bookSlug === bookSlug && b.chapterNumber === chapterNumber
      );
    },
    [bookmarks]
  );

  const toggleChapterBookmark = useCallback(
    async (bookSlug: string, chapterNumber: number) => {
      if (!user?.uid || !bookSlug || chapterNumber < 1) return;

      const exists = bookmarks.some(
        (b) => b.bookSlug === bookSlug && b.chapterNumber === chapterNumber
      );

      const nextBookmarks: ChapterBookmark[] = exists
        ? bookmarks.filter(
            (b) => !(b.bookSlug === bookSlug && b.chapterNumber === chapterNumber)
          )
        : [
            {
              bookSlug,
              chapterNumber,
              savedAt: new Date().toISOString(),
            },
            ...bookmarks,
          ];

      // Optimistic UI update
      setBookmarks(nextBookmarks);

      try {
        await saveBookmarkedChapters(user.uid, nextBookmarks);
      } catch (err) {
        console.error("Failed to persist chapter bookmark:", err);
        setBookmarks(bookmarks);
      }
    },
    [user?.uid, bookmarks]
  );

  return {
    bookmarks,
    loading,
    isChapterBookmarked,
    toggleChapterBookmark,
  };
}
