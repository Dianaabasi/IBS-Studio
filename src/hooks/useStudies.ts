"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import type { UserStudyNote } from "@/lib/storage/user-studies";
import {
  migrateLocalStudiesIfAny,
  subscribeStudies,
} from "@/lib/storage/studies-repo";

export interface UseStudiesResult {
  studies: UserStudyNote[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useStudies(): UseStudiesResult {
  const { user } = useAuth();
  const [studies, setStudies] = useState<UserStudyNote[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      setStudies([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    void migrateLocalStudiesIfAny(user.uid);

    const unsubscribe = subscribeStudies(
      user.uid,
      (items) => {
        setStudies(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Failed to load studies from Firestore:", err);
        setError("Couldn't load your studies. Check your connection or Firestore rules.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user?.uid, attempt]);

  return { studies, loading, error, retry };
}
