import type { BookMetadata } from "@/lib/bible-data/books-catalog";

export interface DivisionStudyGuide {
  themes: string[];
  hermeneuticGuardrail: string;
  inductiveQuestions: {
    stage: "Observe" | "Interpret" | "Apply";
    prompt: string;
  }[];
}

const DIVISION_GUIDES: Record<BookMetadata["division"], DivisionStudyGuide> = {
  Pentateuch: {
    themes: ["Creation & Fall", "Covenant Promise", "Redemption", "Holiness & Law"],
    hermeneuticGuardrail:
      "Read covenant laws within Israel's redemptive story: deliverance always precedes obedience, and ceremonies point forward to Christ.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "What promises, commands, or recurring phrases anchor this chapter?" },
      { stage: "Interpret", prompt: "How does this passage reveal God's character and covenant relationship with Israel?" },
      { stage: "Apply", prompt: "What timeless principle of worship, trust, or obedience carries forward today?" },
    ],
  },
  Historical: {
    themes: ["God's Providence", "Covenant Faithfulness", "Leadership & Obedience", "Redemptive History"],
    hermeneuticGuardrail:
      "Historical narratives are descriptive before they are prescriptive—watch how the text itself evaluates human choices rather than assuming every action is an example to imitate.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "Who are the main figures, what crisis unfolds, and what turning points occur?" },
      { stage: "Interpret", prompt: "How is God working behind the scenes to advance His covenant purposes?" },
      { stage: "Apply", prompt: "What warning, encouragement, or posture of faith should shape my walk today?" },
    ],
  },
  "Poetry & Wisdom": {
    themes: ["Fear of the Lord", "Honest Lament & Praise", "Hebrew Parallelism", "Practical Wisdom"],
    hermeneuticGuardrail:
      "Read imagery, metaphors, and proverbs according to poetic form: wisdom sayings express general life principles, and Psalms invite honest emotional prayer.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "What repeated images, contrasts, or parallel lines structure this passage?" },
      { stage: "Interpret", prompt: "What emotion, truth about God, or wisdom principle is the poet expressing?" },
      { stage: "Apply", prompt: "How can I echo this prayer or practice this wisdom in my current circumstances?" },
    ],
  },
  "Major Prophets": {
    themes: ["Covenant Lawsuit", "Judgment & Mercy", "Messianic Hope", "God's Sovereignty"],
    hermeneuticGuardrail:
      "Anchor every oracle in its historical crisis (which king, exile, or sin is addressed) before tracing its near-term fulfillment and ultimate Messianic hope.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "What specific sin is confronted and what promise of restoration is given?" },
      { stage: "Interpret", prompt: "How would the original audience in Israel or Judah have heard this message?" },
      { stage: "Apply", prompt: "Where is God calling me to repentance, justice, or steadfast hope?" },
    ],
  },
  "Minor Prophets": {
    themes: ["Day of the Lord", "Covenant Justice", "Steadfast Love", "Faithful Remnant"],
    hermeneuticGuardrail:
      "Read the book as a unified message—short prophetic books pack sharp historical urgency, covenant indictment, and surprising mercy into just a few chapters.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "What metaphors, warnings, or questions drive the prophet's burden?" },
      { stage: "Interpret", prompt: "How does this message fit the historical era of Assyria, Babylon, or post-exilic return?" },
      { stage: "Apply", prompt: "What attitude or habit needs realigning with God's heart for mercy and faithfulness?" },
    ],
  },
  Gospels: {
    themes: ["Kingdom of God", "Identity of Jesus", "Discipleship", "Cross & Resurrection"],
    hermeneuticGuardrail:
      "Pay close attention to genre-within-genre (parables, miracles, discourses) and notice how each Evangelist arranges events to highlight who Jesus is.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "How do people respond to Jesus here, and what does He say or do in reply?" },
      { stage: "Interpret", prompt: "What does this scene reveal about Jesus' mission and the nature of His Kingdom?" },
      { stage: "Apply", prompt: "What specific step of trust or discipleship is Jesus inviting me into?" },
    ],
  },
  "Church History": {
    themes: ["Power of the Spirit", "Gospel Expansion", "Witness to the Nations", "Early Church Life"],
    hermeneuticGuardrail:
      "Distinguish between unique foundational events in apostolic history and enduring patterns of prayer, fellowship, and Spirit-empowered witness.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "Where does the gospel advance, who opposes it, and how does the church respond?" },
      { stage: "Interpret", prompt: "How does the Holy Spirit guide and sustain the mission in this chapter?" },
      { stage: "Apply", prompt: "How should this shape my courage, hospitality, and participation in God's mission?" },
    ],
  },
  "Pauline Epistles": {
    themes: ["Union with Christ", "Gospel Grace", "Renewed Living", "Church Unity"],
    hermeneuticGuardrail:
      "Trace Paul's logical connectors ('therefore', 'for', 'but', 'so that'): Paul consistently grounds ethical commands (imperatives) in what God has done in Christ (indicatives).",
    inductiveQuestions: [
      { stage: "Observe", prompt: "What logical flow, repeated key terms, or contrasts hold Paul's argument together?" },
      { stage: "Interpret", prompt: "What real-world issue in the original church is Paul addressing?" },
      { stage: "Apply", prompt: "How does this gospel truth reshape my thinking, relationships, or obedience?" },
    ],
  },
  "General Epistles": {
    themes: ["Persevering Faith", "Living Obedience", "Sound Doctrine", "Hope in Suffering"],
    hermeneuticGuardrail:
      "Read each exhortation in light of the scattered churches facing pressure, false teaching, or spiritual drift—truth is always meant to produce visible love.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "What commands, warnings, or assurances stand out most clearly?" },
      { stage: "Interpret", prompt: "How does the author connect faith in Christ to everyday character and endurance?" },
      { stage: "Apply", prompt: "Which SPACEPETS lens (Command, Promise, Error, Attitude) speaks directly to me today?" },
    ],
  },
  Apocalyptic: {
    themes: ["Victory of the Lamb", "Old Testament Imagery", "Perseverance Under Trial", "New Creation"],
    hermeneuticGuardrail:
      "Decode visions through Old Testament scripture (Daniel, Ezekiel, Exodus, Isaiah) rather than modern speculation—apocalyptic imagery unveils spiritual reality to comfort suffering believers.",
    inductiveQuestions: [
      { stage: "Observe", prompt: "What symbols, numbers, songs of worship, or heavenly scenes appear in this vision?" },
      { stage: "Interpret", prompt: "Where does this imagery echo the Old Testament, and how would persecuted first-century churches hear it?" },
      { stage: "Apply", prompt: "How does the certainty of Christ's reign strengthen my worship and endurance today?" },
    ],
  },
};

export function getDivisionStudyGuide(
  division: BookMetadata["division"]
): DivisionStudyGuide {
  return DIVISION_GUIDES[division];
}

export function parseStartChapter(chaptersRange: string, maxChapters: number): number {
  const match = chaptersRange.match(/\d+/);
  if (!match) return 1;
  const num = parseInt(match[0], 10);
  if (Number.isNaN(num) || num < 1) return 1;
  return Math.min(num, maxChapters);
}
