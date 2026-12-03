export type AudioVoiceId = "grace" | "claire" | "daniel" | "arthur";

export interface AudioVoiceOption {
  id: AudioVoiceId;
  name: string;
  gender: "Female" | "Male";
  accent: string;
  description: string;
  edgeVoice: string;
  pollyVoice: string;
  langTag: string;
  fallbackTl: string;
  sampleText: string;
}

export const DEFAULT_AUDIO_VOICE: AudioVoiceId = "grace";

export const AUDIO_VOICE_OPTIONS: AudioVoiceOption[] = [
  {
    id: "grace",
    name: "Grace",
    gender: "Female",
    accent: "US English",
    description: "Warm, clear tone suited for daily devotional reading.",
    edgeVoice: "en-US-AvaNeural",
    pollyVoice: "Joanna",
    langTag: "en-US",
    fallbackTl: "en-US",
    sampleText: "Your word is a lamp to my feet, and a light for my path.",
  },
  {
    id: "claire",
    name: "Claire",
    gender: "Female",
    accent: "UK English",
    description: "Measured, expressive cadence suited for Psalms and Wisdom.",
    edgeVoice: "en-GB-SoniaNeural",
    pollyVoice: "Amy",
    langTag: "en-GB",
    fallbackTl: "en-GB",
    sampleText: "The Lord is my shepherd; I shall not want.",
  },
  {
    id: "daniel",
    name: "Daniel",
    gender: "Male",
    accent: "US English",
    description: "Steady pastoral baritone suited for Epistles and Narrative.",
    edgeVoice: "en-US-AndrewNeural",
    pollyVoice: "Matthew",
    langTag: "en-US",
    fallbackTl: "en-US",
    sampleText: "He who began a good work in you will bring it to completion.",
  },
  {
    id: "arthur",
    name: "Arthur",
    gender: "Male",
    accent: "UK English",
    description: "Rich, classic narration suited for History and the Prophets.",
    edgeVoice: "en-GB-RyanNeural",
    pollyVoice: "Brian",
    langTag: "en-GB",
    fallbackTl: "en-GB",
    sampleText: "In the beginning God created the heavens and the earth.",
  },
];

const VALID_VOICE_IDS = new Set<AudioVoiceId>([
  "grace",
  "claire",
  "daniel",
  "arthur",
]);

export function isValidAudioVoice(val: unknown): val is AudioVoiceId {
  return typeof val === "string" && VALID_VOICE_IDS.has(val as AudioVoiceId);
}

export function getAudioVoiceById(id?: string | null): AudioVoiceOption {
  return (
    AUDIO_VOICE_OPTIONS.find((v) => v.id === id) || AUDIO_VOICE_OPTIONS[0]
  );
}
