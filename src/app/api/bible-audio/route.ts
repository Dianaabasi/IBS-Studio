import { spawn } from "node:child_process";
import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { getAudioVoiceById } from "@/lib/bible-data/audio-voices";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

const MAX_CHUNK_CHARS = 180;

// Reuse warm IPv4 TLS sockets across consecutive verses for low-latency, consistent streaming
const ipv4KeepAliveAgent = new https.Agent({
  keepAlive: true,
  maxSockets: 8,
});

function splitTextIntoChunks(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= MAX_CHUNK_CHARS) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?;:,])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const part of sentences) {
    if (!part) continue;
    if (part.length > MAX_CHUNK_CHARS) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const words = part.split(" ");
      for (const word of words) {
        if ((current + " " + word).trim().length > MAX_CHUNK_CHARS) {
          if (current) chunks.push(current);
          current = word;
        } else {
          current = current ? `${current} ${word}` : word;
        }
      }
    } else if ((current + " " + part).trim().length > MAX_CHUNK_CHARS) {
      if (current) chunks.push(current);
      current = part;
    } else {
      current = current ? `${current} ${part}` : part;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function fetchBufferIpv4(url: string, timeoutMs = 10000): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        agent: ipv4KeepAliveAgent,
        family: 4,
        timeout: timeoutMs,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.8",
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
          fetchBufferIpv4(redirected, timeoutMs).then(resolve, reject);
          return;
        }

        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          reject(new Error(`Audio upstream HTTP ${res.statusCode ?? "unknown"}`));
          return;
        }

        const buffers: Buffer[] = [];
        res.on("data", (chunk: Buffer) => buffers.push(chunk));
        res.on("end", () => resolve(Buffer.concat(buffers)));
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Audio upstream timed out"));
    });
    req.on("error", reject);
  });
}

function shapeMaleVoiceWithFfmpeg(
  inputMp3: Buffer,
  pitchFactor: number
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const tempo = (1 / pitchFactor).toFixed(4);
    const filter = `asetrate=24000*${pitchFactor},aresample=24000,atempo=${tempo}`;

    const proc = spawn("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      "pipe:0",
      "-af",
      filter,
      "-f",
      "mp3",
      "-b:a",
      "64k",
      "pipe:1",
    ]);

    const outChunks: Buffer[] = [];
    const timer = setTimeout(() => {
      proc.kill("SIGKILL");
      reject(new Error("ffmpeg voice transform timed out"));
    }, 6000);

    proc.stdout.on("data", (chunk: Buffer) => outChunks.push(chunk));
    proc.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      const out = Buffer.concat(outChunks);
      if (code === 0 && out.length > 100) {
        resolve(out);
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });

    proc.stdin.end(inputMp3);
  });
}

async function fetchConsistentTts(text: string, tl: string): Promise<Buffer> {
  const chunks = splitTextIntoChunks(text);
  const buffers: Buffer[] = [];

  for (const chunk of chunks) {
    const encoded = encodeURIComponent(chunk);
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      tl
    )}&q=${encoded}`;

    // Go straight to direct IPv4 keep-alive socket with one automatic retry
    // on transient socket/timeout glitches.
    let buf: Buffer | null = null;
    let lastError: unknown = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const resBuf = await fetchBufferIpv4(url, 10000);
        if (resBuf.length > 0) {
          buf = resBuf;
          break;
        }
        lastError = new Error("Empty audio buffer");
      } catch (err) {
        lastError = err;
      }
    }

    if (!buf) {
      throw lastError instanceof Error
        ? lastError
        : new Error("Audio upstream timed out");
    }
    buffers.push(buf);
  }

  return Buffer.concat(buffers);
}

export async function GET(req: NextRequest) {
  const text = (req.nextUrl.searchParams.get("text") || "").trim();
  const voiceParam = req.nextUrl.searchParams.get("voice");

  if (!text) {
    return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
  }

  const safeText = text.slice(0, 1200);
  const voiceOption = getAudioVoiceById(voiceParam);

  try {
    // Single consistent engine for every verse so voices never switch mid-chapter:
    // Female voices (grace US, claire UK) and baritone formant-shaped Male voices (daniel US, arthur UK).
    let mp3 = await fetchConsistentTts(safeText, voiceOption.fallbackTl);
    if (voiceOption.gender === "Male") {
      try {
        const pitchFactor = voiceOption.id === "arthur" ? 0.72 : 0.77;
        mp3 = await shapeMaleVoiceWithFfmpeg(mp3, pitchFactor);
      } catch (ffErr) {
        console.warn("ffmpeg male voice transform skipped:", ffErr);
      }
    }

    return new NextResponse(new Uint8Array(mp3), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
        "X-Voice-Id": voiceOption.id,
        "X-TTS-Provider": "google",
      },
    });
  } catch (err) {
    console.warn("Bible audio stream failed:", err);
    return NextResponse.json(
      { error: "Unable to synthesize verse audio" },
      { status: 502 }
    );
  }
}
