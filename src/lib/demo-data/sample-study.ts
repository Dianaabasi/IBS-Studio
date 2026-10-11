export interface InteractiveWord {
  id: string;
  text: string;
  strongs?: {
    number: string;
    lemma: string;
    transliteration: string;
    pronunciation: string;
    definition: string;
    occurrences: number;
    partOfSpeech: string;
  };
  isKeyword?: boolean;
  keywordCategory?: "joy" | "fellowship" | "confidence" | "prayer";
}

export interface InteractiveVerse {
  number: number;
  words: InteractiveWord[];
}

export const SAMPLE_PASSAGE = {
  reference: "Philippians 1:3–6",
  translation: "ESV / WEB Study Alignment",
  genre: "Epistle / Letter",
  toneMode: "Didactic & Pastoral",
  verses: [
    {
      number: 3,
      words: [
        { id: "v3-1", text: "I" },
        {
          id: "v3-2",
          text: "thank",
          strongs: {
            number: "G2168",
            lemma: "εὐχαριστέω",
            transliteration: "eucharisteō",
            pronunciation: "yoo-khar-is-teh'-o",
            definition: "To be thankful, give thanks, feel deeply grateful to God.",
            occurrences: 38,
            partOfSpeech: "Verb",
          },
          isKeyword: true,
          keywordCategory: "prayer",
        },
        { id: "v3-3", text: "my" },
        { id: "v3-4", text: "God" },
        { id: "v3-5", text: "in" },
        { id: "v3-6", text: "all" },
        { id: "v3-7", text: "my" },
        {
          id: "v3-8",
          text: "remembrance",
          strongs: {
            number: "G3417",
            lemma: "μνεία",
            transliteration: "mneia",
            pronunciation: "mni'-ah",
            definition: "Remembrance, recollection, mention in prayer with affection.",
            occurrences: 7,
            partOfSpeech: "Noun, Feminine",
          },
          isKeyword: true,
          keywordCategory: "prayer",
        },
        { id: "v3-9", text: "of" },
        { id: "v3-10", text: "you," },
      ],
    },
    {
      number: 4,
      words: [
        { id: "v4-1", text: "always" },
        { id: "v4-2", text: "in" },
        { id: "v4-3", text: "every" },
        {
          id: "v4-4",
          text: "prayer",
          strongs: {
            number: "G1162",
            lemma: "δέησις",
            transliteration: "deēsis",
            pronunciation: "deh'-ay-sis",
            definition: "Earnest urgent petition, heartfelt intercession seeking divine favor.",
            occurrences: 18,
            partOfSpeech: "Noun, Feminine",
          },
          isKeyword: true,
          keywordCategory: "prayer",
        },
        { id: "v4-5", text: "of" },
        { id: "v4-6", text: "mine" },
        { id: "v4-7", text: "for" },
        { id: "v4-8", text: "you" },
        { id: "v4-9", text: "all" },
        { id: "v4-10", text: "making" },
        { id: "v4-11", text: "my" },
        { id: "v4-12", text: "prayer" },
        { id: "v4-13", text: "with" },
        {
          id: "v4-14",
          text: "joy,",
          strongs: {
            number: "G5479",
            lemma: "χαρά",
            transliteration: "chara",
            pronunciation: "khar-ah'",
            definition: "Deep spiritual joy, delight derived from God's grace and presence.",
            occurrences: 59,
            partOfSpeech: "Noun, Feminine",
          },
          isKeyword: true,
          keywordCategory: "joy",
        },
      ],
    },
    {
      number: 5,
      words: [
        { id: "v5-1", text: "because" },
        { id: "v5-2", text: "of" },
        { id: "v5-3", text: "your" },
        {
          id: "v5-4",
          text: "partnership",
          strongs: {
            number: "G2842",
            lemma: "κοινωνία",
            transliteration: "koinōnia",
            pronunciation: "koy-nohn-ee'-ah",
            definition: "Intimate fellowship, joint covenant participation, sacrificial sharing.",
            occurrences: 19,
            partOfSpeech: "Noun, Feminine",
          },
          isKeyword: true,
          keywordCategory: "fellowship",
        },
        { id: "v5-5", text: "in" },
        { id: "v5-6", text: "the" },
        {
          id: "v5-7",
          text: "gospel",
          strongs: {
            number: "G2098",
            lemma: "εὐαγγέλιον",
            transliteration: "euangelion",
            pronunciation: "yoo-ang-ghel'-ee-on",
            definition: "The good news of salvation through Jesus Christ the King.",
            occurrences: 76,
            partOfSpeech: "Noun, Neuter",
          },
        },
        { id: "v5-8", text: "from" },
        { id: "v5-9", text: "the" },
        { id: "v5-10", text: "first" },
        { id: "v5-11", text: "day" },
        { id: "v5-12", text: "until" },
        { id: "v5-13", text: "now." },
      ],
    },
    {
      number: 6,
      words: [
        { id: "v6-1", text: "And" },
        { id: "v6-2", text: "I" },
        { id: "v6-3", text: "am" },
        {
          id: "v6-4",
          text: "sure",
          strongs: {
            number: "G3982",
            lemma: "πείθω",
            transliteration: "peithō",
            pronunciation: "pi'-tho",
            definition: "To be persuaded, having unshakable inner confidence and trust.",
            occurrences: 52,
            partOfSpeech: "Verb",
          },
          isKeyword: true,
          keywordCategory: "confidence",
        },
        { id: "v6-5", text: "of" },
        { id: "v6-6", text: "this," },
        { id: "v6-7", text: "that" },
        { id: "v6-8", text: "he" },
        { id: "v6-9", text: "who" },
        { id: "v6-10", text: "began" },
        { id: "v6-11", text: "a" },
        { id: "v6-12", text: "good" },
        { id: "v6-13", text: "work" },
        { id: "v6-14", text: "in" },
        { id: "v6-15", text: "you" },
        { id: "v6-16", text: "will" },
        {
          id: "v6-17",
          text: "bring",
          strongs: {
            number: "G2005",
            lemma: "ἐπιτελέω",
            transliteration: "epiteleō",
            pronunciation: "ep-ee-tel-eh'-o",
            definition: "To carry completely through to final consummation, perfectly accomplish.",
            occurrences: 11,
            partOfSpeech: "Verb",
          },
          isKeyword: true,
          keywordCategory: "confidence",
        },
        { id: "v6-18", text: "it" },
        { id: "v6-19", text: "to" },
        { id: "v6-20", text: "completion" },
        { id: "v6-21", text: "at" },
        { id: "v6-22", text: "the" },
        { id: "v6-23", text: "day" },
        { id: "v6-24", text: "of" },
        { id: "v6-25", text: "Jesus" },
        { id: "v6-26", text: "Christ." },
      ],
    },
  ] as InteractiveVerse[],

  observationData: {
    characters: ["Paul (author in prison)", "The Philippian believers (church)", "Jesus Christ (sovereign completer)"],
    repeatedWords: [
      { word: "Prayer / Intercession", count: 2, note: "Paul's prison posture is unceasing intercession" },
      { word: "Joy (Chara)", count: 1, note: "Theme word of Philippians, appearing over 16 times in 4 chapters" },
      { word: "Partnership (Koinōnia)", count: 1, note: "Highlights financial, spiritual, and missionary solidarity" },
      { word: "All / Always", count: 3, note: "Reflects universal pastoral affection without partiality" },
    ],
    facts: [
      "Paul writes from Roman imprisonment, yet his primary emotion is thanksgiving rather than self-pity.",
      "The Philippians partnered with Paul from the very first day of their conversion (Acts 16).",
      "Confidence rests in God's initiating and completing work, not human willpower.",
    ],
    structure: "1. Thanksgiving & Prayer (vv. 3–4) → 2. Historical Reason: Gospel Partnership (v. 5) → 3. Theological Anchor: God's Guarantee (v. 6)",
  },

  interpretationData: {
    historicalContext:
      "Philippi was a Roman colony in Macedonia with proud Roman citizens and retired legionnaires. The church was planted by Paul with Lydia, the slave girl, and the Roman jailer (Acts 16). When Paul was chained in Rome, the Philippian church sent Epaphroditus with generous support.",
    wordStudy: {
      focusWord: "koinōnia (G2842)",
      significance:
        "Often translated simply as 'fellowship', in the ancient world koinōnia was used for commercial partnerships, shared marital property, and life-and-death alliances. It signifies a shared stake in the gospel's advance.",
    },
    theologicalPoint:
      "The doctrine of perseverance is grounded in divine faithfulness. God is both the author (began) and finisher (will bring to completion) of our sanctification.",
  },

  spacepetsTakeaways: [
    {
      letter: "P",
      title: "Promise to Claim",
      content: "God will complete the good work He began in you. When you feel fragile, remember your spiritual completion rests on God's character, not your perfection.",
    },
    {
      letter: "A",
      title: "Attitude to Change",
      content: "Trade cynicism or grievance for joyful remembrance. Like Paul, choose to celebrate God's grace in fellow church members even during difficult trials.",
    },
    {
      letter: "C",
      title: "Command to Obey",
      content: "Maintain intentional partnership (koinōnia) in gospel mission—supporting pastors, missionaries, and church ministries with time, resources, and prayer.",
    },
    {
      letter: "T",
      title: "Truth to Believe",
      content: "Jesus Christ is sovereign over time and history. The 'day of Jesus Christ' is the guaranteed goal toward which all history and personal sanctification marches.",
    },
  ],
};
