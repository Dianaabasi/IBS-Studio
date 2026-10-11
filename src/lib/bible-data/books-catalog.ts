export interface BookMetadata {
  slug: string;
  name: string;
  testament: "OT" | "NT";
  order: number;
  chaptersCount: number;
  genre: string;
  genreColor: string;
  genreBg: string;
  genreBorder: string;
  literaryMode: string;
  modeColor: string;
  modeBg: string;
  modeBorder: string;
  author: string;
  dateWritten: string;
  setting: string;
  purpose: string;
  readingTip: string;
  outline: { section: string; chapters: string }[];
}

export const BOOKS_CATALOG: BookMetadata[] = [
  {
    slug: "philippians",
    name: "Philippians",
    testament: "NT",
    order: 50,
    chaptersCount: 4,
    genre: "Epistle / Letter",
    genreColor: "text-amber-400",
    genreBg: "bg-amber-500/10",
    genreBorder: "border-amber-500/30",
    literaryMode: "Didactic & Hortatory",
    modeColor: "text-sky-400",
    modeBg: "bg-sky-500/10",
    modeBorder: "border-sky-500/30",
    author: "Apostle Paul (with Timothy)",
    dateWritten: "c. AD 60–62 (from Roman imprisonment)",
    setting: "Written to the congregation in Philippi, a leading Roman military colony in Macedonia planted during Paul's second missionary journey (Acts 16).",
    purpose: "To thank the Philippians for their sacrificial partnership in the gospel, urge Christlike humility and unity amid opposition, and anchor their joy in Christ's sovereign lordship.",
    readingTip: "Track the logical flow of Paul's sentences and verb imperatives. Distinguish between personal thanksgiving and doctrinal exhortation (especially Philippians 2:5–11).",
    outline: [
      { section: "Paul's Thanksgiving & Joy in Chains", chapters: "Chapter 1" },
      { section: "The Kenosis of Christ & Exhortation to Humility", chapters: "Chapter 2" },
      { section: "Pressing Toward the Goal & Warning Against Legalism", chapters: "Chapter 3" },
      { section: "Peace of God & Joyful Gospel Generosity", chapters: "Chapter 4" },
    ],
  },
  {
    slug: "mark",
    name: "Mark",
    testament: "NT",
    order: 41,
    chaptersCount: 16,
    genre: "Gospel",
    genreColor: "text-sky-400",
    genreBg: "bg-sky-500/10",
    genreBorder: "border-sky-500/30",
    literaryMode: "Historical Narrative",
    modeColor: "text-emerald-400",
    modeBg: "bg-emerald-500/10",
    modeBorder: "border-emerald-500/30",
    author: "John Mark (recording Peter's eyewitness testimony)",
    dateWritten: "c. AD 55–65",
    setting: "Rome, primarily addressed to Gentile believers facing nascent persecution under Roman imperial authority.",
    purpose: "To present Jesus as the authoritative Son of God and the Suffering Servant who came not to be served, but to serve and give His life as a ransom for many.",
    readingTip: "Watch for Mark's signature word 'immediately' (euthus) driving fast-paced dramatic action. Pay close attention to disciple misunderstandings versus demonic confessions of Jesus.",
    outline: [
      { section: "Preparation and Early Galilean Ministry", chapters: "Chapters 1–8:26" },
      { section: "Peter's Confession & The Way to Jerusalem", chapters: "Chapters 8:27–10" },
      { section: "Holy Week, Passion & Crucifixion", chapters: "Chapters 11–15" },
      { section: "The Empty Tomb & Resurrection", chapters: "Chapter 16" },
    ],
  },
  {
    slug: "ruth",
    name: "Ruth",
    testament: "OT",
    order: 8,
    chaptersCount: 4,
    genre: "Historical Narrative",
    genreColor: "text-emerald-400",
    genreBg: "bg-emerald-500/10",
    genreBorder: "border-emerald-500/30",
    literaryMode: "Narrative & Typological",
    modeColor: "text-purple-400",
    modeBg: "bg-purple-500/10",
    modeBorder: "border-purple-500/30",
    author: "Unknown (traditionally attributed to Samuel)",
    dateWritten: "c. 10th Century BC (during or after David's reign)",
    setting: "The era of the Judges—a dark period of spiritual rebellion, moral chaos, and famine in Israel and Moab.",
    purpose: "To demonstrate God's sovereign covenant faithfulness (hesed) through ordinary people and prepare the royal messianic genealogy of King David and Jesus Christ.",
    readingTip: "Notice how God is rarely seen speaking directly, yet His sovereign providence orchestrates every harvest field encounter and kinsman-redeemer (go'el) resolution.",
    outline: [
      { section: "Famine, Bereavement & Naomi's Bitter Return", chapters: "Chapter 1" },
      { section: "Ruth Gleaning in Boaz's Field & Hesed Shown", chapters: "Chapter 2" },
      { section: "The Threshing Floor & The Appeal to the Redeemer", chapters: "Chapter 3" },
      { section: "Redemption at the Town Gate & David's Genealogy", chapters: "Chapter 4" },
    ],
  },
  {
    slug: "romans",
    name: "Romans",
    testament: "NT",
    order: 45,
    chaptersCount: 16,
    genre: "Epistle / Letter",
    genreColor: "text-amber-400",
    genreBg: "bg-amber-500/10",
    genreBorder: "border-amber-500/30",
    literaryMode: "Theological & Diatribe",
    modeColor: "text-rose-400",
    modeBg: "bg-rose-500/10",
    modeBorder: "border-rose-500/30",
    author: "Apostle Paul",
    dateWritten: "c. AD 57 (from Corinth)",
    setting: "Written to the multi-ethnic church in Rome composed of Jewish and Gentile believers navigating covenant continuity.",
    purpose: "To articulate the full gospel of God—justification by grace alone through faith, sanctification in the Spirit, God's sovereign plan for Israel, and ethical harmony in the body.",
    readingTip: "Follow the connective words ('therefore', 'for', 'now') that link massive theological arguments together. Identify Paul's rhetorical diatribe questions ('Shall we go on sinning?').",
    outline: [
      { section: "The Universal Need: Sin of All Humanity", chapters: "Chapters 1–3:20" },
      { section: "Justification by Faith in Christ", chapters: "Chapters 3:21–5" },
      { section: "Sanctification & Life in the Spirit", chapters: "Chapters 6–8" },
      { section: "God's Sovereign Righteousness & Israel", chapters: "Chapters 9–11" },
      { section: "Transformed Christian Living & Unity", chapters: "Chapters 12–16" },
    ],
  },
  {
    slug: "psalms",
    name: "Psalms",
    testament: "OT",
    order: 19,
    chaptersCount: 150,
    genre: "Poetry / Psalms",
    genreColor: "text-purple-400",
    genreBg: "bg-purple-500/10",
    genreBorder: "border-purple-500/30",
    literaryMode: "Doxological & Lyric",
    modeColor: "text-amber-400",
    modeBg: "bg-amber-500/10",
    modeBorder: "border-amber-500/30",
    author: "David, Asaph, Sons of Korah, Moses, and others",
    dateWritten: "c. 1400–450 BC",
    setting: "Israel's temple worship, royal court, and times of exile, wilderness, and deliverance.",
    purpose: "Israel's inspired prayer and hymn book, teaching believers how to relate honestly to God across lament, thanksgiving, repentance, and cosmic praise.",
    readingTip: "Look for Hebrew poetic parallelism (synonymous, antithetical, synthetic) and vivid figurative metaphors rather than Western chronological prose.",
    outline: [
      { section: "Book I: The Blessed Life & Royal King", chapters: "Psalms 1–41" },
      { section: "Book II: Deliverance & The King's Reign", chapters: "Psalms 42–72" },
      { section: "Book III: Crisis of Exile & Sanctuary", chapters: "Psalms 73–89" },
      { section: "Book IV: The Lord Reigns Forever", chapters: "Psalms 90–106" },
      { section: "Book V: Return, Renewal & Praise (Hallelujah)", chapters: "Psalms 107–150" },
    ],
  },
  {
    slug: "genesis",
    name: "Genesis",
    testament: "OT",
    order: 1,
    chaptersCount: 50,
    genre: "Historical Narrative",
    genreColor: "text-emerald-400",
    genreBg: "bg-emerald-500/10",
    genreBorder: "border-emerald-500/30",
    literaryMode: "Covenantal Foundation",
    modeColor: "text-sky-400",
    modeBg: "bg-sky-500/10",
    modeBorder: "border-sky-500/30",
    author: "Moses",
    dateWritten: "c. 1440–1400 BC",
    setting: "The Ancient Near East, tracing cosmic origins, the Fall, the Flood, and the patriarchal journeys from Ur to Egypt.",
    purpose: "To reveal Yahweh as the sole Creator, explain humanity's catastrophic fall, and inaugurate the covenant promise of redemption through Abraham's seed.",
    readingTip: "Track the recurring toledot structure ('these are the generations of...'). Note how human failure is consistently answered by divine covenant preservation.",
    outline: [
      { section: "Primeval History (Creation to Babel)", chapters: "Chapters 1–11" },
      { section: "Abraham & The Covenant Promises", chapters: "Chapters 12–25" },
      { section: "Isaac and Jacob (Israel)", chapters: "Chapters 26–36" },
      { section: "Joseph & God's Sovereign Preservation in Egypt", chapters: "Chapters 37–50" },
    ],
  },
];

export function getBookBySlug(slug: string): BookMetadata | undefined {
  return BOOKS_CATALOG.find((b) => b.slug.toLowerCase() === slug.toLowerCase());
}
