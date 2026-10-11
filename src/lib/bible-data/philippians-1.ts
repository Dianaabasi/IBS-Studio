export interface StrongsLexiconItem {
  number: string;
  lemma: string;
  transliteration: string;
  pronunciation: string;
  partOfSpeech: string;
  definition: string;
  usageCount: number;
  theologicalNote?: string;
}

export interface VerseWord {
  id: string;
  text: string;
  strongs?: StrongsLexiconItem;
  isKeyword?: boolean;
}

export interface ScriptureVerse {
  number: number;
  text: string;
  words: VerseWord[];
}

export interface ChapterAnalysisData {
  bookSlug: string;
  bookName: string;
  chapterNumber: number;
  reference: string;
  translation: string;
  verses: ScriptureVerse[];
  
  // Historical / Cultural context drawer notes
  contextNotes: {
    category: "HISTORICAL" | "CULTURAL" | "GEOGRAPHICAL";
    title: string;
    content: string;
  }[];

  // Pre-written Full Analysis
  fullAnalysis: {
    observation: {
      summary: string;
      characters: { name: string; role: string; significance: string }[];
      repeatedThemes: { word: string; count: number; nuance: string }[];
      literaryStructure: { point: string; verses: string }[];
      factualFindings: string[];
    };
    interpretation: {
      theologicalHeart: string;
      originalAudienceContext: string;
      exegeticalInsights: { topic: string; explanation: string }[];
      difficultiesExplained: { question: string; answer: string }[];
    };
    application: {
      summary: string;
      spacepetsPoints: {
        letter: "S" | "P" | "A" | "C" | "E" | "P" | "E" | "T" | "S";
        title: string;
        takeaway: string;
        actionStep: string;
      }[];
    };
  };

  // Guided Study Stage 2 & 3 Questions
  guidedQuestions: {
    observe: {
      id: string;
      prompt: string;
      placeholder: string;
      hint: string;
    }[];
    interpret: {
      id: string;
      prompt: string;
      placeholder: string;
      hint: string;
    }[];
  };
}

export const PHILIPPIANS_1_DATA: ChapterAnalysisData = {
  bookSlug: "philippians",
  bookName: "Philippians",
  chapterNumber: 1,
  reference: "Philippians 1:1–11",
  translation: "English Standard Version (ESV)",
  verses: [
    {
      number: 1,
      text: "Paul and Timothy, servants of Christ Jesus, To all the saints in Christ Jesus who are at Philippi, with the overseers and deacons:",
      words: [
        { id: "v1-1", text: "Paul" },
        { id: "v1-2", text: "and" },
        { id: "v1-3", text: "Timothy," },
        {
          id: "v1-4",
          text: "servants",
          isKeyword: true,
          strongs: {
            number: "G1401",
            lemma: "δοῦλος",
            transliteration: "doulos",
            pronunciation: "doo'-los",
            partOfSpeech: "Noun, Masculine",
            definition: "Bondservant, slave of Christ; one bound to another in voluntary or total allegiance.",
            usageCount: 124,
            theologicalNote: "Paul willingly foregoes his apostolic title here, identifying alongside Timothy simply as a bondservant belonging utterly to King Jesus.",
          },
        },
        { id: "v1-5", text: "of" },
        { id: "v1-6", text: "Christ" },
        { id: "v1-7", text: "Jesus," },
        { id: "v1-8", text: "To" },
        { id: "v1-9", text: "all" },
        { id: "v1-10", text: "the" },
        {
          id: "v1-11",
          text: "saints",
          isKeyword: true,
          strongs: {
            number: "G40",
            lemma: "ἅγιος",
            transliteration: "hagios",
            pronunciation: "hag'-ee-os",
            partOfSpeech: "Adjective",
            definition: "Holy ones, set apart by God for His redemptive purposes; consecrated.",
            usageCount: 233,
          },
        },
        { id: "v1-12", text: "in" },
        { id: "v1-13", text: "Christ" },
        { id: "v1-14", text: "Jesus" },
        { id: "v1-15", text: "who" },
        { id: "v1-16", text: "are" },
        { id: "v1-17", text: "at" },
        { id: "v1-18", text: "Philippi," },
        { id: "v1-19", text: "with" },
        { id: "v1-20", text: "the" },
        { id: "v1-21", text: "overseers" },
        { id: "v1-22", text: "and" },
        { id: "v1-23", text: "deacons:" },
      ],
    },
    {
      number: 2,
      text: "Grace to you and peace from God our Father and the Lord Jesus Christ.",
      words: [
        {
          id: "v2-1",
          text: "Grace",
          isKeyword: true,
          strongs: {
            number: "G5485",
            lemma: "χάρις",
            transliteration: "charis",
            pronunciation: "khar'-ece",
            partOfSpeech: "Noun, Feminine",
            definition: "Unmerited divine favor, forgiving acceptance, and spiritual enablement.",
            usageCount: 156,
          },
        },
        { id: "v2-2", text: "to" },
        { id: "v2-3", text: "you" },
        { id: "v2-4", text: "and" },
        {
          id: "v2-5",
          text: "peace",
          isKeyword: true,
          strongs: {
            number: "G1515",
            lemma: "εἰρήνη",
            transliteration: "eirēnē",
            pronunciation: "i-ray'-nay",
            partOfSpeech: "Noun, Feminine",
            definition: "Shalom; wholeness, tranquil harmony with God and fellow covenant believers.",
            usageCount: 92,
          },
        },
        { id: "v2-6", text: "from" },
        { id: "v2-7", text: "God" },
        { id: "v2-8", text: "our" },
        { id: "v2-9", text: "Father" },
        { id: "v2-10", text: "and" },
        { id: "v2-11", text: "the" },
        { id: "v2-12", text: "Lord" },
        { id: "v2-13", text: "Jesus" },
        { id: "v2-14", text: "Christ." },
      ],
    },
    {
      number: 3,
      text: "I thank my God in all my remembrance of you,",
      words: [
        { id: "v3-1", text: "I" },
        {
          id: "v3-2",
          text: "thank",
          isKeyword: true,
          strongs: {
            number: "G2168",
            lemma: "εὐχαριστέω",
            transliteration: "eucharisteō",
            pronunciation: "yoo-khar-is-teh'-o",
            partOfSpeech: "Verb",
            definition: "To give thanks, acknowledge God's sovereign benefaction with gratitude.",
            usageCount: 38,
          },
        },
        { id: "v3-3", text: "my" },
        { id: "v3-4", text: "God" },
        { id: "v3-5", text: "in" },
        { id: "v3-6", text: "all" },
        { id: "v3-7", text: "my" },
        { id: "v3-8", text: "remembrance" },
        { id: "v3-9", text: "of" },
        { id: "v3-10", text: "you," },
      ],
    },
    {
      number: 4,
      text: "always in every prayer of mine for you all making my prayer with joy,",
      words: [
        { id: "v4-1", text: "always" },
        { id: "v4-2", text: "in" },
        { id: "v4-3", text: "every" },
        { id: "v4-4", text: "prayer" },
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
          isKeyword: true,
          strongs: {
            number: "G5479",
            lemma: "χαρά",
            transliteration: "chara",
            pronunciation: "khar-ah'",
            partOfSpeech: "Noun, Feminine",
            definition: "Supernatural delight and gladness grounded in God's promises, independent of external circumstances.",
            usageCount: 59,
          },
        },
      ],
    },
    {
      number: 5,
      text: "because of your partnership in the gospel from the first day until now.",
      words: [
        { id: "v5-1", text: "because" },
        { id: "v5-2", text: "of" },
        { id: "v5-3", text: "your" },
        {
          id: "v5-4",
          text: "partnership",
          isKeyword: true,
          strongs: {
            number: "G2842",
            lemma: "κοινωνία",
            transliteration: "koinōnia",
            pronunciation: "koy-nohn-ee'-ah",
            partOfSpeech: "Noun, Feminine",
            definition: "Joint participation, covenant partnership, sacrificial sharing in gospel mission and material support.",
            usageCount: 19,
            theologicalNote: "In secular Greek contracts, koinōnia described commercial and legal joint ventures. Paul applies it to the church's covenant co-investment in gospel advance.",
          },
        },
        { id: "v5-5", text: "in" },
        { id: "v5-6", text: "the" },
        { id: "v5-7", text: "gospel" },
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
      text: "And I am sure of this, that he who began a good work in you will bring it to completion at the day of Jesus Christ.",
      words: [
        { id: "v6-1", text: "And" },
        { id: "v6-2", text: "I" },
        { id: "v6-3", text: "am" },
        {
          id: "v6-4",
          text: "sure",
          isKeyword: true,
          strongs: {
            number: "G3982",
            lemma: "πείθω",
            transliteration: "peithō",
            pronunciation: "pi'-tho",
            partOfSpeech: "Verb, Perfect Passive",
            definition: "Being fully persuaded, convinced with settled inward certainty.",
            usageCount: 52,
          },
        },
        { id: "v6-5", text: "of" },
        { id: "v6-6", text: "this," },
        { id: "v6-7", text: "that" },
        { id: "v6-8", text: "he" },
        { id: "v6-9", text: "who" },
        {
          id: "v6-10",
          text: "began",
          isKeyword: true,
          strongs: {
            number: "G1728",
            lemma: "ἐνάρχομαι",
            transliteration: "enarchomai",
            pronunciation: "en-ar'-khom-ahee",
            partOfSpeech: "Verb, Aorist Middle",
            definition: "To make a beginning, initiate an enterprise or work of grace.",
            usageCount: 2,
          },
        },
        { id: "v6-11", text: "a" },
        { id: "v6-12", text: "good" },
        { id: "v6-13", text: "work" },
        { id: "v6-14", text: "in" },
        { id: "v6-15", text: "you" },
        { id: "v6-16", text: "will" },
        {
          id: "v6-17",
          text: "bring it to completion",
          isKeyword: true,
          strongs: {
            number: "G2005",
            lemma: "ἐπιτελέω",
            transliteration: "epiteleō",
            pronunciation: "ep-ee-tel-eh'-o",
            partOfSpeech: "Verb, Future Active",
            definition: "To accomplish fully, consummate, carry through to its ultimate goal.",
            usageCount: 11,
            theologicalNote: "The compound verb adds intensity: God doesn't just start a work and abandon it halfway; He guarantees its glorious consummation.",
          },
        },
        { id: "v6-18", text: "at" },
        { id: "v6-19", text: "the" },
        { id: "v6-20", text: "day" },
        { id: "v6-21", text: "of" },
        { id: "v6-22", text: "Jesus" },
        { id: "v6-23", text: "Christ." },
      ],
    },
    {
      number: 7,
      text: "It is right for me to feel this way about you all, because I hold you in my heart, for you are all partakers with me of grace, both in my imprisonment and in the defense and confirmation of the gospel.",
      words: [
        { id: "v7-1", text: "It" },
        { id: "v7-2", text: "is" },
        { id: "v7-3", text: "right" },
        { id: "v7-4", text: "for" },
        { id: "v7-5", text: "me" },
        { id: "v7-6", text: "to" },
        { id: "v7-7", text: "feel" },
        { id: "v7-8", text: "this" },
        { id: "v7-9", text: "way" },
        { id: "v7-10", text: "about" },
        { id: "v7-11", text: "you" },
        { id: "v7-12", text: "all," },
        { id: "v7-13", text: "because" },
        { id: "v7-14", text: "I" },
        { id: "v7-15", text: "hold" },
        { id: "v7-16", text: "you" },
        { id: "v7-17", text: "in" },
        { id: "v7-18", text: "my" },
        { id: "v7-19", text: "heart," },
        { id: "v7-20", text: "for" },
        { id: "v7-21", text: "you" },
        { id: "v7-22", text: "are" },
        { id: "v7-23", text: "all" },
        {
          id: "v7-24",
          text: "partakers",
          isKeyword: true,
          strongs: {
            number: "G4791",
            lemma: "συγκοινωνός",
            transliteration: "sygkoinōnos",
            pronunciation: "soong-koy-no-nos'",
            partOfSpeech: "Noun, Masculine",
            definition: "Co-partner, joint participant in hardship and grace.",
            usageCount: 4,
          },
        },
        { id: "v7-25", text: "with" },
        { id: "v7-26", text: "me" },
        { id: "v7-27", text: "of" },
        { id: "v7-28", text: "grace," },
        { id: "v7-29", text: "both" },
        { id: "v7-30", text: "in" },
        { id: "v7-31", text: "my" },
        { id: "v7-32", text: "imprisonment" },
        { id: "v7-33", text: "and" },
        { id: "v7-34", text: "in" },
        { id: "v7-35", text: "the" },
        { id: "v7-36", text: "defense" },
        { id: "v7-37", text: "and" },
        { id: "v7-38", text: "confirmation" },
        { id: "v7-39", text: "of" },
        { id: "v7-40", text: "the" },
        { id: "v7-41", text: "gospel." },
      ],
    },
    {
      number: 8,
      text: "For God is my witness, how I yearn for you all with the affection of Christ Jesus.",
      words: [
        { id: "v8-1", text: "For" },
        { id: "v8-2", text: "God" },
        { id: "v8-3", text: "is" },
        { id: "v8-4", text: "my" },
        { id: "v8-5", text: "witness," },
        { id: "v8-6", text: "how" },
        { id: "v8-7", text: "I" },
        {
          id: "v8-8",
          text: "yearn",
          isKeyword: true,
          strongs: {
            number: "G1971",
            lemma: "ἐπιποθέω",
            transliteration: "epipotheō",
            pronunciation: "ep-ee-poth-eh'-o",
            partOfSpeech: "Verb",
            definition: "To long for intensely, crave with deep spiritual homesickness.",
            usageCount: 9,
          },
        },
        { id: "v8-9", text: "for" },
        { id: "v8-10", text: "you" },
        { id: "v8-11", text: "all" },
        { id: "v8-12", text: "with" },
        { id: "v8-13", text: "the" },
        {
          id: "v8-14",
          text: "affection",
          isKeyword: true,
          strongs: {
            number: "G4698",
            lemma: "σπλάγχνον",
            transliteration: "splagchnon",
            pronunciation: "splangkh'-non",
            partOfSpeech: "Noun, Neuter Plural",
            definition: "Inward gut-level compassion, tender mercies; the deepest visceral seat of love.",
            usageCount: 11,
          },
        },
        { id: "v8-15", text: "of" },
        { id: "v8-16", text: "Christ" },
        { id: "v8-17", text: "Jesus." },
      ],
    },
    {
      number: 9,
      text: "And it is my prayer that your love may abound more and more, with knowledge and all discernment,",
      words: [
        { id: "v9-1", text: "And" },
        { id: "v9-2", text: "it" },
        { id: "v9-3", text: "is" },
        { id: "v9-4", text: "my" },
        { id: "v9-5", text: "prayer" },
        { id: "v9-6", text: "that" },
        { id: "v9-7", text: "your" },
        {
          id: "v9-8",
          text: "love",
          isKeyword: true,
          strongs: {
            number: "G26",
            lemma: "ἀγάπη",
            transliteration: "agapē",
            pronunciation: "ag-ah'-pay",
            partOfSpeech: "Noun, Feminine",
            definition: "Self-sacrificing covenant love; seeking the ultimate good of the beloved.",
            usageCount: 116,
          },
        },
        { id: "v9-9", text: "may" },
        {
          id: "v9-10",
          text: "abound",
          isKeyword: true,
          strongs: {
            number: "G4052",
            lemma: "περισσεύω",
            transliteration: "perisseuō",
            pronunciation: "per-is-syoo'-o",
            partOfSpeech: "Verb, Present Active",
            definition: "To overflow, exceed a measure, superabound.",
            usageCount: 39,
          },
        },
        { id: "v9-11", text: "more" },
        { id: "v9-12", text: "and" },
        { id: "v9-13", text: "more," },
        { id: "v9-14", text: "with" },
        {
          id: "v9-15",
          text: "knowledge",
          isKeyword: true,
          strongs: {
            number: "G1922",
            lemma: "ἐπίγνωσις",
            transliteration: "epignōsis",
            pronunciation: "ep-ig'-no-sis",
            partOfSpeech: "Noun, Feminine",
            definition: "Full, precise, experiential knowledge of divine truth.",
            usageCount: 20,
          },
        },
        { id: "v9-16", text: "and" },
        { id: "v9-17", text: "all" },
        {
          id: "v9-18",
          text: "discernment,",
          isKeyword: true,
          strongs: {
            number: "G144",
            lemma: "αἴσθησις",
            transliteration: "aisthēsis",
            pronunciation: "ah'-ee-sthay-sis",
            partOfSpeech: "Noun, Feminine",
            definition: "Moral perception, practical spiritual insight to evaluate life choices accurately.",
            usageCount: 1,
          },
        },
      ],
    },
    {
      number: 10,
      text: "so that you may approve what is excellent, and so be pure and blameless for the day of Christ,",
      words: [
        { id: "v10-1", text: "so" },
        { id: "v10-2", text: "that" },
        { id: "v10-3", text: "you" },
        { id: "v10-4", text: "may" },
        {
          id: "v10-5",
          text: "approve",
          isKeyword: true,
          strongs: {
            number: "G1381",
            lemma: "δοκιμάζω",
            transliteration: "dokimazō",
            pronunciation: "dok-im-ad'-zo",
            partOfSpeech: "Verb",
            definition: "To test and approve by examination, as assayer tests precious metal for purity.",
            usageCount: 22,
          },
        },
        { id: "v10-6", text: "what" },
        { id: "v10-7", text: "is" },
        { id: "v10-8", text: "excellent," },
        { id: "v10-9", text: "and" },
        { id: "v10-10", text: "so" },
        { id: "v10-11", text: "be" },
        {
          id: "v10-12",
          text: "pure",
          isKeyword: true,
          strongs: {
            number: "G1506",
            lemma: "εἰλικρινής",
            transliteration: "eilikrinēs",
            pronunciation: "i-lik-ree-nace'",
            partOfSpeech: "Adjective",
            definition: "Unalloyed, sincere; judged in sunlight and found unblemished.",
            usageCount: 2,
          },
        },
        { id: "v10-13", text: "and" },
        { id: "v10-14", text: "blameless" },
        { id: "v10-15", text: "for" },
        { id: "v10-16", text: "the" },
        { id: "v10-17", text: "day" },
        { id: "v10-18", text: "of" },
        { id: "v10-19", text: "Christ," },
      ],
    },
    {
      number: 11,
      text: "filled with the fruit of righteousness that comes through Jesus Christ, to the glory and praise of God.",
      words: [
        { id: "v11-1", text: "filled" },
        { id: "v11-2", text: "with" },
        { id: "v11-3", text: "the" },
        { id: "v11-4", text: "fruit" },
        { id: "v11-5", text: "of" },
        { id: "v11-6", text: "righteousness" },
        { id: "v11-7", text: "that" },
        { id: "v11-8", text: "comes" },
        { id: "v11-9", text: "through" },
        { id: "v11-10", text: "Jesus" },
        { id: "v11-11", text: "Christ," },
        { id: "v11-12", text: "to" },
        { id: "v11-13", text: "the" },
        { id: "v11-14", text: "glory" },
        { id: "v11-15", text: "and" },
        { id: "v11-16", text: "praise" },
        { id: "v11-17", text: "of" },
        { id: "v11-18", text: "God." },
      ],
    },
  ],

  contextNotes: [
    {
      category: "HISTORICAL",
      title: "Roman Colony of Philippi & The Praetorian Guard",
      content:
        "Philippi was granted 'Ius Italicum' (Roman civic law and tax exemption) by Augustus after defeating Antony and Octavian's rivals. Most residents were retired Roman soldiers fiercely loyal to Caesar. When Paul wrote in Roman chains, his reference to the gospel advancing into the whole imperial guard was electrifying to this veteran community.",
    },
    {
      category: "CULTURAL",
      title: "The Nature of Greco-Roman Patronage vs. Koinōnia",
      content:
        "Ancient Hellenistic culture ran on patron-client patronage, where gifts incurred political obligations. Paul rejects the transactional patronage system and redefines the Philippians' financial gift as 'koinōnia' (sacrificial family partnership in the gospel), rendering them equal co-partakers in divine grace.",
    },
    {
      category: "GEOGRAPHICAL",
      title: "The Via Egnatia Trade Highway",
      content:
        "Philippi sat directly straddling the Via Egnatia, Rome's primary military highway connecting the Adriatic Sea with Byzantium (Istanbul). This strategic trade hub allowed Epaphroditus to travel the 800 miles to Rome carrying the Philippian church's relief funds to Paul.",
    },
  ],

  fullAnalysis: {
    observation: {
      summary:
        "Paul opens with pastoral warmth, celebrating his decade-long gospel partnership with the Philippians and lifting their eyes from his chains to God's guaranteed completion of their salvation.",
      characters: [
        { name: "Paul", role: "Apostle & Prisoner of Christ", significance: "Author, writing from custody in Rome with joyful affection." },
        { name: "Timothy", role: "Fellow Laborer & Spiritual Son", significance: "Co-sender, highly esteemed by the Philippian congregation." },
        { name: "Saints in Philippi", role: "Recipients", significance: "Includes Lydia (wealthy merchant), the Roman jailer, and former slave girl." },
        { name: "Overseers & Deacons", role: "Church Leadership", significance: "Earliest NT mention of distinct local church officers in an epistle salutation." },
      ],
      repeatedThemes: [
        { word: "Joy / Rejoicing (chara)", count: 4, nuance: "Supernatural gladness defying imprisonment." },
        { word: "Gospel (euangelion)", count: 6, nuance: "The central objective mission linking their lives." },
        { word: "Partnership (koinōnia)", count: 3, nuance: "Sacrificial financial, spiritual, and missionary co-labor." },
        { word: "Day of Christ", count: 2, nuance: "The eschatological horizon when sanctification is finished." },
      ],
      literaryStructure: [
        { point: "Apostolic Salutation & Identity as Servants", verses: "vv. 1–2" },
        { point: "Thanksgiving for Gospel Partnership", verses: "vv. 3–5" },
        { point: "The Theological Anchor: God's Sovereign Perseverance", verses: "v. 6" },
        { point: "Paul's Visceral Affection for the Congregation", verses: "vv. 7–8" },
        { point: "Intercessory Prayer for Discerning, Fruitful Love", verses: "vv. 9–11" },
      ],
      factualFindings: [
        "Paul identifies himself and Timothy solely as 'servants' (douloi), omitting his apostolic title.",
        "Paul prays with joy every single time he petitions God for the Philippians.",
        "Their financial and relational support has been consistent 'from the first day until now.'",
        "Paul holds them in his heart and yearns for them with the visceral compassion of Christ Himself.",
      ],
    },
    interpretation: {
      theologicalHeart:
        "God is both the divine initiator and guaranteed consummator of redemptive work in the believer. Christian perseverance is anchored not in human willpower, but in God's immutable covenant fidelity.",
      originalAudienceContext:
        "The Philippians were anxious about Paul's imprisonment in Rome. Paul reframes his chains: far from stopping the gospel, his trial has emboldened the brothers and advanced Christ's name inside the elite Praetorian guard.",
      exegeticalInsights: [
        {
          topic: "Perseverance of the Saints (v. 6)",
          explanation:
            "The verbs 'enarchomai' (began) and 'epiteleo' (bring to completion) form an intentional theological bookend. Salvation is an unbroken golden chain from divine election to final glorification at the Day of Jesus Christ.",
        },
        {
          topic: "Love Guided by Discernment (vv. 9–10)",
          explanation:
            "Biblical love (agapē) is not blind sentimentalism. Paul prays that their love will be shaped by 'epignosis' (full spiritual truth) and 'aisthēsis' (moral discernment), enabling them to test and approve what is truly excellent.",
        },
      ],
      difficultiesExplained: [
        {
          question: "Is verse 6 speaking of individual salvation or the church's collective ministry?",
          answer:
            "Both. The 'you' is plural (hymin), encompassing the entire congregation's corporate health and mission, but rooted fundamentally in each individual saint's regeneration by the Holy Spirit.",
        },
      ],
    },
    application: {
      summary:
        "Inductive study reaches down to our inner affections and perspectives. Apply Philippians 1 through the 9 practical SPACEPETS lenses.",
      spacepetsPoints: [
        {
          letter: "P",
          title: "Promise to Claim",
          takeaway: "God finishes what He starts. When spiritual exhaustion or self-doubt creeps in, rest in the promise that Christ is completing His work in you.",
          actionStep: "Memorize Philippians 1:6 and recite it whenever anxiety over your spiritual progress arises.",
        },
        {
          letter: "A",
          title: "Attitude to Change",
          takeaway: "Trade circumstance-dependent anxiety for gospel joy. Paul rejoiced in chains because his joy was anchored in Christ, not comfort.",
          actionStep: "Identify one difficult situation in your week and deliberately list three reasons to thank God in the middle of it.",
        },
        {
          letter: "C",
          title: "Command to Obey",
          takeaway: "Cultivate discerning, knowledgeable love rather than reckless impulse.",
          actionStep: "Before making a key decision this week, pause and evaluate whether it approves what is spiritually excellent or merely convenient.",
        },
        {
          letter: "E",
          title: "Example to Follow",
          takeaway: "Imitate Paul's posture of persistent intercessory prayer filled with thanksgiving for fellow believers.",
          actionStep: "Choose two people in your church or study group and write them an encouraging note thanking God for their gospel partnership.",
        },
        {
          letter: "P",
          title: "Prayer to Pray",
          takeaway: "Pray verses 9–11 back to God for your family and church community.",
          actionStep: "Pray: 'Lord, cause our love to overflow more and more in deep insight and moral discernment, so we may bear fruit for Your praise.'",
        },
        {
          letter: "T",
          title: "Truth to Believe",
          takeaway: "All our spiritual fruit comes through Jesus Christ and points ultimately to the glory and praise of God.",
          actionStep: "Acknowledge in prayer that any righteousness in your life is the supernatural harvest of Christ dwelling within you.",
        },
      ],
    },
  },

  guidedQuestions: {
    observe: [
      {
        id: "obs-1",
        prompt: "1. Who are the main people mentioned, and what roles do they hold in the passage?",
        placeholder: "e.g., Paul, Timothy, overseers, deacons, saints in Philippi...",
        hint: "Look at verses 1 and 7–8 for the relationship between the author and his readers.",
      },
      {
        id: "obs-2",
        prompt: "2. What words, phrases, or themes are repeated multiple times?",
        placeholder: "e.g., 'joy', 'prayer', 'gospel', 'partnership', 'day of Jesus Christ'...",
        hint: "Note how often Paul mentions prayer and joy within just the first four verses.",
      },
      {
        id: "obs-3",
        prompt: "3. What specific facts are revealed about Paul's current physical situation?",
        placeholder: "e.g., He is in imprisonment/chains, but holds deep affection for the church...",
        hint: "Check verse 7 regarding his chains and defense of the gospel.",
      },
      {
        id: "obs-4",
        prompt: "4. In your own words, write a 2–3 sentence paraphrase of verses 3–6.",
        placeholder: "Every time I think of you, I thank God with joy because...",
        hint: "Try explaining Paul's core gratitude to someone who has never read the Bible.",
      },
    ],
    interpret: [
      {
        id: "int-1",
        prompt: "1. What did Paul mean by their 'partnership (koinōnia) in the gospel' in verse 5?",
        placeholder: "Reflect on how the Philippians shared in Paul's mission materially and spiritually...",
        hint: "Tap on the Strong's G2842 lemma in verse 5 to view its commercial and covenantal meaning.",
      },
      {
        id: "int-2",
        prompt: "2. Why is verse 6 ('He who began a good work...') such a powerful theological anchor?",
        placeholder: "What does this reveal about who initiates and who sustains our sanctification?",
        hint: "Consider the contrast between human fragility and God's sovereign covenant promise.",
      },
      {
        id: "int-3",
        prompt: "3. Why does Paul pray for love to abound WITH 'knowledge and all discernment' in verse 9?",
        placeholder: "Why isn't sincere affection enough on its own without biblical wisdom?",
        hint: "What happens when love lacks moral discernment versus when knowledge lacks love?",
      },
    ],
  },
};
