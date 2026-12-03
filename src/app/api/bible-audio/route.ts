import { spawn } from "node:child_process";
import crypto from "node:crypto";
import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { NextRequest, NextResponse } from "next/server";
import { getAudioVoiceById } from "@/lib/bible-data/audio-voices";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROMIUM_FULL_VERSION = "143.0.3650.75";
const WIN_EPOCH_SECONDS = 11644473600;
const MAX_FALLBACK_CHUNK_CHARS = 180;

function generateSecMsGec(): string {
  let ticks = Math.floor(Date.now() / 1000) + WIN_EPOCH_SECONDS;
  ticks -= ticks % 300;
  const ticks100ns = BigInt(ticks) * BigInt(10_000_000);
  return crypto
    .createHash("sha256")
    .update(`${ticks100ns}${TRUSTED_CLIENT_TOKEN}`, "ascii")
    .digest("hex")
    .toUpperCase();
}

function escapeSsml(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function encodeClientFrame(opcode: number, payload: Buffer): Buffer {
  const mask = crypto.randomBytes(4);
  const len = payload.length;
  let header: Buffer;

  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }

  const maskedPayload = Buffer.allocUnsafe(len);
  for (let i = 0; i < len; i++) {
    maskedPayload[i] = payload[i] ^ mask[i & 3];
  }

  return Buffer.concat([header, mask, maskedPayload]);
}

function synthesizeEdgeNeuralMp3(
  text: string,
  edgeVoice: string,
  langTag: string,
  timeoutMs = 8000
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const connId = crypto.randomBytes(16).toString("hex");
    const reqId = crypto.randomBytes(16).toString("hex");
    const muid = crypto.randomBytes(16).toString("hex").toUpperCase();
    const wsKey = crypto.randomBytes(16).toString("base64");
    const secMsGec = generateSecMsGec();

    const path =
      `/consumer/speech/synthesize/readaloud/edge/v1` +
      `?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}` +
      `&ConnectionId=${connId}` +
      `&Sec-MS-GEC=${secMsGec}` +
      `&Sec-MS-GEC-Version=2-${CHROMIUM_FULL_VERSION}`;

    const rawSocket = net.connect({
      host: "speech.platform.bing.com",
      port: 443,
      family: 4,
    });

    const socket = tls.connect({
      socket: rawSocket,
      servername: "speech.platform.bing.com",
    });

    rawSocket.on("error", (err) => finish(err));

    const finish = (err: Error | null, result?: Buffer) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      rawSocket.destroy();
      if (err || !result || result.length === 0) {
        reject(err || new Error("Empty neural audio buffer"));
      } else {
        resolve(result);
      }
    };

    const timer = setTimeout(() => {
      finish(new Error("Neural TTS timed out"));
    }, timeoutMs);

    let upgraded = false;
    let rxBuf: Buffer = Buffer.alloc(0);
    let fragOpcode = 0;
    let fragParts: Buffer[] = [];
    const audioChunks: Buffer[] = [];

    const handleCompleteMessage = (opcode: number, data: Buffer) => {
      if (opcode === 0x02) {
        // Binary frame: 2-byte big-endian header length + ASCII header + MP3 bytes
        if (data.length < 2) return;
        const hdrLen = data.readUInt16BE(0);
        if (data.length < 2 + hdrLen) return;
        const hdr = data.subarray(2, 2 + hdrLen).toString("utf8");
        if (hdr.includes("Path:audio") && data.length > 2 + hdrLen) {
          audioChunks.push(Buffer.from(data.subarray(2 + hdrLen)));
        }
      } else if (opcode === 0x01) {
        const msg = data.toString("utf8");
        if (msg.includes("Path:turn.end")) {
          finish(null, Buffer.concat(audioChunks));
        }
      } else if (opcode === 0x08) {
        if (audioChunks.length > 0) {
          finish(null, Buffer.concat(audioChunks));
        } else {
          finish(new Error("Neural TTS closed before audio"));
        }
      } else if (opcode === 0x09) {
        socket.write(encodeClientFrame(0x0a, data));
      }
    };

    const parseFrames = () => {
      while (rxBuf.length >= 2 && !settled) {
        const b0 = rxBuf[0];
        const b1 = rxBuf[1];
        const fin = (b0 & 0x80) !== 0;
        const opcode = b0 & 0x0f;
        const masked = (b1 & 0x80) !== 0;
        let payloadLen = b1 & 0x7f;
        let offset = 2;

        if (payloadLen === 126) {
          if (rxBuf.length < 4) return;
          payloadLen = rxBuf.readUInt16BE(2);
          offset = 4;
        } else if (payloadLen === 127) {
          if (rxBuf.length < 10) return;
          payloadLen = Number(rxBuf.readBigUInt64BE(2));
          offset = 10;
        }

        const maskLen = masked ? 4 : 0;
        if (rxBuf.length < offset + maskLen + payloadLen) return;

        let payload = rxBuf.subarray(
          offset + maskLen,
          offset + maskLen + payloadLen
        );
        if (masked) {
          const maskKey = rxBuf.subarray(offset, offset + 4);
          const unmasked = Buffer.allocUnsafe(payloadLen);
          for (let i = 0; i < payloadLen; i++) {
            unmasked[i] = payload[i] ^ maskKey[i & 3];
          }
          payload = unmasked;
        }

        rxBuf = rxBuf.subarray(offset + maskLen + payloadLen);

        // Control frames can arrive mid-fragmentation
        if (opcode >= 0x08) {
          handleCompleteMessage(opcode, payload);
          continue;
        }

        if (opcode !== 0x00) {
          if (fin) {
            handleCompleteMessage(opcode, payload);
          } else {
            fragOpcode = opcode;
            fragParts = [Buffer.from(payload)];
          }
        } else {
          fragParts.push(Buffer.from(payload));
          if (fin) {
            const full = Buffer.concat(fragParts);
            const completedOp = fragOpcode;
            fragOpcode = 0;
            fragParts = [];
            handleCompleteMessage(completedOp, full);
          }
        }
      }
    };

    socket.on("secureConnect", () => {
      const upgradeReq = [
        `GET ${path} HTTP/1.1`,
        `Host: speech.platform.bing.com`,
        `Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold`,
        `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0`,
        `Cookie: muid=${muid};`,
        `Pragma: no-cache`,
        `Cache-Control: no-cache`,
        `Upgrade: websocket`,
        `Connection: Upgrade`,
        `Sec-WebSocket-Version: 13`,
        `Sec-WebSocket-Key: ${wsKey}`,
        ``,
        ``,
      ].join("\r\n");

      socket.write(upgradeReq);
    });

    socket.on("data", (chunk: Buffer) => {
      rxBuf = rxBuf.length === 0 ? chunk : Buffer.concat([rxBuf, chunk]);

      if (!upgraded) {
        const headerEnd = rxBuf.indexOf("\r\n\r\n");
        if (headerEnd === -1) return;

        const headerStr = rxBuf.subarray(0, headerEnd).toString("utf8");
        if (!headerStr.startsWith("HTTP/1.1 101")) {
          finish(
            new Error(
              `Neural TTS upgrade rejected: ${headerStr.split("\r\n")[0]}`
            )
          );
          return;
        }

        upgraded = true;
        rxBuf = rxBuf.subarray(headerEnd + 4);

        const ts = new Date().toISOString();
        const configMsg =
          `X-Timestamp:${ts}\r\n` +
          `Content-Type:application/json; charset=utf-8\r\n` +
          `Path:speech.config\r\n\r\n` +
          JSON.stringify({
            context: {
              synthesis: {
                audio: {
                  metadataoptions: {
                    sentenceBoundaryEnabled: "false",
                    wordBoundaryEnabled: "false",
                  },
                  outputFormat: "audio-24khz-48kbitrate-mono-mp3",
                },
              },
            },
          });

        const ssml =
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${langTag}'>` +
          `<voice name='${edgeVoice}'>` +
          `<prosody pitch='+0Hz' rate='+0%' volume='+0%'>${escapeSsml(text)}</prosody>` +
          `</voice></speak>`;

        const ssmlMsg =
          `X-RequestId:${reqId}\r\n` +
          `Content-Type:application/ssml+xml\r\n` +
          `X-Timestamp:${ts}\r\n` +
          `Path:ssml\r\n\r\n` +
          ssml;

        socket.write(encodeClientFrame(0x01, Buffer.from(configMsg, "utf8")));
        socket.write(encodeClientFrame(0x01, Buffer.from(ssmlMsg, "utf8")));
      }

      if (upgraded) {
        parseFrames();
      }
    });

    socket.on("error", (err) => finish(err));
    socket.on("end", () => {
      if (audioChunks.length > 0) {
        finish(null, Buffer.concat(audioChunks));
      } else {
        finish(new Error("Neural TTS connection ended prematurely"));
      }
    });
  });
}

function splitTextIntoChunks(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= MAX_FALLBACK_CHUNK_CHARS) return [cleaned];

  const sentences = cleaned.split(/(?<=[.!?;:,])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const part of sentences) {
    if (!part) continue;
    if (part.length > MAX_FALLBACK_CHUNK_CHARS) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      const words = part.split(" ");
      for (const word of words) {
        if ((current + " " + word).trim().length > MAX_FALLBACK_CHUNK_CHARS) {
          if (current) chunks.push(current);
          current = word;
        } else {
          current = current ? `${current} ${word}` : word;
        }
      }
    } else if ((current + " " + part).trim().length > MAX_FALLBACK_CHUNK_CHARS) {
      if (current) chunks.push(current);
      current = part;
    } else {
      current = current ? `${current} ${part}` : part;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function fetchBufferIpv4(url: string, timeoutMs = 7000): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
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

function postFormIpv4(
  url: string,
  body: string,
  timeoutMs = 7000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = https.request(
      {
        hostname: parsed.hostname,
        port: 443,
        path: parsed.pathname + parsed.search,
        method: "POST",
        family: 4,
        timeout: timeoutMs,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(body),
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
          Origin: "https://ttsmp3.com",
          Referer: "https://ttsmp3.com/",
        },
      },
      (res) => {
        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          reject(new Error(`Polly POST HTTP ${res.statusCode ?? "unknown"}`));
          return;
        }
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      }
    );
    req.on("timeout", () => req.destroy(new Error("Polly POST timed out")));
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function fetchPollyTts(text: string, pollyVoice: string): Promise<Buffer> {
  const formBody = new URLSearchParams({
    msg: text.slice(0, 900),
    lang: pollyVoice,
    source: "ttsmp3",
  }).toString();

  const rawJson = await postFormIpv4(
    "https://ttsmp3.com/makemp3_new.php",
    formBody,
    7000
  );
  const parsed = JSON.parse(rawJson) as {
    Error?: number;
    URL?: string;
    Text?: string;
  };

  if (parsed.Error !== 0 || !parsed.URL) {
    throw new Error(parsed.Text || "Polly synthesis returned an error");
  }

  const mp3Buf = await fetchBufferIpv4(parsed.URL, 8000);
  if (mp3Buf.length <= 100) {
    throw new Error("Polly MP3 was empty");
  }
  return mp3Buf;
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

async function fetchFallbackTts(text: string, tl: string): Promise<Buffer> {
  const chunks = splitTextIntoChunks(text);
  const buffers: Buffer[] = [];

  for (const chunk of chunks) {
    const encoded = encodeURIComponent(chunk);
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
      tl
    )}&q=${encoded}`;

    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(7000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.8",
        },
      });
      if (res.ok) {
        const ab = await res.arrayBuffer();
        if (ab.byteLength > 0) {
          buffers.push(Buffer.from(ab));
          continue;
        }
      }
    } catch {
      // Fall through to direct IPv4 HTTPS socket
    }

    buffers.push(await fetchBufferIpv4(url, 7000));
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
    // Tier 1: Edge Neural Multi-Voice TTS (2 Female, 2 Male)
    try {
      const neuralMp3 = await synthesizeEdgeNeuralMp3(
        safeText,
        voiceOption.edgeVoice,
        voiceOption.langTag,
        8000
      );
      return new NextResponse(new Uint8Array(neuralMp3), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400, immutable",
          "X-Voice-Id": voiceOption.id,
          "X-TTS-Provider": "edge-neural",
        },
      });
    } catch (edgeErr) {
      console.warn(
        `Edge Neural TTS unavailable (${
          edgeErr instanceof Error ? edgeErr.message : "unknown"
        }); trying Polly voice ${voiceOption.pollyVoice}.`
      );
    }

    // Tier 2: StreamElements Polly TTS (distinct male & female voices over plain HTTPS)
    try {
      const pollyMp3 = await fetchPollyTts(safeText, voiceOption.pollyVoice);
      return new NextResponse(new Uint8Array(pollyMp3), {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400, immutable",
          "X-Voice-Id": voiceOption.id,
          "X-TTS-Provider": `polly-${voiceOption.pollyVoice}`,
        },
      });
    } catch (pollyErr) {
      console.warn(
        `Polly TTS unavailable (${
          pollyErr instanceof Error ? pollyErr.message : "unknown"
        }); falling back to Google TTS.`
      );
    }

    // Tier 3: Last-resort HTTPS fallback (with baritone formant shift for Male voices)
    let fallbackMp3 = await fetchFallbackTts(safeText, voiceOption.fallbackTl);
    if (voiceOption.gender === "Male") {
      try {
        const pitchFactor = voiceOption.id === "arthur" ? 0.72 : 0.77;
        fallbackMp3 = await shapeMaleVoiceWithFfmpeg(fallbackMp3, pitchFactor);
      } catch (ffErr) {
        console.warn("ffmpeg male voice transform skipped:", ffErr);
      }
    }
    return new NextResponse(new Uint8Array(fallbackMp3), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
        "X-Voice-Id": voiceOption.id,
        "X-TTS-Provider":
          voiceOption.gender === "Male"
            ? "google-male-shaped"
            : "google-fallback",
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
