import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { getUsfmCode } from "@/lib/bible-data/usfm-book-codes";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

export type CommentaryTabId = "exposition" | "notes" | "classic" | "tyndale";

export interface CommentaryEntry {
  id: string;
  verseStart: number | null;
  verseEnd: number | null;
  heading: string;
  paragraphs: string[];
}

export interface CommentaryResponse {
  tab: CommentaryTabId;
  sourceName: string;
  sourceUrl: string;
  introduction: string | null;
  entries: CommentaryEntry[];
}

const COMMENTARY_SOURCES: Record<
  CommentaryTabId,
  { ids: string[]; fallbackLabel: string }
> = {
  exposition: {
    ids: ["matthew-henry", "john-gill"],
    fallbackLabel: "Matthew Henry's Complete Commentary",
  },
  notes: {
    ids: ["jamieson-fausset-brown", "adam-clarke"],
    fallbackLabel: "Jamieson, Fausset & Brown Commentary",
  },
  classic: {
    ids: ["john-gill", "adam-clarke"],
    fallbackLabel: "John Gill's Exposition / Adam Clarke",
  },
  tyndale: {
    ids: ["tyndale", "jamieson-fausset-brown"],
    fallbackLabel: "Tyndale Open Study Notes",
  },
};

function fetchJsonIpv4(url: string, timeoutMs = 8000): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        family: 4,
        timeout: timeoutMs,
        headers: {
          Accept: "application/json",
          "User-Agent": "IBS-Studio/1.0",
        },
      },
      (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          res.resume();
          const redirected = new URL(res.headers.location, url).toString();
          fetchJsonIpv4(redirected, timeoutMs).then(resolve, reject);
          return;
        }
        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          reject(new Error(`Commentary HTTP ${res.statusCode ?? "unknown"}`));
          return;
        }
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error("Commentary fetch timed out")));
    req.on("error", reject);
  });
}

function cleanText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractStrings(node: unknown): string[] {
  if (!node) return [];
  if (typeof node === "string") {
    const t = cleanText(node);
    return t ? [t] : [];
  }
  if (Array.isArray(node)) {
    const acc: string[] = [];
    let inlineBuf = "";
    for (const item of node) {
      if (typeof item === "string") {
        inlineBuf += (inlineBuf ? " " : "") + item;
      } else if (item && typeof item === "object") {
        const obj = item as Record<string, unknown>;
        if (typeof obj.text === "string" && !obj.content) {
          inlineBuf += (inlineBuf ? " " : "") + obj.text;
        } else {
          if (inlineBuf.trim()) {
            acc.push(cleanText(inlineBuf));
            inlineBuf = "";
          }
          acc.push(...extractStrings(obj.content ?? obj.text));
        }
      }
    }
    if (inlineBuf.trim()) {
      acc.push(cleanText(inlineBuf));
    }
    return acc.filter(Boolean);
  }
  if (typeof node === "object") {
    const obj = node as Record<string, unknown>;
    return extractStrings(obj.content ?? obj.text);
  }
  return [];
}

function parseHelloAoCommentary(
  raw: unknown,
  tab: CommentaryTabId,
  fallbackLabel: string,
  sourceUrl: string
): CommentaryResponse {
  const payload = (raw || {}) as {
    commentary?: { name?: string; englishName?: string };
    chapter?: {
      introduction?: string;
      content?: Record<string, unknown>[];
    };
  };

  const sourceName =
    payload.commentary?.englishName ||
    payload.commentary?.name ||
    fallbackLabel;

  const introduction =
    typeof payload.chapter?.introduction === "string"
      ? cleanText(payload.chapter.introduction)
      : null;

  const contentList = Array.isArray(payload.chapter?.content)
    ? payload.chapter.content
    : [];

  const entries: CommentaryEntry[] = [];
  let pendingHeading: string | null = null;

  contentList.forEach((item, idx) => {
    const type = typeof item.type === "string" ? item.type : "";
    if (type === "heading") {
      const headingText = extractStrings(item.content).join(" ");
      if (headingText) pendingHeading = headingText;
      return;
    }

    const verseNum =
      typeof item.number === "number"
        ? item.number
        : typeof item.verse === "number"
        ? item.verse
        : null;
    const verseEnd =
      typeof item.endNumber === "number"
        ? item.endNumber
        : typeof item.endVerse === "number"
        ? item.endVerse
        : verseNum;

    const paragraphs = extractStrings(item.content);
    if (paragraphs.length === 0) return;

    const heading =
      pendingHeading ||
      (verseNum !== null
        ? verseEnd && verseEnd !== verseNum
          ? `Verses ${verseNum}–${verseEnd}`
          : `Verse ${verseNum}`
        : `Section ${entries.length + 1}`);

    pendingHeading = null;

    entries.push({
      id: `${tab}-${verseNum ?? "s"}-${idx}`,
      verseStart: verseNum,
      verseEnd,
      heading,
      paragraphs,
    });
  });

  return {
    tab,
    sourceName,
    sourceUrl,
    introduction: introduction || null,
    entries,
  };
}

export async function GET(req: NextRequest) {
  const bookSlug = (req.nextUrl.searchParams.get("bookSlug") || "genesis").trim();
  const chapter = parseInt(req.nextUrl.searchParams.get("chapter") || "1", 10);
  const rawTab = (req.nextUrl.searchParams.get("source") || "exposition").toLowerCase();

  const tab: CommentaryTabId =
    rawTab === "notes" || rawTab === "classic" || rawTab === "tyndale"
      ? rawTab
      : "exposition";

  if (Number.isNaN(chapter) || chapter < 1) {
    return NextResponse.json({ error: "Invalid chapter number" }, { status: 400 });
  }

  const usfm = getUsfmCode(bookSlug);
  const config = COMMENTARY_SOURCES[tab];

  for (const commentaryId of config.ids) {
    const url = `https://bible.helloao.org/api/c/${commentaryId}/${usfm}/${chapter}.json`;
    let rawJson: unknown = null;

    try {
      const res = await fetch(url, {
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(8000),
        headers: {
          Accept: "application/json",
          "User-Agent": "IBS-Studio/1.0",
        },
      });
      if (res.ok) {
        rawJson = await res.json();
      }
    } catch {
      // Retry directly over IPv4 HTTPS socket
    }

    if (!rawJson) {
      try {
        rawJson = await fetchJsonIpv4(url, 8000);
      } catch {
        continue;
      }
    }

    const parsed = parseHelloAoCommentary(
      rawJson,
      tab,
      config.fallbackLabel,
      url
    );
    if (parsed.introduction || parsed.entries.length > 0) {
      return NextResponse.json(parsed);
    }
  }

  return NextResponse.json(
    {
      error: `No web commentary entries were returned for ${bookSlug} ${chapter} in this source.`,
    },
    { status: 404 }
  );
}
