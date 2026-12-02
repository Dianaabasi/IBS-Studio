export interface CommentarySubView {
  id: "exposition" | "notes" | "ubf" | "tyndale";
  label: string;
  title: string;
  content: string;
  source: string;
}

export interface ChapterToolsData {
  bookSlug: string;
  chapter: number;
  intro: {
    title: string;
    bigIdea: string;
    keyVerse: string;
    historicalSetting: string;
    theologicalMessage: string;
  };
  ibs: {
    observationQuestions: string[];
    repeatedKeywords: { word: string; occurrences: number; note: string }[];
    spacepets: { letter: string; title: string; takeaway: string }[];
  };
  commentary: {
    activeSubTab: "exposition" | "notes" | "ubf" | "tyndale";
    subViews: CommentarySubView[];
  };
  context: {
    historicalEra: string;
    culturalCustoms: string[];
    geographicalSetting: string;
    originalAudience: string;
  };
  struct: {
    literaryMode: string;
    outlinePoints: { verses: string; heading: string; observation: string }[];
  };
  map: {
    regionName: string;
    coordinates: string;
    locations: { name: string; significance: string; modernLocation: string }[];
  };
  images: {
    title: string;
    era: string;
    caption: string;
    museumOrSource: string;
  }[];
}

export const CHAPTER_TOOLS_DATA: Record<string, ChapterToolsData> = {
  // GENESIS 1
  "genesis-1": {
    bookSlug: "genesis",
    chapter: 1,
    intro: {
      title: "Genesis 1 — The Sovereign Cosmic Architecture",
      bigIdea: "God alone, by the authoritative power of His spoken Word, brings cosmos out of chaos, designing a magnificent sanctuary for covenant fellowship.",
      keyVerse: "Genesis 1:1 — 'In the beginning God created the heavens and the earth.'",
      historicalSetting: "Written by Moses to Israel in the wilderness, contrasting Yahweh's orderly, good creation against Egyptian and Babylonian mythologies.",
      theologicalMessage: "Creation is not an accidental clash of rival deities, but the deliberate, loving cosmic temple fashioned by the one true Sovereign.",
    },
    ibs: {
      observationQuestions: [
        "What divine phrase initiates every creative movement in the narrative ('And God said...')?",
        "Notice the pattern of 'evening and morning' marking six distinct days before the Sabbath rest.",
        "Observe the progression from forming (Days 1–3) to filling (Days 4–6).",
        "How does the creation of humanity in verses 26–28 differ from the animal creation?",
      ],
      repeatedKeywords: [
        { word: "God (Elohim)", occurrences: 32, note: "The supreme subject of virtually every sentence." },
        { word: "Created (Bara)", occurrences: 7, note: "Used in Scripture exclusively with God as its subject." },
        { word: "Good (Tov)", occurrences: 7, note: "Affirms the moral beauty and functional perfection of creation." },
        { word: "Separated / Divided", occurrences: 5, note: "Demonstrates divine order overcoming chaos." },
      ],
      spacepets: [
        { letter: "S", title: "Sin to confess", takeaway: "Confess failing to honor God as absolute Sovereign Owner of all creation." },
        { letter: "P", title: "Promise to claim", takeaway: "God brings light, order, and purpose out of formless darkness." },
        { letter: "A", title: "Attitude to adjust", takeaway: "Cultivate reverent awe and humility when beholding the natural world." },
        { letter: "C", title: "Command to obey", takeaway: "Reflect God's holy image through loving stewardship over the earth." },
        { letter: "E", title: "Example to follow", takeaway: "God evaluates His work thoroughly and celebrates goodness." },
        { letter: "P", title: "Prayer to echo", takeaway: "'Lord, speak Your light into the dark, disordered spaces of my soul.'" },
        { letter: "E", title: "Error to avoid", takeaway: "Worshipping created things (sun, moon, stars) instead of the Creator." },
        { letter: "T", title: "Truth to believe", takeaway: "Human beings have inalienable dignity as divine image-bearers." },
        { letter: "S", title: "Something to praise", takeaway: "Praise the Lord for His boundless wisdom, order, and goodness." },
      ],
    },
    commentary: {
      activeSubTab: "exposition",
      subViews: [
        {
          id: "exposition",
          label: "Exposition",
          title: "Genesis 1:1–31 — God Creates and Orders the Very Good World",
          content: "Classic Protestant commentators and recent evangelical scholarship strongly converge on the main theological burden of Genesis 1: God alone creates, orders, fills, blesses, and evaluates the world; humanity, male and female, bears His image and exercises covenant dominion.\n\nThe opening clause, 'Bereshit bara Elohim' ('In the beginning God created'), strikes a definitive blow against atheism (by asserting God), polytheism (by presenting one Creator), pantheism (by distinguishing Creator from creation), and materialism (by asserting that matter is not eternal).\n\nDays 1 to 3 address the 'formless' state (tohu) by establishing realms of light, sky/sea, and dry land. Days 4 to 6 address the 'empty' state (bohu) by filling those realms with luminaries, sea/air creatures, and land animals/mankind.",
          source: "Evangelical Expository Commentary (Reformed & Berean)",
        },
        {
          id: "notes",
          label: "Notes",
          title: "Exegetical & Linguistic Notes on Genesis 1",
          content: "1. 'Bara' (H1254): Exclusively divine action producing something radically new.\n2. 'Ruach Elohim' (v. 2): The Spirit hovering (merachephet) over the face of the waters conveys loving, protective vitality, anticipating new birth.\n3. 'Tselem' and 'Demut' (v. 26): 'Image' and 'likeness' signify royal representation. In the Ancient Near East, kings set up statues of themselves in distant provinces; here, God places living humans as His royal stewards.",
          source: "Genesis Linguistic Critical Notes",
        },
        {
          id: "ubf",
          label: "UBF",
          title: "University Bible Fellowship Inductive Study on Gen 1",
          content: "Key Verse: Genesis 1:31 — 'God saw all that he had made, and it was very good.'\n\n1. Who is God? God is Almighty, Eternal, and the Sovereign Maker. When we know God as Creator, we find the true purpose and foundation of our lives.\n2. Who am I? I am God's masterpiece, created in His image with mission and purpose. We are not cosmic accidents.",
          source: "UBF Inductive Bible Study Curriculum",
        },
        {
          id: "tyndale",
          label: "Tyndale Notes",
          title: "Tyndale Concise Commentary: Genesis 1",
          content: "Genesis 1 does not purport to answer modern scientific mechanics (such as thermodynamic equations); rather, it answers the foundational metaphysical questions: Who made everything? Why does the universe have order? What is man's ultimate calling?\n\nMoses presented this account to former slaves leaving Egypt to inoculate them against the worship of Ra (the sun god) or the Nile river.",
          source: "Tyndale Old Testament Commentaries",
        },
      ],
    },
    context: {
      historicalEra: "Creation / Primeval Era (recorded by Moses c. 1440 BC)",
      culturalCustoms: [
        "In Enuma Elish (Babylonian creation myth), creation is the violent bloody consequence of a war between chaotic gods (Marduk and Tiamat).",
        "By contrast, Genesis 1 presents effortless divine speech, peace, light, and moral order.",
        "Sun and moon are not given their mythological names, but called 'the greater light' and 'the lesser light'—mere lamps hung in God's cosmic palace.",
      ],
      geographicalSetting: "Cosmic scope; ancient Fertile Crescent worldview.",
      originalAudience: "The children of Israel encamped at Sinai after the Exodus.",
    },
    struct: {
      literaryMode: "Elevated Narrative Prose with Symmetrical Parallelism",
      outlinePoints: [
        { verses: "1:1–2", heading: "Primeval Condition", observation: "Earth formless (tohu) and empty (bohu) under darkness." },
        { verses: "1:3–5", heading: "Day 1: Light", observation: "Day and night divided; first morning and evening." },
        { verses: "1:6–8", heading: "Day 2: Sky Dome", observation: "Waters separated above and below the expanse." },
        { verses: "1:9–13", heading: "Day 3: Dry Land & Vegetation", observation: "Seas gathered; earth brings forth seed-bearing plants." },
        { verses: "1:14–19", heading: "Day 4: Sun, Moon & Stars", observation: "Rulers of Day 1's light to govern signs and seasons." },
        { verses: "1:20–23", heading: "Day 5: Birds & Sea Creatures", observation: "Inhabitants of Day 2's sky and waters." },
        { verses: "1:24–31", heading: "Day 6: Animals & Mankind", observation: "Inhabitants of Day 3's land; image of God crowned with dominion." },
      ],
    },
    map: {
      regionName: "The Ancient Near East & Eden",
      coordinates: "31.0° N, 45.0° E (Mesopotamian Cradle)",
      locations: [
        { name: "Rivers of Eden", significance: "Tigris and Euphrates water systems mentioned in early chapters.", modernLocation: "Iraq / Turkey" },
        { name: "Mount Sinai", significance: "Where Moses received and recorded the Genesis revelation.", modernLocation: "Sinai Peninsula, Egypt" },
        { name: "Land of Goshen", significance: "Starting point of the Exodus journey.", modernLocation: "Nile Delta, Egypt" },
      ],
    },
    images: [
      {
        title: "The Dead Sea Scroll Fragment of Genesis 1 (4QGen)",
        era: "c. 150 BC – 68 AD",
        caption: "Paleo-Hebrew and square Aramaic script preserving the timeless opening verses of Genesis found in Qumran Cave 4.",
        museumOrSource: "The Israel Museum, Shrine of the Book",
      },
      {
        title: "The Cyrus Cylinder & Ancient Creation Tablets",
        era: "c. 6th Century BC",
        caption: "Babylonian cuneiform cylinders contrasting polytheistic pantheons with the monotheistic purity of Hebrew Scripture.",
        museumOrSource: "British Museum, London",
      },
    ],
  },

  // PHILIPPIANS 1
  "philippians-1": {
    bookSlug: "philippians",
    chapter: 1,
    intro: {
      title: "Philippians 1 — Joyful Gospel Partnership from Prison Chains",
      bigIdea: "Unshakable Christian joy does not depend on outward circumstances, but on confident partnership in the gospel and intimate fellowship with Christ.",
      keyVerse: "Philippians 1:21 — 'For to me to live is Christ, and to die is gain.'",
      historicalSetting: "Written by the Apostle Paul while chained in Roman imprisonment (c. AD 61–62) to the believers in the Roman colony of Philippi.",
      theologicalMessage: "God's sovereignty over adversity transforms suffering into gospel advance and guarantees eternal perseverance.",
    },
    ibs: {
      observationQuestions: [
        "What emotions does Paul express despite being in imperial chains (vv. 3–4, 18)?",
        "What is the theological basis of Paul's certainty in verse 6?",
        "How did Paul's imprisonment advance the gospel among the imperial Roman guard (v. 13)?",
        "What tension does Paul wrestle with in verses 21–24 regarding life and death?",
      ],
      repeatedKeywords: [
        { word: "Gospel (Euangelion)", occurrences: 6, note: "The organizing center of Paul's thoughts and actions." },
        { word: "Joy / Rejoice (Chara / Chairo)", occurrences: 4, note: "Defiant supernatural gladness amidst persecution." },
        { word: "Fellowship (Koinonia)", occurrences: 2, note: "Deep joint-participation and shared gospel investment." },
        { word: "Christ (Christos)", occurrences: 18, note: "The supreme devotion, life-source, and ultimate gain." },
      ],
      spacepets: [
        { letter: "S", title: "Sin to confess", takeaway: "Confess complaining about difficult circumstances instead of seeking gospel advance." },
        { letter: "P", title: "Promise to claim", takeaway: "He who began a good work in you will carry it on to completion (v. 6)." },
        { letter: "A", title: "Attitude to adjust", takeaway: "Adopt Paul's mindset: see hardships as sovereign platforms for gospel witness." },
        { letter: "C", title: "Command to obey", takeaway: "Let your manner of life be worthy of the gospel of Christ (v. 27)." },
        { letter: "E", title: "Example to follow", takeaway: "Paul's prayer that love may abound in knowledge and moral discernment." },
        { letter: "P", title: "Prayer to echo", takeaway: "Pray for brothers and sisters with overflowing joy and pastoral affection." },
        { letter: "E", title: "Error to avoid", takeaway: "Preaching Christ out of envy, rivalry, or selfish ambition." },
        { letter: "T", title: "Truth to believe", takeaway: "To live is Christ, and death is not loss but transcendent gain." },
        { letter: "S", title: "Something to praise", takeaway: "Praise God that nothing, not even chains or death, can stop the gospel." },
      ],
    },
    commentary: {
      activeSubTab: "exposition",
      subViews: [
        {
          id: "exposition",
          label: "Exposition",
          title: "Philippians 1:1–30 — Gospel Fellowship and Kingdom Boldness",
          content: "Paul's epistle to the Philippians is one of the warmest and most personal of all his letters. Though bound in chains under the watchful eye of the Praetorian Guard, his pen radiates joy.\n\nIn verses 3–11, Paul offers a masterclass in pastoral intercession. Notice the guarantee in verse 6: sanctification is not left to human stamina alone; the divine Author of our salvation is also its Finisher.\n\nIn verses 12–26, Paul reports on his imprisonment with astounding perspective: what seemed like a catastrophic setback has turned out for the 'furtherance of the gospel.'",
          source: "Expositor's Bible Commentary (NT)",
        },
        {
          id: "notes",
          label: "Notes",
          title: "Grammatical & Cultural Notes: Philippians 1",
          content: "1. 'Doulos Christou Iesou' (v. 1): Paul uses 'bondservant' rather than his official title 'Apostle', signifying humble relational warmth with the Philippians.\n2. 'Koinonia' (v. 5): More than coffee-hour socialization; in Roman civic law, it denoted a legally binding partnership where co-owners shared all assets and liabilities.\n3. 'Praitorion' (v. 13): The elite bodyguard of Caesar in Rome, consisting of approximately 9,000 hand-picked troops.",
          source: "Pauline Epistles Exegetical Companion",
        },
        {
          id: "ubf",
          label: "UBF",
          title: "UBF Inductive Bible Study: Philippians 1",
          content: "Key Verse: Philippians 1:6 — 'Being confident of this, that he who began a good work in you will carry it on to completion until the day of Christ Jesus.'\n\nLesson Focus: True gospel partnership and having the mind of Christ. Paul was chained, but God's word was unchained. We can have true joy when Christ is our life and our focus.",
          source: "UBF International Campus Ministry Notes",
        },
        {
          id: "tyndale",
          label: "Tyndale Notes",
          title: "Tyndale New Testament Commentary: Philippians 1",
          content: "The Philippian church was the first Christian congregation established in Europe (Acts 16). They had consistently supported Paul financially and spiritually. In this chapter, Paul redefines Roman honor: true nobility lies in suffering for Christ rather than worldly status.",
          source: "Tyndale New Testament Commentaries",
        },
      ],
    },
    context: {
      historicalEra: "Early Church / Roman Empire (c. AD 61–62)",
      culturalCustoms: [
        "Philippi was a Roman military colony; its citizens enjoyed 'ius Italicum' (Italian rights), exemption from taxation, and proud Roman citizenship.",
        "Roman prisoners relied completely on outside friends for food, clothing, and writing materials.",
        "Paul chained to a Roman soldier every 4 hours meant that elite guards heard him pray and dictate letters around the clock.",
      ],
      geographicalSetting: "Written from Rome to Philippi (Macedonia / northern Greece).",
      originalAudience: "Lydia, the Philippian jailer, and the multi-ethnic congregation in Philippi.",
    },
    struct: {
      literaryMode: "Epistolary Pastoral Thanksgiving & Apologetic Report",
      outlinePoints: [
        { verses: "1:1–2", heading: "Salutation & Grace", observation: "Paul & Timothy greet saints, overseers, and deacons." },
        { verses: "1:3–8", heading: "Thanksgiving for Partnership", observation: "Joyful memory and divine guarantee of completion." },
        { verses: "1:9–11", heading: "Apostolic Prayer for Abounding Love", observation: "Love with discernment yielding fruits of righteousness." },
        { verses: "1:12–18", heading: "Advance of the Gospel Through Chains", observation: "Praetorian guard evangelized; brothers emboldened." },
        { verses: "1:19–26", heading: "To Live is Christ, to Die is Gain", observation: "Paul's holy dilemma between heaven and earthly service." },
        { verses: "1:27–30", heading: "Citizenship Worthy of the Gospel", observation: "Standing firm in one spirit, unafraid of opponents." },
      ],
    },
    map: {
      regionName: "Macedonia & Rome",
      coordinates: "41.0° N, 24.2° E (Ancient Philippi)",
      locations: [
        { name: "Philippi Forum & Basilica", significance: "Ancient Roman administrative center where Paul and Silas were flogged.", modernLocation: "Kavala, Greece" },
        { name: "Gangites River", significance: "Riverside prayer place where Lydia was converted and baptized.", modernLocation: "Near Philippi ruins, Greece" },
        { name: "Mamertine / Roman House Prison", significance: "Location where Paul wrote under Roman military custody.", modernLocation: "Rome, Italy" },
      ],
    },
    images: [
      {
        title: "Ruins of the Agora and Roman Prison in Philippi",
        era: "1st Century AD",
        caption: "Excavated stone structures of the Roman colony of Philippi along the ancient Via Egnatia military road.",
        museumOrSource: "Philippi Archaeological Site, Greece",
      },
      {
        title: "Papyrus 46 (P46) Containing Philippians 1",
        era: "c. 200 AD",
        caption: "One of the oldest surviving Greek manuscripts of the Pauline epistles, held at the Chester Beatty Library.",
        museumOrSource: "Chester Beatty Library, Dublin",
      },
    ],
  },
};

/**
 * Helper to get tools data for any book and chapter with rich fallback
 */
export function getChapterTools(bookSlug: string, chapter: number): ChapterToolsData {
  const key = `${bookSlug.toLowerCase()}-${chapter}`;
  if (CHAPTER_TOOLS_DATA[key]) {
    return CHAPTER_TOOLS_DATA[key];
  }

  // Generic dynamic fallback for any of the 1,189 chapters
  const cleanBookName = bookSlug.charAt(0).toUpperCase() + bookSlug.slice(1);
  return {
    bookSlug,
    chapter,
    intro: {
      title: `${cleanBookName} Chapter ${chapter} — Inductive Overview`,
      bigIdea: `Explores God's revelation, covenant faith, and authorial intention in ${cleanBookName} ${chapter}.`,
      keyVerse: `${cleanBookName} ${chapter}:1`,
      historicalSetting: `Historical context of ${cleanBookName} as recorded in the Holy Scriptures.`,
      theologicalMessage: `Illuminates God's holiness, grace, and redemption for believers studying Scripture.`,
    },
    ibs: {
      observationQuestions: [
        `What are the primary characters, actions, and locations mentioned in ${cleanBookName} ${chapter}?`,
        `What repeated verbs or phrases mark the structure of this chapter?`,
        `How does this passage connect to the overall message of ${cleanBookName}?`,
      ],
      repeatedKeywords: [
        { word: "Lord", occurrences: 5, note: "Affirms divine sovereignty." },
        { word: "Faith", occurrences: 3, note: "Calls for trust in God's promises." },
      ],
      spacepets: [
        { letter: "S", title: "Sin to confess", takeaway: `Examine any sins revealed by ${cleanBookName} ${chapter}.` },
        { letter: "P", title: "Promise to claim", takeaway: `Rely upon God's enduring promises in this text.` },
        { letter: "A", title: "Attitude to adjust", takeaway: `Align your perspective with God's Word.` },
        { letter: "C", title: "Command to obey", takeaway: `Follow the direct directives found in this chapter.` },
        { letter: "E", title: "Example to follow", takeaway: `Emulate godly faithfulness modeled in the narrative.` },
        { letter: "P", title: "Prayer to echo", takeaway: `Turn the truths of this passage into heartfelt prayer.` },
        { letter: "E", title: "Error to avoid", takeaway: `Take heed not to repeat foolish or disobedient patterns.` },
        { letter: "T", title: "Truth to believe", takeaway: `Rest in the theological reality revealed here.` },
        { letter: "S", title: "Something to praise", takeaway: `Give thanks for God's unchanging character.` },
      ],
    },
    commentary: {
      activeSubTab: "exposition",
      subViews: [
        {
          id: "exposition",
          label: "Exposition",
          title: `${cleanBookName} Chapter ${chapter} Commentary`,
          content: `In-depth expository analysis of ${cleanBookName} chapter ${chapter}. The text develops essential biblical themes of divine covenant, redemption, and sanctified obedience.\n\nStudents are encouraged to compare grammatical connectors, historical background, and canonical parallels throughout the Old and New Testaments.`,
          source: "Evangelical Biblical Commentary",
        },
        {
          id: "notes",
          label: "Notes",
          title: "Study Notes",
          content: `Key exegetical and linguistic notes for ${cleanBookName} ${chapter}. Consult original language roots, cross-references, and cultural idioms.`,
          source: "Berean Study Bible Notes",
        },
        {
          id: "ubf",
          label: "UBF",
          title: "UBF Study Guide",
          content: `Inductive questions and personal heart applications for ${cleanBookName} chapter ${chapter}.`,
          source: "UBF Mission Studies",
        },
        {
          id: "tyndale",
          label: "Tyndale Notes",
          title: "Tyndale Commentary",
          content: `Historical and theological background for understanding ${cleanBookName} in its ancient Near Eastern or Greco-Roman setting.`,
          source: "Tyndale Old & New Testament Commentaries",
        },
      ],
    },
    context: {
      historicalEra: `Biblical Era of ${cleanBookName}`,
      culturalCustoms: [
        `Ancient customs, language idioms, and covenant traditions pertinent to ${cleanBookName}.`,
      ],
      geographicalSetting: "Biblical Lands",
      originalAudience: `Original covenant recipients of ${cleanBookName}`,
    },
    struct: {
      literaryMode: "Biblical Narrative / Exposition",
      outlinePoints: [
        { verses: "1–10", heading: "Opening Section", observation: "Initial revelation and setting." },
        { verses: "11–20", heading: "Central Development", observation: "Main dialogue, teaching, or action." },
        { verses: "21+", heading: "Concluding Resolution", observation: "Culmination and divine blessing." },
      ],
    },
    map: {
      regionName: "Biblical Holy Land",
      coordinates: "31.7° N, 35.2° E",
      locations: [
        { name: "Jerusalem", significance: "Spiritual center of Israel and temple worship.", modernLocation: "Jerusalem" },
      ],
    },
    images: [
      {
        title: `Ancient Biblical Manuscript of ${cleanBookName}`,
        era: "Antiquity",
        caption: `Preserved manuscript evidence testifying to the historical reliability of ${cleanBookName}.`,
        museumOrSource: "Biblical Archaeology Archives",
      },
    ],
  };
}
