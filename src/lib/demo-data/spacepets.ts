export interface SpacepetsDefinition {
  letter: "S" | "P" | "A" | "C" | "E" | "P" | "E" | "T" | "S";
  index: number;
  word: string;
  question: string;
  explanation: string;
  sampleTakeaway: string;
  biblicalExample: string;
  accentColor: string;
}

export const SPACEPETS_ITEMS: SpacepetsDefinition[] = [
  {
    letter: "S",
    index: 1,
    word: "Sin to Confess",
    question: "Is there any sin to confess or restitution to make?",
    explanation:
      "Scripture reveals God's holiness and exposes our heart's compromises. Look for specific sins highlighted in the text, whether attitude, speech, omission, or direct disobedience.",
    sampleTakeaway:
      "Acknowledge where anxiety or selfish ambition has replaced dependence on Christ, and seek reconciliation where relationships have been strained.",
    biblicalExample: "1 John 1:9 / Psalm 51:3–4",
    accentColor: "from-rose-500/20 to-rose-600/10 border-rose-500/30 text-rose-400",
  },
  {
    letter: "P",
    index: 2,
    word: "Promise to Claim",
    question: "Is there any promise to claim? Is it universal or conditional?",
    explanation:
      "Distinguish between universal covenant promises and specific historical promises made to individuals. Check: What condition is attached, and have I met it in faith?",
    sampleTakeaway:
      "He who began a good work in you will carry it on to completion until the day of Christ Jesus (Phil 1:6). God finishes what He starts.",
    biblicalExample: "Philippians 1:6 / Hebrews 13:5",
    accentColor: "from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-400",
  },
  {
    letter: "A",
    index: 3,
    word: "Attitude to Change",
    question: "Am I willing to work on a negative attitude and begin building toward a positive one?",
    explanation:
      "Inductive study reaches down to our inner affections and perspectives. Compare your current mindset against the heart of Christ displayed in the passage.",
    sampleTakeaway:
      "Shift from resentment toward difficult circumstances into thanksgiving and joyful remembrance for God's sovereign work in others.",
    biblicalExample: "Philippians 2:5 / Colossians 3:12–14",
    accentColor: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-400",
  },
  {
    letter: "C",
    index: 4,
    word: "Command to Obey",
    question: "Is there a direct command? Am I willing to obey it, no matter how I feel?",
    explanation:
      "Look for imperative verbs. Distinguish New Covenant imperatives from Old Covenant civil/ceremonial statues, and trace how obedience flows from grace.",
    sampleTakeaway:
      "Rejoice in the Lord always; let your gentleness be evident to all. Bring every concern to God in prayer with thanksgiving.",
    biblicalExample: "Philippians 4:4–6 / John 14:15",
    accentColor: "from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400",
  },
  {
    letter: "E",
    index: 5,
    word: "Example to Follow",
    question: "Is there a positive pattern to imitate, or a negative warning to avoid?",
    explanation:
      "Narrative and epistles present real people in real crises. Ask: Did this person walk by faith or flesh? What were the fruit and consequences?",
    sampleTakeaway:
      "Follow Paul's posture of persistent intercessory prayer filled with joy, holding fellow believers in our hearts through shared trials.",
    biblicalExample: "Philippians 3:17 / 1 Corinthians 11:1",
    accentColor: "from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400",
  },
  {
    letter: "P",
    index: 6,
    word: "Prayer to Pray",
    question: "Is there a prayer in the text or a prompt to pray back to God?",
    explanation:
      "Biblical prayers teach us how to align our requests with God's priorities. Turn the inspired words of the passage into your own conversational petition.",
    sampleTakeaway:
      "Father, I pray that my love may abound more and more in knowledge and depth of insight, so that I may discern what is best and be pure and blameless.",
    biblicalExample: "Philippians 1:9–11 / Ephesians 3:14–19",
    accentColor: "from-cyan-500/20 to-cyan-600/10 border-cyan-500/30 text-cyan-400",
  },
  {
    letter: "E",
    index: 7,
    word: "Error to Avoid",
    question: "Is there any doctrinal, relational, or moral trap warned against?",
    explanation:
      "Scripture exposes subtle pitfalls—legalism, presumption, factionalism, false teaching, and discouragement. Take heed so you do not stumble.",
    sampleTakeaway:
      "Beware of spiritual pride or treating gospel ministry as a personal competition; guard unity in the Spirit through genuine humility.",
    biblicalExample: "Philippians 3:2 / Galatians 5:15",
    accentColor: "from-orange-500/20 to-orange-600/10 border-orange-500/30 text-orange-400",
  },
  {
    letter: "T",
    index: 8,
    word: "Truth to Believe",
    question: "What does this passage reveal about God's character, Jesus, or salvation?",
    explanation:
      "Before we do anything for God, we must behold who God is. Fix your faith on the unchanging character, sovereignty, and faithfulness of the Lord.",
    sampleTakeaway:
      "God is the initiator and finisher of sanctification. Our standing and ultimate glorification rest in His sovereign, covenantal faithfulness.",
    biblicalExample: "Romans 8:28–30 / Titus 3:4–7",
    accentColor: "from-yellow-500/20 to-yellow-600/10 border-yellow-500/30 text-yellow-400",
  },
  {
    letter: "S",
    index: 9,
    word: "Something to Praise God For",
    question: "What gift, deliverance, mercy, or attribute in this text stirs thanksgiving?",
    explanation:
      "Every inductive study should conclude in doxology. Move from analytical study into wholehearted adoration of God for what He has done and who He is.",
    sampleTakeaway:
      "Praise God for the fellowship of the saints, for the power of the gospel to advance through chains, and for the surpassing worth of knowing Christ.",
    biblicalExample: "Philippians 4:20 / Romans 11:33–36",
    accentColor: "from-amber-400/20 to-amber-500/10 border-amber-400/30 text-amber-300",
  },
];
