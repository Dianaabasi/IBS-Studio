import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import type { LiveWordLexiconEntry } from "@/lib/storage/chapter-guides-repo";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

interface WordStudyRequest {
  book: string;
  chapter: number;
  verse: number;
  word: string;
  verseText?: string;
  testament?: "OT" | "NT";
}

interface GeminiResponsePayload {
  candidates?: {
    content?: {
      parts?: { text?: string }[];
    };
  }[];
}

function postJsonIpv4(
  url: string,
  payload: unknown,
  timeoutMs = 16000
): Promise<GeminiResponsePayload> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const body = JSON.stringify(payload);

    const req = https.request(
      {
        hostname: parsed.hostname,
        port: 443,
        path: parsed.pathname + parsed.search,
        method: "POST",
        family: 4,
        timeout: timeoutMs,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
          Accept: "application/json",
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
            reject(
              new Error(`Gemini HTTP ${res.statusCode ?? "unknown"}: ${raw.slice(0, 200)}`)
            );
            return;
          }
          try {
            resolve(JSON.parse(raw) as GeminiResponsePayload);
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on("timeout", () => req.destroy(new Error("Gemini word study timed out")));
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as WordStudyRequest;
    const { book, chapter, verse, word, verseText = "", testament = "NT" } = body;

    if (!book || !chapter || !verse || !word?.trim()) {
      return NextResponse.json(
        { error: "book, chapter, verse, and word are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured in .env.local" },
        { status: 503 }
      );
    }

    const expectedLang = testament === "OT" ? "Hebrew (or Biblical Aramaic if applicable)" : "Koine Greek";
    const cleanedWord = word.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "").trim();

    const promptText = `You are an expert biblical Hebrew and Greek lexicographer. Identify the underlying original ${expectedLang} word (Strong's Concordance) behind the English word "${cleanedWord}" in ${book} ${chapter}:${verse}.
Verse context: "${verseText}"

Return ONLY valid JSON matching the required schema:
- word: "${cleanedWord}"
- verse: ${verse}
- number: Strong's number (e.g. "H2617" or "G2842")
- language: "Hebrew", "Greek", or "Aramaic"
- lemma: Original script lemma (e.g. חֶסֶד or κοινωνία)
- transliteration: Standard scholarly transliteration
- pronunciation: Simple phonetic guide
- partOfSpeech: Concise part of speech / stem / morphology in this verse
- usageSummary: Approximate biblical occurrences & primary translation range (1 short phrase)
- definition: Clear 1-2 sentence lexical definition
- theologicalNote: 2 concise sentences explaining its specific exegetical and theological nuance right here in ${book} ${chapter}:${verse}.`;

    const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    const requestBody = {
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1200,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            word: { type: "STRING" },
            verse: { type: "INTEGER" },
            number: { type: "STRING" },
            language: { type: "STRING", enum: ["Hebrew", "Greek", "Aramaic"] },
            lemma: { type: "STRING" },
            transliteration: { type: "STRING" },
            pronunciation: { type: "STRING" },
            partOfSpeech: { type: "STRING" },
            usageSummary: { type: "STRING" },
            definition: { type: "STRING" },
            theologicalNote: { type: "STRING" },
          },
          required: [
            "word",
            "verse",
            "number",
            "language",
            "lemma",
            "transliteration",
            "pronunciation",
            "partOfSpeech",
            "usageSummary",
            "definition",
            "theologicalNote",
          ],
        },
      },
    };

    let geminiData: GeminiResponsePayload | null = null;
    try {
      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(16000),
      });
      if (res.ok) {
        geminiData = (await res.json()) as GeminiResponsePayload;
      }
    } catch {
      // Fallback to direct IPv4 socket
    }

    if (!geminiData) {
      geminiData = await postJsonIpv4(geminiUrl, requestBody, 16000);
    }

    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "Empty lexicon response" },
        { status: 502 }
      );
    }

    const cleanedJson = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    let parsed: LiveWordLexiconEntry;
    try {
      parsed = JSON.parse(cleanedJson) as LiveWordLexiconEntry;
    } catch {
      const firstBrace = cleanedJson.indexOf("{");
      const lastBrace = cleanedJson.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        parsed = JSON.parse(
          cleanedJson.slice(firstBrace, lastBrace + 1)
        ) as LiveWordLexiconEntry;
      } else {
        throw new SyntaxError("Invalid JSON returned by lexicon model");
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        ...parsed,
        word: parsed.word || cleanedWord,
        verse,
      },
    });
  } catch (err) {
    console.error("Word study lookup failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to look up original-language lexicon entry",
      },
      { status: 502 }
    );
  }
}
