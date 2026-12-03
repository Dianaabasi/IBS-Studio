import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import {
  getTranslationMeta,
  normalizeTranslationId,
} from "@/lib/bible-data/translations";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

interface BibleApiVerse {
  verse: number;
  text: string;
}

interface BibleApiResponse {
  reference?: string;
  translation_name?: string;
  verses?: BibleApiVerse[];
}

function fetchJsonIpv4(url: string, timeoutMs = 8000): Promise<BibleApiResponse> {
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
          reject(new Error(`Bible API HTTP ${res.statusCode ?? "unknown"}`));
          return;
        }

        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          try {
            const raw = Buffer.concat(chunks).toString("utf8");
            resolve(JSON.parse(raw) as BibleApiResponse);
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Bible chapter request timed out"));
    });
    req.on("error", reject);
  });
}

export async function GET(req: NextRequest) {
  const book = (req.nextUrl.searchParams.get("book") || "").trim();
  const chapter = parseInt(req.nextUrl.searchParams.get("chapter") || "1", 10);
  const translationId = normalizeTranslationId(
    req.nextUrl.searchParams.get("translation")
  );
  const meta = getTranslationMeta(translationId);

  if (!book || Number.isNaN(chapter) || chapter < 1) {
    return NextResponse.json(
      { error: "Valid book and chapter are required" },
      { status: 400 }
    );
  }

  const query = encodeURIComponent(`${book} ${chapter}`);
  const apiUrl = `https://bible-api.com/${query}?translation=${meta.apiCode}`;

  let data: BibleApiResponse | null = null;

  try {
    const res = await fetch(apiUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/json",
        "User-Agent": "IBS-Studio/1.0",
      },
    });
    if (res.ok) {
      data = (await res.json()) as BibleApiResponse;
    }
  } catch {
    // Retry directly over IPv4 HTTPS if undici hits IPv6 timeout
  }

  if (!data) {
    try {
      data = await fetchJsonIpv4(apiUrl, 8000);
    } catch (err) {
      console.warn("Bible chapter fetch failed:", err);
      return NextResponse.json(
        { error: "Unable to load Scripture chapter right now." },
        { status: 502 }
      );
    }
  }

  if (!data.verses || !Array.isArray(data.verses) || data.verses.length === 0) {
    return NextResponse.json(
      { error: "No verses returned for this chapter." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    reference: data.reference || `${book} ${chapter}`,
    translation: meta.id,
    translationName: data.translation_name || meta.name,
    verses: data.verses.map((v) => ({
      verse: v.verse,
      text: v.text.replace(/\s+/g, " ").trim(),
    })),
  });
}
