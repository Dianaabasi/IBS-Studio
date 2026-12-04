import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import {
  LEGACY_STUDIES_STORAGE_KEY,
  type UserStudyNote,
} from "@/lib/storage/user-studies";

export function makeStudyDocId(bookSlug: string, chapterNumber: number): string {
  return `${bookSlug.toLowerCase().trim()}-${chapterNumber}`;
}

function userStudiesCollection(uid: string) {
  return collection(db, "users", uid, "studies");
}

function stripUndefinedDeep<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (val && typeof val === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefinedDeep(v);
      }
    }
    return cleaned as T;
  }
  return val;
}

function normalizeStudyDoc(
  uid: string,
  docId: string,
  data: Record<string, unknown>
): UserStudyNote {
  const now = new Date().toISOString();
  return {
    id: typeof data.id === "string" ? data.id : docId,
    userId: typeof data.userId === "string" ? data.userId : uid,
    bookSlug: typeof data.bookSlug === "string" ? data.bookSlug : "",
    bookName: typeof data.bookName === "string" ? data.bookName : "",
    chapterNumber:
      typeof data.chapterNumber === "number" ? data.chapterNumber : 1,
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : now,
    createdAt: typeof data.createdAt === "string" ? data.createdAt : now,
    status: data.status === "completed" ? "completed" : "in-progress",
    mode: data.mode === "analysis" ? "analysis" : "guided",
    observations:
      data.observations && typeof data.observations === "object"
        ? (data.observations as UserStudyNote["observations"])
        : {},
    interpretations:
      data.interpretations && typeof data.interpretations === "object"
        ? (data.interpretations as UserStudyNote["interpretations"])
        : {},
    spacepetsAnswers:
      data.spacepetsAnswers && typeof data.spacepetsAnswers === "object"
        ? (data.spacepetsAnswers as UserStudyNote["spacepetsAnswers"])
        : {},
    keyTakeaway:
      typeof data.keyTakeaway === "string" ? data.keyTakeaway : undefined,
    aiReviewSummary:
      typeof data.aiReviewSummary === "string"
        ? data.aiReviewSummary
        : undefined,
  };
}

export async function listStudies(uid: string): Promise<UserStudyNote[]> {
  const q = query(userStudiesCollection(uid), orderBy("updatedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) =>
    normalizeStudyDoc(uid, d.id, d.data() as Record<string, unknown>)
  );
}

export async function getStudy(
  uid: string,
  bookSlug: string,
  chapterNumber: number
): Promise<UserStudyNote | null> {
  const docId = makeStudyDocId(bookSlug, chapterNumber);
  const ref = doc(db, "users", uid, "studies", docId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return normalizeStudyDoc(uid, snap.id, snap.data() as Record<string, unknown>);
}

export async function saveStudy(
  uid: string,
  study: Omit<UserStudyNote, "id" | "userId" | "createdAt" | "updatedAt"> & {
    id?: string;
    createdAt?: string;
    updatedAt?: string;
  }
): Promise<UserStudyNote> {
  const docId = makeStudyDocId(study.bookSlug, study.chapterNumber);
  const ref = doc(db, "users", uid, "studies", docId);
  const now = new Date().toISOString();

  const existing = await getDoc(ref);
  const existingData = existing.exists()
    ? (existing.data() as Record<string, unknown>)
    : null;

  const existingObs =
    existingData?.observations && typeof existingData.observations === "object"
      ? (existingData.observations as UserStudyNote["observations"])
      : {};
  const existingInt =
    existingData?.interpretations &&
    typeof existingData.interpretations === "object"
      ? (existingData.interpretations as UserStudyNote["interpretations"])
      : {};
  const existingSpacepets =
    existingData?.spacepetsAnswers &&
    typeof existingData.spacepetsAnswers === "object"
      ? (existingData.spacepetsAnswers as UserStudyNote["spacepetsAnswers"])
      : {};

  // Deep-merge nested maps so quick saves from /bible IBS never wipe out Study Studio fields
  const mergedObservations = stripUndefinedDeep({
    ...existingObs,
    ...(study.observations ?? {}),
  });
  const mergedInterpretations = stripUndefinedDeep({
    ...existingInt,
    ...(study.interpretations ?? {}),
  });
  const mergedSpacepets = stripUndefinedDeep({
    ...existingSpacepets,
    ...(study.spacepetsAnswers ?? {}),
  });

  // Preserve completed status if already completed unless explicitly saved again
  const resolvedStatus: UserStudyNote["status"] =
    study.status === "completed" || existingData?.status === "completed"
      ? study.status === "completed"
        ? "completed"
        : study.mode === "analysis" && existingData?.status === "completed"
        ? "completed"
        : study.status
      : "in-progress";

  const resolvedKeyTakeaway =
    study.keyTakeaway !== undefined
      ? study.keyTakeaway
      : typeof existingData?.keyTakeaway === "string"
      ? existingData.keyTakeaway
      : undefined;

  const resolvedAiReview =
    study.aiReviewSummary !== undefined
      ? study.aiReviewSummary
      : typeof existingData?.aiReviewSummary === "string"
      ? existingData.aiReviewSummary
      : undefined;

  const payload = stripUndefinedDeep<UserStudyNote>({
    id: docId,
    userId: uid,
    bookSlug: study.bookSlug.toLowerCase().trim(),
    bookName: study.bookName,
    chapterNumber: study.chapterNumber,
    status: resolvedStatus,
    mode: study.mode,
    observations: mergedObservations,
    interpretations: mergedInterpretations,
    spacepetsAnswers: mergedSpacepets,
    ...(resolvedKeyTakeaway !== undefined ? { keyTakeaway: resolvedKeyTakeaway } : {}),
    ...(resolvedAiReview !== undefined ? { aiReviewSummary: resolvedAiReview } : {}),
    createdAt:
      (typeof existingData?.createdAt === "string"
        ? existingData.createdAt
        : study.createdAt) || now,
    updatedAt: now,
  });

  await setDoc(ref, payload, { merge: true });
  return payload;
}

export async function updateStudyStatus(
  uid: string,
  bookSlug: string,
  chapterNumber: number,
  status: UserStudyNote["status"]
): Promise<void> {
  const docId = makeStudyDocId(bookSlug, chapterNumber);
  const ref = doc(db, "users", uid, "studies", docId);
  await setDoc(
    ref,
    {
      status,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function deleteStudy(
  uid: string,
  bookSlug: string,
  chapterNumber: number
): Promise<void> {
  const docId = makeStudyDocId(bookSlug, chapterNumber);
  const ref = doc(db, "users", uid, "studies", docId);
  await deleteDoc(ref);
}

export function subscribeStudies(
  uid: string,
  onData: (studies: UserStudyNote[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(userStudiesCollection(uid), orderBy("updatedAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) =>
        normalizeStudyDoc(uid, d.id, d.data() as Record<string, unknown>)
      );
      onData(items);
    },
    (err) => {
      onError(err);
    }
  );
}

/**
 * One-time migration for any real studies previously saved in localStorage.
 * Skips the old seeded "demo-study-phil-1" entry and clears the legacy key.
 */
export async function migrateLocalStudiesIfAny(uid: string): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    const raw = localStorage.getItem(LEGACY_STUDIES_STORAGE_KEY);
    if (!raw) return;

    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const realStudies = parsed.filter((item): item is UserStudyNote => {
        if (!item || typeof item !== "object") return false;
        const candidate = item as Partial<UserStudyNote>;
        return (
          candidate.id !== "demo-study-phil-1" &&
          typeof candidate.bookSlug === "string" &&
          candidate.bookSlug.length > 0 &&
          typeof candidate.bookName === "string" &&
          typeof candidate.chapterNumber === "number"
        );
      });

      for (const study of realStudies) {
        const existing = await getStudy(uid, study.bookSlug, study.chapterNumber);
        if (!existing) {
          await saveStudy(uid, study);
        }
      }
    }

    localStorage.removeItem(LEGACY_STUDIES_STORAGE_KEY);
  } catch (err) {
    console.warn("Legacy study migration skipped:", err);
  }
}
