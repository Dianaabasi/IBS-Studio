export interface GenreInfo {
  id: string;
  name: string;
  examples: string;
  signals: string;
  color: string;
  badgeBg: string;
  badgeBorder: string;
  sampleBook: string;
}

export const BIBLICAL_GENRES: GenreInfo[] = [
  {
    id: "epistle",
    name: "Epistle / Letter",
    examples: "Romans, Galatians, Philippians, James",
    signals: "Occasional writing to a real historical audience with specific dilemmas. Read for cohesive argument flow, authorial logic, and doctrine applied to church life.",
    color: "text-amber-400",
    badgeBg: "bg-amber-500/10",
    badgeBorder: "border-amber-500/30",
    sampleBook: "Philippians",
  },
  {
    id: "gospel",
    name: "Gospel",
    examples: "Matthew, Mark, Luke, John",
    signals: "Theological biography about the person, ministry, crucifixion, and resurrection of Jesus. Mind genre-within-genre (parables, discourses, miracle accounts).",
    color: "text-sky-400",
    badgeBg: "bg-sky-500/10",
    badgeBorder: "border-sky-500/30",
    sampleBook: "Mark",
  },
  {
    id: "historical-narrative",
    name: "Historical Narrative",
    examples: "Genesis, Exodus, Joshua, Judges, Acts",
    signals: "Real events, real people, real places. Look for cause and effect, human frailty, and God's sovereign covenant faithfulness in history—not moralistic allegory.",
    color: "text-emerald-400",
    badgeBg: "bg-emerald-500/10",
    badgeBorder: "border-emerald-500/30",
    sampleBook: "Acts",
  },
  {
    id: "poetry-psalms",
    name: "Poetry / Psalms",
    examples: "Psalms, Song of Solomon, Lamentations",
    signals: "Emotion-rich, imagery-dense Hebrew parallelism and worship lyrics. Read for spiritual affection, metaphor, and prayerful expression—not flat analytical prose.",
    color: "text-purple-400",
    badgeBg: "bg-purple-500/10",
    badgeBorder: "border-purple-500/30",
    sampleBook: "Psalms",
  },
  {
    id: "wisdom",
    name: "Wisdom Literature",
    examples: "Job, Proverbs, Ecclesiastes",
    signals: "General principles for godly living in a fallen world. Treat proverbs as guidelines for skill in living, not mechanical guarantee contracts.",
    color: "text-rose-400",
    badgeBg: "bg-rose-500/10",
    badgeBorder: "border-rose-500/30",
    sampleBook: "Proverbs",
  },
  {
    id: "law-torah",
    name: "Law / Torah",
    examples: "Leviticus, Numbers, Deuteronomy",
    signals: "Covenant stipulations, holiness codes, and redemptive origin narratives. Trace how moral, ceremonial, and civil laws point forward to Christ's fulfillment.",
    color: "text-blue-400",
    badgeBg: "bg-blue-500/10",
    badgeBorder: "border-blue-500/30",
    sampleBook: "Deuteronomy",
  },
  {
    id: "prophets",
    name: "Prophets (Major & Minor)",
    examples: "Isaiah, Jeremiah, Amos, Micah, Malachi",
    signals: "Covenant lawsuit oracles, divine judgment, and messianic hope. Anchor each oracle to its precise historical crisis, monarch, and national context.",
    color: "text-orange-400",
    badgeBg: "bg-orange-500/10",
    badgeBorder: "border-orange-500/30",
    sampleBook: "Isaiah",
  },
  {
    id: "apocalyptic",
    name: "Apocalyptic Literature",
    examples: "Daniel 7–12, Zechariah, Revelation",
    signals: "Heavy apocalyptic symbolism, cosmic visions, and heavenly perspective on earthly tribulations. Compare with Old Testament imagery rather than over-literalizing.",
    color: "text-indigo-400",
    badgeBg: "bg-indigo-500/10",
    badgeBorder: "border-indigo-500/30",
    sampleBook: "Revelation",
  },
];

export interface LiteraryModeInfo {
  mode: string;
  meaning: string;
  implication: string;
}

export const LITERARY_MODES: LiteraryModeInfo[] = [
  {
    mode: "Descriptive",
    meaning: "Reports what historically happened or what someone said/did",
    implication: "Not automatically a command to imitate; interpret what God is revealing through the narrative before extracting direct application.",
  },
  {
    mode: "Prescriptive",
    meaning: "Directly commands or instructs the reader",
    implication: "Directly binding, but verify audience, covenantal context, and how it is applied in New Testament life.",
  },
  {
    mode: "Narrative",
    meaning: "Tells a story with character arc, conflict, and climax",
    implication: "Examine the full story arc rather than plucking out isolated verses out of their literary context.",
  },
  {
    mode: "Didactic",
    meaning: "Explicitly teaches theological doctrine and spiritual truth",
    implication: "Straightforward propositional revelation; read in light of the author's overall logical argument.",
  },
  {
    mode: "Poetic / Figurative",
    meaning: "Employs metaphor, vivid imagery, and Hebrew parallelism",
    implication: "Feel the weight of the metaphor; do not flatten vivid poetry into mathematical prose.",
  },
];
