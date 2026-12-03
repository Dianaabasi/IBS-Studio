"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AUDIO_VOICE_OPTIONS,
  DEFAULT_AUDIO_VOICE,
  getAudioVoiceById,
  type AudioVoiceId,
} from "@/lib/bible-data/audio-voices";
import type { AudioSpeedOption } from "@/lib/storage/profile-repo";

export const AUDIO_SPEED_STEPS: AudioSpeedOption[] = [0.85, 1, 1.25, 1.5];

interface VerseItem {
  verse: number;
  text: string;
}

function waitForVoices(timeoutMs = 350): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve([]);
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.removeEventListener("voiceschanged", finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener("voiceschanged", finish);
    setTimeout(finish, timeoutMs);
  });
}

function pickBrowserFallbackVoice(
  voices: SpeechSynthesisVoice[],
  voiceId: AudioVoiceId
): SpeechSynthesisVoice | undefined {
  const opt = getAudioVoiceById(voiceId);
  const enVoices = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith("en") &&
      !v.name.toLowerCase().includes("whisper")
  );
  const pool = enVoices.length > 0 ? enVoices : voices;

  const maleHints = [
    "male",
    "daniel",
    "david",
    "guy",
    "andrew",
    "ryan",
    "christopher",
    "alex",
    "george",
    "james",
    "arthur",
  ];
  const femaleHints = [
    "female",
    "ava",
    "aria",
    "jenny",
    "sonia",
    "samantha",
    "victoria",
    "zira",
    "hazel",
    "karen",
    "grace",
    "claire",
  ];
  const hints = opt.gender === "Male" ? maleHints : femaleHints;

  const exactLocaleAndGender = pool.find(
    (v) =>
      v.lang.toLowerCase().startsWith(opt.langTag.toLowerCase()) &&
      hints.some((h) => v.name.toLowerCase().includes(h))
  );
  if (exactLocaleAndGender) return exactLocaleAndGender;

  const genderOnly = pool.find((v) =>
    hints.some((h) => v.name.toLowerCase().includes(h))
  );
  if (genderOnly) return genderOnly;

  const localeOnly = pool.find((v) =>
    v.lang.toLowerCase().startsWith(opt.langTag.toLowerCase())
  );
  return localeOnly || pool[0];
}

export function useBibleAudio(
  verses: VerseItem[],
  initialSpeed: AudioSpeedOption = 1,
  initialVoice: AudioVoiceId = DEFAULT_AUDIO_VOICE
) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentVerse, setCurrentVerse] = useState<number | null>(null);
  const [speed, setSpeedState] = useState<AudioSpeedOption>(initialSpeed);
  const [voice, setVoiceState] = useState<AudioVoiceId>(initialVoice);
  const [audioError, setAudioError] = useState<string | null>(null);

  const sessionIdRef = useRef(0);
  const currentIndexRef = useRef(0);
  const modeRef = useRef<"stream" | "speech" | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const versesRef = useRef<VerseItem[]>(verses);
  const speedRef = useRef<AudioSpeedOption>(speed);
  const voiceRef = useRef<AudioVoiceId>(voice);

  useEffect(() => {
    versesRef.current = verses;
  }, [verses]);

  useEffect(() => {
    setSpeedState(initialSpeed);
    speedRef.current = initialSpeed;
    if (audioRef.current) {
      audioRef.current.playbackRate = initialSpeed;
    }
  }, [initialSpeed]);

  useEffect(() => {
    setVoiceState(initialVoice);
    voiceRef.current = initialVoice;
  }, [initialVoice]);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    modeRef.current = null;

    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      utteranceRef.current = null;
      window.speechSynthesis.cancel();
    }

    setIsPlaying(false);
    setIsPaused(false);
    setIsBuffering(false);
    setCurrentVerse(null);
  }, []);

  const cycleSpeed = useCallback(() => {
    setSpeedState((prev) => {
      const idx = AUDIO_SPEED_STEPS.indexOf(prev);
      const next = AUDIO_SPEED_STEPS[(idx + 1) % AUDIO_SPEED_STEPS.length];
      speedRef.current = next;
      if (audioRef.current) {
        audioRef.current.playbackRate = next;
      }
      return next;
    });
  }, []);

  const setSpeed = useCallback((next: AudioSpeedOption) => {
    speedRef.current = next;
    setSpeedState(next);
    if (audioRef.current) {
      audioRef.current.playbackRate = next;
    }
  }, []);

  const playAtIndex = useCallback(
    async (index: number, sessionId: number) => {
      const list = versesRef.current;
      if (sessionIdRef.current !== sessionId) return;

      if (!list.length || index < 0 || index >= list.length) {
        stop();
        return;
      }

      currentIndexRef.current = index;
      const item = list[index];
      const activeVoice = voiceRef.current;
      setCurrentVerse(item.verse);
      setAudioError(null);
      setIsBuffering(true);

      const spokenText = item.text.trim();
      const streamUrl = `/api/bible-audio?v=2&text=${encodeURIComponent(
        spokenText
      )}&voice=${encodeURIComponent(activeVoice)}`;

      // Tier 1: Streamed Neural MP3 via /api/bible-audio
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio();
        }
        const player = audioRef.current;
        player.onended = null;
        player.onerror = null;
        player.pause();
        player.src = streamUrl;
        player.playbackRate = speedRef.current;

        player.onended = () => {
          if (sessionIdRef.current !== sessionId) return;
          void playAtIndex(index + 1, sessionId);
        };

        await player.play();

        if (sessionIdRef.current !== sessionId) {
          player.pause();
          return;
        }

        modeRef.current = "stream";
        setIsBuffering(false);
        setIsPlaying(true);
        setIsPaused(false);

        // Preload next verse for the selected voice into browser HTTP cache
        const nextItem = list[index + 1];
        if (nextItem) {
          void fetch(
            `/api/bible-audio?v=2&text=${encodeURIComponent(
              nextItem.text.trim()
            )}&voice=${encodeURIComponent(activeVoice)}`
          ).catch(() => {});
        }
        return;
      } catch {
        if (sessionIdRef.current !== sessionId) return;
      }

      // Tier 2: Offline fallback via hardened Web Speech API
      const voices = await waitForVoices(350);
      if (sessionIdRef.current !== sessionId) return;

      if (
        !voices.length ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        stop();
        setAudioError(
          "Audio narration couldn't connect to the speech stream and no local browser voices were found."
        );
        return;
      }

      window.speechSynthesis.cancel();
      await new Promise((r) => setTimeout(r, 60));
      if (sessionIdRef.current !== sessionId) return;

      const utterance = new SpeechSynthesisUtterance(spokenText);
      utteranceRef.current = utterance;
      utterance.rate = speedRef.current;
      const voiceMeta = getAudioVoiceById(activeVoice);
      utterance.pitch = voiceMeta.gender === "Male" ? 0.92 : 1.05;

      const preferred = pickBrowserFallbackVoice(voices, activeVoice);
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => {
        if (sessionIdRef.current !== sessionId) return;
        modeRef.current = "speech";
        setIsBuffering(false);
        setIsPlaying(true);
        setIsPaused(false);
      };

      utterance.onend = () => {
        if (sessionIdRef.current !== sessionId) return;
        void playAtIndex(index + 1, sessionId);
      };

      utterance.onerror = (e) => {
        if (sessionIdRef.current !== sessionId) return;
        if (e.error === "canceled" || e.error === "interrupted") return;
        stop();
        setAudioError("Browser speech synthesis encountered an audio error.");
      };

      window.speechSynthesis.speak(utterance);
    },
    [stop]
  );

  const cycleVoice = useCallback(() => {
    const idx = AUDIO_VOICE_OPTIONS.findIndex((v) => v.id === voiceRef.current);
    const next =
      AUDIO_VOICE_OPTIONS[(idx + 1) % AUDIO_VOICE_OPTIONS.length].id;
    voiceRef.current = next;
    setVoiceState(next);

    // If actively speaking, seamlessly restart the current verse in the newly chosen voice
    if (isPlaying && !isPaused) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      sessionIdRef.current += 1;
      void playAtIndex(currentIndexRef.current, sessionIdRef.current);
    }
  }, [isPlaying, isPaused, playAtIndex]);

  const setVoice = useCallback(
    (next: AudioVoiceId) => {
      voiceRef.current = next;
      setVoiceState(next);
      if (isPlaying && !isPaused) {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
        sessionIdRef.current += 1;
        void playAtIndex(currentIndexRef.current, sessionIdRef.current);
      }
    },
    [isPlaying, isPaused, playAtIndex]
  );

  const togglePlayPause = useCallback(
    (startVerseNumber?: number) => {
      const list = versesRef.current;
      if (!list.length) return;

      if (isPlaying && !isPaused) {
        if (modeRef.current === "stream" && audioRef.current) {
          audioRef.current.pause();
        } else if (
          modeRef.current === "speech" &&
          typeof window !== "undefined" &&
          "speechSynthesis" in window
        ) {
          window.speechSynthesis.pause();
        }
        setIsPaused(true);
        return;
      }

      if (isPlaying && isPaused) {
        if (modeRef.current === "stream" && audioRef.current) {
          audioRef.current.playbackRate = speedRef.current;
          void audioRef.current.play();
        } else if (
          modeRef.current === "speech" &&
          typeof window !== "undefined" &&
          "speechSynthesis" in window
        ) {
          window.speechSynthesis.resume();
        }
        setIsPaused(false);
        return;
      }

      let startIdx = 0;
      if (startVerseNumber !== undefined) {
        const found = list.findIndex((v) => v.verse === startVerseNumber);
        if (found >= 0) startIdx = found;
      }

      sessionIdRef.current += 1;
      const newSession = sessionIdRef.current;
      setIsPlaying(true);
      setIsPaused(false);
      void playAtIndex(startIdx, newSession);
    },
    [isPlaying, isPaused, playAtIndex]
  );

  const playVerse = useCallback(
    (verseNumber: number) => {
      const list = versesRef.current;
      const idx = list.findIndex((v) => v.verse === verseNumber);
      if (idx < 0) return;

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      sessionIdRef.current += 1;
      const newSession = sessionIdRef.current;
      setIsPlaying(true);
      setIsPaused(false);
      void playAtIndex(idx, newSession);
    },
    [playAtIndex]
  );

  const nextVerse = useCallback(() => {
    if (!isPlaying) return;
    const list = versesRef.current;
    const nextIdx = currentIndexRef.current + 1;
    if (nextIdx >= list.length) {
      stop();
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    sessionIdRef.current += 1;
    const newSession = sessionIdRef.current;
    setIsPaused(false);
    void playAtIndex(nextIdx, newSession);
  }, [isPlaying, playAtIndex, stop]);

  const prevVerse = useCallback(() => {
    if (!isPlaying) return;
    const prevIdx = Math.max(0, currentIndexRef.current - 1);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    sessionIdRef.current += 1;
    const newSession = sessionIdRef.current;
    setIsPaused(false);
    void playAtIndex(prevIdx, newSession);
  }, [isPlaying, playAtIndex]);

  const clearError = useCallback(() => setAudioError(null), []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isPlaying,
    isPaused,
    isBuffering,
    currentVerse,
    speed,
    voice,
    audioError,
    togglePlayPause,
    playVerse,
    nextVerse,
    prevVerse,
    stop,
    cycleSpeed,
    setSpeed,
    cycleVoice,
    setVoice,
    clearError,
  };
}
