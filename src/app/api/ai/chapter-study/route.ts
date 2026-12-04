import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import type {
  AiChapterContext,
  AiChapterIbs,
  AiChapterIntro,
  AiStudioFullAnalysis,
  AnyGuideSection,
} from "@/lib/storage/chapter-guides-repo";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

interface ChapterStudyRequest {
  tab: AnyGuideSection;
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

  if (tab === "studio") {
    return `${header}

JSON Schema:
{
  "observation": {
    "summary": "2-3 sentences giving an executive inductive observation overview of ${book} ${chapter}.",
    "characters": [
      { "name": "Person or group in ${book} ${chapter}", "role": "Brief role", "significance": "1 concise sentence on their role in this chapter." }
    ],
    "repeatedThemes": [
      { "word": "Key theme/term", "count": 3, "nuance": "Short note on how it threads through ${book} ${chapter}." }
    ]
  },
  "interpretation": {
    "theologicalHeart": "2-3 rich sentences stating the central theological meaning and authorial burden of ${book} ${chapter}.",
    "exegeticalInsights": [
      { "topic": "Specific verse range or theological motif in ${book} ${chapter}", "explanation": "2 concise sentences of text-grounded exegesis." }
    ]
  },
  "application": {
    "summary": "1-2 sentences introducing how ${book} ${chapter} transforms heart and practice.",
    "spacepetsPoints": [
      { "letter": "P", "title": "Promise to Claim", "takeaway": "1-2 sentences applying this chapter.", "actionStep": "1 concrete, practical step for this week." }
    ]
  }
}
Include 2-4 characters, 4 repeatedThemes, 3-4 exegeticalInsights, and 4 fitting spacepetsPoints.`;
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

function getResponseSchemaForTab(tab: AnyGuideSection) {
  if (tab === "intro") {
    return {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        bigIdea: { type: "STRING" },
        keyVerse: {
          type: "OBJECT",
          properties: {
            reference: { type: "STRING" },
            text: { type: "STRING" },
          },
          required: ["reference", "text"],
        },
        chapterFlow: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              verses: { type: "STRING" },
              summary: { type: "STRING" },
            },
            required: ["verses", "summary"],
          },
        },
        christocentricConnection: { type: "STRING" },
      },
      required: ["title", "bigIdea", "keyVerse", "chapterFlow", "christocentricConnection"],
    };
  }

  if (tab === "ibs") {
    return {
      type: "OBJECT",
      properties: {
        observationQuestions: {
          type: "ARRAY",
          items: { type: "STRING" },
        },
        keyTerms: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              term: { type: "STRING" },
              meaning: { type: "STRING" },
            },
            required: ["term", "meaning"],
          },
        },
        suggestedSpacepets: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              letter: { type: "STRING" },
              title: { type: "STRING" },
              prompt: { type: "STRING" },
            },
            required: ["letter", "title", "prompt"],
          },
        },
      },
      required: ["observationQuestions", "keyTerms", "suggestedSpacepets"],
    };
  }

  if (tab === "studio") {
    return {
      type: "OBJECT",
      properties: {
        observation: {
          type: "OBJECT",
          properties: {
            summary: { type: "STRING" },
            characters: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  name: { type: "STRING" },
                  role: { type: "STRING" },
                  significance: { type: "STRING" },
                },
                required: ["name", "role", "significance"],
              },
            },
            repeatedThemes: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  word: { type: "STRING" },
                  count: { type: "INTEGER" },
                  nuance: { type: "STRING" },
                },
                required: ["word", "count", "nuance"],
              },
            },
          },
          required: ["summary", "characters", "repeatedThemes"],
        },
        interpretation: {
          type: "OBJECT",
          properties: {
            theologicalHeart: { type: "STRING" },
            exegeticalInsights: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  topic: { type: "STRING" },
                  explanation: { type: "STRING" },
                },
                required: ["topic", "explanation"],
              },
            },
          },
          required: ["theologicalHeart", "exegeticalInsights"],
        },
        application: {
          type: "OBJECT",
          properties: {
            summary: { type: "STRING" },
            spacepetsPoints: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: {
                  letter: { type: "STRING" },
                  title: { type: "STRING" },
                  takeaway: { type: "STRING" },
                  actionStep: { type: "STRING" },
                },
                required: ["letter", "title", "takeaway", "actionStep"],
              },
            },
          },
          required: ["summary", "spacepetsPoints"],
        },
      },
      required: ["observation", "interpretation", "application"],
    };
  }

  return {
    type: "OBJECT",
    properties: {
      historicalEra: { type: "STRING" },
      originalAudience: { type: "STRING" },
      geographicalSetting: { type: "STRING" },
      culturalCustoms: {
        type: "ARRAY",
        items: { type: "STRING" },
      },
    },
    required: ["historicalEra", "originalAudience", "geographicalSetting", "culturalCustoms"],
  };
}

function parseJsonFromGeminiText(rawText: string): unknown {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new SyntaxError("Invalid JSON returned by Gemini");
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChapterStudyRequest;
    const { tab, book, chapter } = body;

    if (!tab || !["intro", "ibs", "context", "studio"].includes(tab) || !book || !chapter) {
      return NextResponse.json(
        { error: "tab (intro|ibs|context|studio), book, and chapter are required" },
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
        maxOutputTokens: tab === "studio" ? 3200 : 2048,
        responseMimeType: "application/json",
        responseSchema: getResponseSchemaForTab(tab),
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
      | AiChapterContext
      | AiStudioFullAnalysis;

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
