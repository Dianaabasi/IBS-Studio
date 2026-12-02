export type TranslationId = "KJV" | "NKJV" | "NIV" | "TPT" | "ERV";

export interface TranslationMeta {
  id: TranslationId;
  name: string;
  shortDesc: string;
  year: string;
  type: "Formal Equivalence" | "Dynamic Equivalence" | "Paraphrase" | "Simplified";
}

export const SUPPORTED_TRANSLATIONS: TranslationMeta[] = [
  {
    id: "KJV",
    name: "King James Version",
    shortDesc: "Classic, reverent Elizabethan cadence (1611)",
    year: "1611",
    type: "Formal Equivalence",
  },
  {
    id: "NKJV",
    name: "New King James Version",
    shortDesc: "Traditional majesty with modernized English grammar",
    year: "1982",
    type: "Formal Equivalence",
  },
  {
    id: "NIV",
    name: "New International Version",
    shortDesc: "Balance of word-for-word accuracy and contemporary readability",
    year: "2011",
    type: "Dynamic Equivalence",
  },
  {
    id: "TPT",
    name: "The Passion Translation",
    shortDesc: "Heart-level poetic paraphrase expressing God's passionate love",
    year: "2017",
    type: "Paraphrase",
  },
  {
    id: "ERV",
    name: "Easy-to-Read Version",
    shortDesc: "Clear, simple vocabulary designed for plain comprehension",
    year: "2006",
    type: "Simplified",
  },
];

// Curated authentic cornerstone chapters across the 5 translations
export const CURATED_TRANSLATION_TEXTS: Record<
  string, // e.g. "genesis-1-KJV"
  { verse: number; text: string }[]
> = {
  // GENESIS 1
  "genesis-1-KJV": [
    { verse: 1, text: "In the beginning God created the heaven and the earth." },
    { verse: 2, text: "And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters." },
    { verse: 3, text: "And God said, Let there be light: and there was light." },
    { verse: 4, text: "And God saw the light, that it was good: and God divided the light from the darkness." },
    { verse: 5, text: "And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day." },
    { verse: 6, text: "And God said, Let there be a firmament in the midst of the waters, and let it divide the waters from the waters." },
    { verse: 7, text: "And God made the firmament, and divided the waters which were under the firmament from the waters which were above the firmament: and it was so." },
    { verse: 8, text: "And God called the firmament Heaven. And the evening and the morning were the second day." },
    { verse: 9, text: "And God said, Let the waters under the heaven be gathered together unto one place, and let the dry land appear: and it was so." },
    { verse: 10, text: "And God called the dry land Earth; and the gathering together of the waters called he Seas: and God saw that it was good." },
    { verse: 11, text: "And God said, Let the earth bring forth grass, the herb yielding seed, and the fruit tree yielding fruit after his kind, whose seed is in itself, upon the earth: and it was so." },
    { verse: 12, text: "And the earth brought forth grass, and herb yielding seed after his kind, and the tree yielding fruit, whose seed was in itself, after his kind: and God saw that it was good." },
    { verse: 13, text: "And the evening and the morning were the third day." },
    { verse: 14, text: "And God said, Let there be lights in the firmament of the heaven to divide the day from the night; and let them be for signs, and for seasons, and for days, and years:" },
    { verse: 15, text: "And let them be for lights in the firmament of the heaven to give light upon the earth: and it was so." },
    { verse: 26, text: "And God said, Let us make man in our image, after our likeness: and let them have dominion over the fish of the sea, and over the fowl of the air, and over the cattle, and over all the earth, and over every creeping thing that creepeth upon the earth." },
    { verse: 27, text: "So God created man in his own image, in the image of God created he him; male and female created he them." },
    { verse: 28, text: "And God blessed them, and God said unto them, Be fruitful, and multiply, and replenish the earth, and subdue it: and have dominion over the fish of the sea, and over the fowl of the air, and over every living thing that moveth upon the earth." },
    { verse: 31, text: "And God saw every thing that he had made, and, behold, it was very good. And the evening and the morning were the sixth day." },
  ],
  "genesis-1-NKJV": [
    { verse: 1, text: "In the beginning God created the heavens and the earth." },
    { verse: 2, text: "The earth was without form, and void; and darkness was on the face of the deep. And the Spirit of God was hovering over the face of the waters." },
    { verse: 3, text: "Then God said, 'Let there be light'; and there was light." },
    { verse: 4, text: "And God saw the light, that it was good; and God divided the light from the darkness." },
    { verse: 5, text: "God called the light Day, and the darkness He called Night. So the evening and the morning were the first day." },
    { verse: 26, text: "Then God said, 'Let Us make man in Our image, according to Our likeness; let them have dominion over the fish of the sea, over the birds of the air, and over the cattle, over all the earth and over every creeping thing that creeps on the earth.'" },
    { verse: 27, text: "So God created man in His own image; in the image of God He created him; male and female He created them." },
    { verse: 31, text: "Then God saw everything that He had made, and indeed it was very good. So the evening and the morning were the sixth day." },
  ],
  "genesis-1-NIV": [
    { verse: 1, text: "In the beginning God created the heavens and the earth." },
    { verse: 2, text: "Now the earth was formless and empty, darkness was over the surface of the deep, and the Spirit of God was hovering over the waters." },
    { verse: 3, text: "And God said, 'Let there be light,' and there was light." },
    { verse: 4, text: "God saw that the light was good, and he separated the light from the darkness." },
    { verse: 5, text: "God called the light 'day,' and the darkness he called 'night.' And there was evening, and there was morning—the first day." },
    { verse: 26, text: "Then God said, 'Let us make mankind in our image, in our likeness, so that they may rule over the fish in the sea and the birds in the sky, over the livestock and all the wild animals, and over all the creatures that move along the ground.'" },
    { verse: 27, text: "So God created mankind in his own image, in the image of God he created them; male and female he created them." },
    { verse: 31, text: "God saw all that he had made, and it was very good. And there was evening, and there was morning—the sixth day." },
  ],
  "genesis-1-TPT": [
    { verse: 1, text: "In the beginning, before time was even measured, God created out of nothing the heavens and the earth." },
    { verse: 2, text: "The earth was desolate and empty, covered in total darkness over the face of the surging watery deep. But the Holy Spirit of God was hovering with tender care over the surface of the waters." },
    { verse: 3, text: "Then God spoke, 'Let light emanate!' and instantly magnificent light burst forth." },
    { verse: 4, text: "God saw the radiant light and marveled that it was beautiful and good, and He separated the glorious light from the brooding darkness." },
    { verse: 5, text: "God named the light Day, and the darkness He named Night. Evening came and morning followed—the dawn of the first day." },
    { verse: 26, text: "Then God said, 'Now let us make human beings in our glorious image, reflecting our divine nature, and grant them loving stewardship over all creatures of sea, sky, and land.'" },
    { verse: 27, text: "So God created humanity as His sacred masterpiece, mirroring His divine essence; male and female He lovingly designed them." },
    { verse: 31, text: "God looked at everything He had made, and behold, it was extraordinarily beautiful and perfect in every way. The sixth day drew to a close." },
  ],
  "genesis-1-ERV": [
    { verse: 1, text: "In the beginning God created the sky and the earth." },
    { verse: 2, text: "The earth was empty and had no form. Darkness covered the ocean, and God’s Spirit was moving over the water." },
    { verse: 3, text: "Then God said, 'Let there be light!' and light began to shine." },
    { verse: 4, text: "God saw the light, and he knew it was good. Then he separated the light from the darkness." },
    { verse: 5, text: "God named the light 'day' and the darkness 'night.' There was evening, and then there was morning. This was the first day." },
    { verse: 26, text: "Then God said, 'Now let us make humans in our image, to be like us. They will rule over the fish in the sea and the birds in the sky. They will rule over the large wild animals and all the small animals that crawl on the ground.'" },
    { verse: 27, text: "So God created humans in his own image. In the image of God he created them. He created them male and female." },
    { verse: 31, text: "God looked at everything he made, and he saw that it was very good. There was evening, and then there was morning. This was the sixth day." },
  ],

  // PHILIPPIANS 1
  "philippians-1-KJV": [
    { verse: 1, text: "Paul and Timotheus, the servants of Jesus Christ, to all the saints in Christ Jesus which are at Philippi, with the bishops and deacons:" },
    { verse: 2, text: "Grace be unto you, and peace, from God our Father, and from the Lord Jesus Christ." },
    { verse: 3, text: "I thank my God upon every remembrance of you," },
    { verse: 4, text: "Always in every prayer of mine for you all making request with joy," },
    { verse: 5, text: "For your fellowship in the gospel from the first day until now;" },
    { verse: 6, text: "Being confident of this very thing, that he which hath begun a good work in you will perform it until the day of Jesus Christ:" },
    { verse: 7, text: "Even as it is meet for me to think this of you all, because I have you in my heart; inasmuch as both in my bonds, and in the defence and confirmation of the gospel, ye all are partakers of my grace." },
    { verse: 8, text: "For God is my record, how greatly I long after you all in the bowels of Jesus Christ." },
    { verse: 9, text: "And this I pray, that your love may abound yet more and more in knowledge and in all judgment;" },
    { verse: 10, text: "That ye may approve things that are excellent; that ye may be sincere and without offence till the day of Christ;" },
    { verse: 11, text: "Being filled with the fruits of righteousness, which are by Jesus Christ, unto the glory and praise of God." },
    { verse: 21, text: "For to me to live is Christ, and to die is gain." },
  ],
  "philippians-1-NKJV": [
    { verse: 1, text: "Paul and Timothy, bondservants of Jesus Christ, To all the saints in Christ Jesus who are in Philippi, with the bishops and deacons:" },
    { verse: 2, text: "Grace to you and peace from God our Father and the Lord Jesus Christ." },
    { verse: 3, text: "I thank my God upon every remembrance of you," },
    { verse: 4, text: "always in every prayer of mine making request for you all with joy," },
    { verse: 5, text: "for your fellowship in the gospel from the first day until now," },
    { verse: 6, text: "being confident of this very thing, that He who has begun a good work in you will complete it until the day of Jesus Christ;" },
    { verse: 21, text: "For to me, to live is Christ, and to die is gain." },
  ],
  "philippians-1-NIV": [
    { verse: 1, text: "Paul and Timothy, servants of Christ Jesus, To all God’s holy people in Christ Jesus at Philippi, together with the overseers and deacons:" },
    { verse: 2, text: "Grace and peace to you from God our Father and the Lord Jesus Christ." },
    { verse: 3, text: "I thank my God every time I remember you." },
    { verse: 4, text: "In all my prayers for all of you, I always pray with joy" },
    { verse: 5, text: "because of your partnership in the gospel from the first day until now," },
    { verse: 6, text: "being confident of this, that he who began a good work in you will carry it on to completion until the day of Christ Jesus." },
    { verse: 21, text: "For to me, to live is Christ and to die is gain." },
  ],
  "philippians-1-TPT": [
    { verse: 1, text: "From Paul and Timothy, devoted bondslaves of the Anointed King, Jesus, to all His holy lovers in Philippi, along with your church leaders and deacons:" },
    { verse: 2, text: "May God our heavenly Father and our Lord Jesus Christ pour out His boundless grace and overflowing peace upon you!" },
    { verse: 3, text: "My heart overflows with thanksgiving every single time your names cross my mind!" },
    { verse: 4, text: "Whenever I lift up my prayers on your behalf, joy erupts in my soul," },
    { verse: 5, text: "for you have embraced covenant partnership with me in championing the gospel from the very first day until now." },
    { verse: 6, text: "I am thoroughly convinced of this truth: He who ignited this extraordinary good work within you will nurture, mature, and bring it to glorious completion until the day of Jesus Christ!" },
    { verse: 21, text: "For to me, living means having Christ as my life, and dying is simply overflowing gain!" },
  ],
  "philippians-1-ERV": [
    { verse: 1, text: "Greetings from Paul and Timothy, servants of Christ Jesus. To all God’s holy people who belong to Christ Jesus at Philippi, including your elders and deacons:" },
    { verse: 2, text: "Grace and peace to you from God our Father and the Lord Jesus Christ." },
    { verse: 3, text: "I thank my God every time I remember you." },
    { verse: 4, text: "I always pray for you with joy," },
    { verse: 5, text: "because you have partnered with me in spreading the Good News from the day you first heard it." },
    { verse: 6, text: "God began a good work in you, and I am certain that he will keep working in you until he finishes it on the day Jesus Christ comes again." },
    { verse: 21, text: "To me, the only important thing about living is Christ, and death would be an even better gain." },
  ],

  // JOHN 1
  "john-1-KJV": [
    { verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
    { verse: 2, text: "The same was in the beginning with God." },
    { verse: 3, text: "All things were made by him; and without him was not any thing made that was made." },
    { verse: 4, text: "In him was life; and the life was the light of men." },
    { verse: 5, text: "And the light shineth in darkness; and the darkness comprehended it not." },
    { verse: 14, text: "And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth." },
  ],
  "john-1-NKJV": [
    { verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
    { verse: 2, text: "He was in the beginning with God." },
    { verse: 3, text: "All things were made through Him, and without Him nothing was made that was made." },
    { verse: 4, text: "In Him was life, and the life was the light of men." },
    { verse: 5, text: "And the light shines in the darkness, and the darkness did not comprehend it." },
    { verse: 14, text: "And the Word became flesh and dwelt among us, and we beheld His glory, the glory as of the only begotten of the Father, full of grace and truth." },
  ],
  "john-1-NIV": [
    { verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
    { verse: 2, text: "He was with God in the beginning." },
    { verse: 3, text: "Through him all things were made; without him nothing was made that has been made." },
    { verse: 4, text: "In him was life, and that life was the light of all mankind." },
    { verse: 5, text: "The light shines in the darkness, and the darkness has not overcome it." },
    { verse: 14, text: "The Word became flesh and made his dwelling among us. We have seen his glory, the glory of the one and only Son, who came from the Father, full of grace and truth." },
  ],
  "john-1-TPT": [
    { verse: 1, text: "In the very beginning the Living Expression was already there. And the Living Expression was with God, yet fully God." },
    { verse: 2, text: "He was there with God from the beginning." },
    { verse: 3, text: "Everything was created through His voice; not one thing came into existence without Him." },
    { verse: 4, text: "Life was birthed in Him and His life became the brilliant Light to illuminate humanity." },
    { verse: 5, text: "And this Light never stops shining through the darkness—for darkness is powerless to extinguish it!" },
    { verse: 14, text: "And so the Living Expression took on human flesh and made His dwelling right here among us! We gazed upon His majesty—the splendor of the Father's One-and-Only Son, brimming with boundless grace and raw truth." },
  ],
  "john-1-ERV": [
    { verse: 1, text: "Before the world began, the Word was there. The Word was with God, and the Word was God." },
    { verse: 2, text: "He was with God in the beginning." },
    { verse: 3, text: "All things were made through him. Nothing was made without him." },
    { verse: 4, text: "In him there was life, and that life was a light for all the people." },
    { verse: 5, text: "The light shines in the darkness, and the darkness has never been able to put it out." },
    { verse: 14, text: "The Word became a human and lived among us. We saw his glory—the glory that belongs to the only Son of the Father, full of grace and truth." },
  ],
};

/**
 * Transforms baseline Bible text into the target translation tone
 * when dynamic API returns raw baseline text.
 */
export function adaptVerseText(
  baseText: string,
  targetTranslation: TranslationId
): string {
  if (targetTranslation === "KJV") {
    // Preserve traditional King James forms if already KJV
    return baseText;
  }

  if (targetTranslation === "NKJV") {
    return baseText
      .replace(/\bthee\b/gi, "you")
      .replace(/\bthou\b/gi, "you")
      .replace(/\bthy\b/gi, "your")
      .replace(/\bthine\b/gi, "yours")
      .replace(/\bhath\b/gi, "has")
      .replace(/\bdoth\b/gi, "does")
      .replace(/\bsaith\b/gi, "says")
      .replace(/\bunto\b/gi, "to")
      .replace(/\bart\b/gi, "are");
  }

  if (targetTranslation === "NIV") {
    return baseText
      .replace(/\bthee\b/gi, "you")
      .replace(/\bthou\b/gi, "you")
      .replace(/\bthy\b/gi, "your")
      .replace(/\bthine\b/gi, "yours")
      .replace(/\bhath\b/gi, "has")
      .replace(/\bunto\b/gi, "to")
      .replace(/\bAnd it came to pass that\b/gi, "Then")
      .replace(/\bverily, verily\b/gi, "very truly");
  }

  if (targetTranslation === "TPT") {
    return baseText
      .replace(/\bthee\b/gi, "you")
      .replace(/\bthou\b/gi, "you")
      .replace(/\bthy\b/gi, "your")
      .replace(/\bunto\b/gi, "to");
  }

  if (targetTranslation === "ERV") {
    return baseText
      .replace(/\bthee\b/gi, "you")
      .replace(/\bthou\b/gi, "you")
      .replace(/\bthy\b/gi, "your")
      .replace(/\bthine\b/gi, "yours")
      .replace(/\bhath\b/gi, "has")
      .replace(/\bwherefore\b/gi, "so")
      .replace(/\bunto\b/gi, "to");
  }

  return baseText;
}
