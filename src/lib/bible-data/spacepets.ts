export interface SpacepetsFrameworkItem {
  key: string; // unique key e.g. "S-1", "P-2"
  letter: "S" | "P" | "A" | "C" | "E" | "P" | "E" | "T" | "S";
  index: number;
  word: string;
  question: string;
  explanation: string;
}

export const SPACEPETS_FRAMEWORK: SpacepetsFrameworkItem[] = [
  {
    key: "S-1",
    letter: "S",
    index: 1,
    word: "Sin to Confess",
    question: "Is there any sin to confess or restitution to make?",
    explanation:
      "Look for specific sins exposed by the text—whether attitude, speech, omission, or direct disobedience.",
  },
  {
    key: "P-2",
    letter: "P",
    index: 2,
    word: "Promise to Claim",
    question: "Is there any promise to claim? Is it universal or conditional?",
    explanation:
      "Distinguish universal covenant promises from historical promises made to specific individuals.",
  },
  {
    key: "A-3",
    letter: "A",
    index: 3,
    word: "Attitude to Change",
    question: "What mindset or inner posture needs to align with Christ?",
    explanation:
      "Compare your current affections and perspectives against the heart of Christ revealed in the passage.",
  },
  {
    key: "C-4",
    letter: "C",
    index: 4,
    word: "Command to Obey",
    question: "Is there a direct command to obey by God's grace?",
    explanation:
      "Look for imperative verbs and trace how Gospel obedience flows from union with Christ.",
  },
  {
    key: "E-5",
    letter: "E",
    index: 5,
    word: "Example to Follow",
    question: "Is there a faithful pattern to imitate or negative example to heed?",
    explanation:
      "Observe real people in real trials: did they walk by faith or flesh, and what was the fruit?",
  },
  {
    key: "P-6",
    letter: "P",
    index: 6,
    word: "Prayer to Pray",
    question: "Is there a prayer in the text or a truth to pray back to God?",
    explanation:
      "Turn the inspired words and priorities of the passage into personal petition and intercession.",
  },
  {
    key: "E-7",
    letter: "E",
    index: 7,
    word: "Error to Avoid",
    question: "Is there a doctrinal, relational, or moral trap warned against?",
    explanation:
      "Scripture exposes subtle pitfalls—legalism, pride, division, presumption, and unbelief.",
  },
  {
    key: "T-8",
    letter: "T",
    index: 8,
    word: "Truth to Believe",
    question: "What does this passage reveal about God the Father, Son, or Spirit?",
    explanation:
      "Before doing anything for God, behold who God is—His character, holiness, mercy, and sovereignty.",
  },
  {
    key: "S-9",
    letter: "S",
    index: 9,
    word: "Something to Praise God For",
    question: "What mercy, deliverance, or attribute stirs thanksgiving?",
    explanation:
      "Every inductive study culminates in doxology—adoring God for who He is and what He has done.",
  },
];
