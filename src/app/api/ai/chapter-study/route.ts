import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import type {
  AiChapterContext,
  AiChapterIbs,
  AiChapterIntro,
  AiGuideTab,
} from "@/lib/storage/chapter-guides-repo";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

interface ChapterStudyRequest {
  tab: AiGuideTab;
  book: string;
  chapter: number;
  translation?: string;
  versesText?: string;
  genre?: string;
  literaryMode?: string;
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
  timeoutMs = 18000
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

    req.on("timeout", () => req.destroy(new Error("Gemini request timed out")));
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

function buildStructuredPrompt(req: ChapterStudyRequest): string {
  const {
    tab,
    book,
    chapter,
    translation = "KJV",
    versesText = "",
    genre = "Scripture",
    literaryMode = "Biblical",
  } = req;

  const excerpt = versesText
    ? `\nChapter excerpt (${translation}):\n"""\n${versesText.slice(0, 2400)}\n"""\n`
    : "";

  const header = `You are a careful, orthodox Inductive Bible Study scholar writing concise, well-organized study notes for ${book} chapter ${chapter} (Genre: ${genre}; Mode: ${literaryMode}).${excerpt}
Keep every field balanced—substantive and specific to ${book} ${chapter}, never vague filler and never overly verbose. Return ONLY valid JSON matching the exact schema below.`;

  if (tab === "intro") {
    return `${header}

JSON Schema:
{
  "title": "Short descriptive title for ${book} ${chapter} (5-9 words)",
  "bigIdea": "2-3 crisp sentences summarizing the chapter's central message and authorial purpose.",
  "keyVerse": {
    "reference": "${book} ${chapter}:X",
    "text": "The single most pivotal verse in ${book} ${chapter} (plain text, no extra quotation marks)."
  },
  "chapterFlow": [
    { "verses": "vv. 1-X", "summary": "1 concise sentence describing this movement." }
  ],
  "christocentricConnection": "1-2 sentences showing how this chapter fits into God's wider redemptive story in Christ."
}
Include 3 to 4 items in "chapterFlow" covering the whole chapter.`;
  }

  if (tab === "ibs") {
    return `${header}

JSON Schema:
{
  "observationQuestions": [
    "3 to 4 sharp, text-grounded inductive observation/interpretation questions specific to ${book} ${chapter}."
  ],
  "keyTerms": [
    { "term": "Important word or phrase in ${book} ${chapter}", "meaning": "1 concise sentence explaining its biblical or original-language nuance here." }
  ],
  "suggestedSpacepets": [
    { "letter": "P", "title": "Promise to claim", "prompt": "1 concise, practical reflection prompt grounded directly in ${book} ${chapter}." }
  ]
}
Include 3 to 4 items in "observationQuestions", 3 to 4 items in "keyTerms", and only the 3 to 4 MOST fitting SPACEPETS lenses in "suggestedSpacepets" (choosing from S=Sin to confess, P=Promise to claim, A=Attitude to adjust, C=Command to obey, E=Example to follow, P=Prayer to echo, E=Error to avoid, T=Truth to believe, S=Something to praise).`;
  }

  return `${header}

JSON Schema:
{
  "historicalEra": "1-2 concise sentences placing ${book} ${chapter} in its historical timeline and political/redemptive moment.",
  "originalAudience": "1-2 concise sentences describing who first heard or read this passage and what situation they faced.",
  "geographicalSetting": "1-2 concise sentences explaining the places, regions, or physical setting mentioned or implied.",
  "culturalCustoms": [
    "3 to 4 concise, illuminating notes on ancient Near Eastern or Greco-Roman customs, idioms, or covenant practices active in ${book} ${chapter}."
  ]
}`;
}

function parseJsonFromGeminiText(rawText: string): unknown {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChapterStudyRequest;
    const { tab, book, chapter } = body;

    if (!tab || !["intro", "ibs", "context"].includes(tab) || !book || !chapter) {
      return NextResponse.json(
        { error: "tab (intro|ibs|context), book, and chapter are required" },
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

    const promptText = buildStructuredPrompt(body);
    const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    const requestBody = {
      contents: [{ parts: [{ text: promptText }] }],
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 1200,
        responseMimeType: "application/json",
      },
    };

    let geminiData: GeminiResponsePayload | null = null;

    try {
      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(18000),
      });
      if (res.ok) {
        geminiData = (await res.json()) as GeminiResponsePayload;
      }
    } catch {
      // Retry directly via IPv4 HTTPS socket if undici hits IPv6 timeout
    }

    if (!geminiData) {
      geminiData = await postJsonIpv4(geminiUrl, requestBody, 18000);
    }

    const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(
        { error: "Gemini returned an empty response" },
        { status: 502 }
      );
    }

    const parsed = parseJsonFromGeminiText(rawText) as
      | AiChapterIntro
      | AiChapterIbs
      | AiChapterContext;

    return NextResponse.json({
      success: true,
      tab,
      data: parsed,
      model: modelName,
    });
  } catch (err) {
    console.error("Chapter study AI generation failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate chapter study notes",
      },
      { status: 502 }
    );
  }
}
