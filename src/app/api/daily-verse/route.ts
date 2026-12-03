import dns from "node:dns";
import https from "node:https";
import net from "node:net";
import { NextResponse } from "next/server";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function") {
  net.setDefaultAutoSelectFamilyAttemptTimeout(5000);
}

interface DailyVerseRef {
  reference: string;
  bookSlug: string;
  chapterNumber: number;
  fallbackText: string;
}

const DAILY_VERSE_SCHEDULE: DailyVerseRef[] = [
  {
    reference: "Philippians 1:6",
    bookSlug: "philippians",
    chapterNumber: 1,
    fallbackText:
      "being confident of this very thing, that he who began a good work in you will complete it until the day of Jesus Christ.",
  },
  {
    reference: "Psalm 119:105",
    bookSlug: "psalms",
    chapterNumber: 119,
    fallbackText: "Your word is a lamp to my feet, and a light for my path.",
  },
  {
    reference: "Proverbs 3:5-6",
    bookSlug: "proverbs",
    chapterNumber: 3,
    fallbackText:
      "Trust in Yahweh with all your heart, and don't lean on your own understanding. In all your ways acknowledge him, and he will make your paths straight.",
  },
  {
    reference: "Romans 8:28",
    bookSlug: "romans",
    chapterNumber: 8,
    fallbackText:
      "We know that all things work together for good for those who love God, for those who are called according to his purpose.",
  },
  {
    reference: "Joshua 1:9",
    bookSlug: "joshua",
    chapterNumber: 1,
    fallbackText:
      "Haven't I commanded you? Be strong and courageous. Don't be afraid. Don't be dismayed, for Yahweh your God is with you wherever you go.",
  },
  {
    reference: "Isaiah 40:31",
    bookSlug: "isaiah",
    chapterNumber: 40,
    fallbackText:
      "But those who wait for Yahweh will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint.",
  },
  {
    reference: "2 Timothy 3:16",
    bookSlug: "2-timothy",
    chapterNumber: 3,
    fallbackText:
      "Every Scripture is God-breathed and profitable for teaching, for reproof, for correction, and for instruction in righteousness,",
  },
  {
    reference: "Colossians 3:16",
    bookSlug: "colossians",
    chapterNumber: 3,
    fallbackText:
      "Let the word of Christ dwell in you richly; in all wisdom teaching and admonishing one another with psalms, hymns, and spiritual songs, singing with grace in your heart to the Lord.",
  },
  {
    reference: "John 15:5",
    bookSlug: "john",
    chapterNumber: 15,
    fallbackText:
      "I am the vine. You are the branches. He who remains in me and I in him bears much fruit, for apart from me you can do nothing.",
  },
  {
    reference: "Psalm 1:2-3",
    bookSlug: "psalms",
    chapterNumber: 1,
    fallbackText:
      "But his delight is in Yahweh's law. On his law he meditates day and night. He will be like a tree planted by the streams of water, that produces its fruit in its season, whose leaf also does not wither. Whatever he does shall prosper.",
  },
  {
    reference: "Hebrews 4:12",
    bookSlug: "hebrews",
    chapterNumber: 4,
    fallbackText:
      "For the word of God is living and active, and sharper than any two-edged sword, piercing even to the dividing of soul and spirit, of both joints and marrow, and is able to discern the thoughts and intentions of the heart.",
  },
  {
    reference: "Romans 12:2",
    bookSlug: "romans",
    chapterNumber: 12,
    fallbackText:
      "Don't be conformed to this world, but be transformed by the renewing of your mind, so that you may prove what is the good, well-pleasing, and perfect will of God.",
  },
  {
    reference: "Philippians 4:6-7",
    bookSlug: "philippians",
    chapterNumber: 4,
    fallbackText:
      "In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your thoughts in Christ Jesus.",
  },
  {
    reference: "Matthew 11:28",
    bookSlug: "matthew",
    chapterNumber: 11,
    fallbackText:
      "Come to me, all you who labor and are heavily burdened, and I will give you rest.",
  },
  {
    reference: "Psalm 23:1-3",
    bookSlug: "psalms",
    chapterNumber: 23,
    fallbackText:
      "Yahweh is my shepherd; I shall lack nothing. He makes me lie down in green pastures. He leads me beside still waters. He restores my soul. He guides me in the paths of righteousness for his name's sake.",
  },
  {
    reference: "Lamentations 3:22-23",
    bookSlug: "lamentations",
    chapterNumber: 3,
    fallbackText:
      "It is because of Yahweh's loving kindnesses that we are not consumed, because his compassion doesn't fail. They are new every morning. Great is your faithfulness.",
  },
  {
    reference: "Ephesians 2:8-9",
    bookSlug: "ephesians",
    chapterNumber: 2,
    fallbackText:
      "for by grace you have been saved through faith, and that not of yourselves; it is the gift of God, not of works, that no one would boast.",
  },
  {
    reference: "James 1:5",
    bookSlug: "james",
    chapterNumber: 1,
    fallbackText:
      "But if any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach, and it will be given to him.",
  },
  {
    reference: "1 Peter 5:7",
    bookSlug: "1-peter",
    chapterNumber: 5,
    fallbackText: "casting all your worries on him, because he cares for you.",
  },
  {
    reference: "Psalm 46:1",
    bookSlug: "psalms",
    chapterNumber: 46,
    fallbackText:
      "God is our refuge and strength, a very present help in trouble.",
  },
  {
    reference: "Micah 6:8",
    bookSlug: "micah",
    chapterNumber: 6,
    fallbackText:
      "He has shown you, O man, what is good. What does Yahweh require of you, but to act justly, to love mercy, and to walk humbly with your God?",
  },
  {
    reference: "2 Corinthians 12:9",
    bookSlug: "2-corinthians",
    chapterNumber: 12,
    fallbackText:
      "He has said to me, \"My grace is sufficient for you, for my power is made perfect in weakness.\" Most gladly therefore I will rather glory in my weaknesses, that the power of Christ may rest on me.",
  },
  {
    reference: "Galatians 2:20",
    bookSlug: "galatians",
    chapterNumber: 2,
    fallbackText:
      "I have been crucified with Christ, and it is no longer I who live, but Christ lives in me. That life which I now live in the flesh, I live by faith in the Son of God, who loved me and gave himself up for me.",
  },
  {
    reference: "John 1:14",
    bookSlug: "john",
    chapterNumber: 1,
    fallbackText:
      "The Word became flesh and lived among us. We saw his glory, such glory as of the only born Son of the Father, full of grace and truth.",
  },
  {
    reference: "Psalm 27:1",
    bookSlug: "psalms",
    chapterNumber: 27,
    fallbackText:
      "Yahweh is my light and my salvation. Whom shall I fear? Yahweh is the strength of my life. Of whom shall I be afraid?",
  },
  {
    reference: "Isaiah 41:10",
    bookSlug: "isaiah",
    chapterNumber: 41,
    fallbackText:
      "Don't you be afraid, for I am with you. Don't be dismayed, for I am your God. I will strengthen you. Yes, I will help you. Yes, I will uphold you with the right hand of my righteousness.",
  },
  {
    reference: "1 Corinthians 16:13-14",
    bookSlug: "1-corinthians",
    chapterNumber: 16,
    fallbackText:
      "Watch! Stand firm in the faith! Be courageous! Be strong! Let all that you do be done in love.",
  },
  {
    reference: "Romans 15:13",
    bookSlug: "romans",
    chapterNumber: 15,
    fallbackText:
      "Now may the God of hope fill you with all joy and peace in believing, that you may abound in hope, in the power of the Holy Spirit.",
  },
  {
    reference: "Psalm 19:14",
    bookSlug: "psalms",
    chapterNumber: 19,
    fallbackText:
      "Let the words of my mouth and the meditation of my heart be acceptable in your sight, Yahweh, my rock, and my redeemer.",
  },
  {
    reference: "Colossians 3:23",
    bookSlug: "colossians",
    chapterNumber: 3,
    fallbackText:
      "And whatever you do, work heartily, as for the Lord and not for men,",
  },
  {
    reference: "Jude 1:24-25",
    bookSlug: "jude",
    chapterNumber: 1,
    fallbackText:
      "Now to him who is able to keep them from stumbling, and to present you faultless before the presence of his glory in great joy, to God our Savior, who alone is wise, be glory and majesty, dominion and power, both now and forever. Amen.",
  },
];

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

interface BibleApiPayload {
  reference?: string;
  text?: string;
  translation_name?: string;
}

function fetchViaIpv4Https(url: string, timeoutMs = 6000): Promise<BibleApiPayload> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        family: 4,
        timeout: timeoutMs,
        headers: {
          Accept: "application/json",
          "User-Agent": "IBS-Studio/1.0",
        },
      },
      (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          res.resume();
          const redirected = new URL(res.headers.location, url).toString();
          fetchViaIpv4Https(redirected, timeoutMs).then(resolve, reject);
          return;
        }

        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode ?? "unknown"}`));
          return;
        }

        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          try {
            const raw = Buffer.concat(chunks).toString("utf8");
            resolve(JSON.parse(raw) as BibleApiPayload);
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("IPv4 HTTPS request timed out"));
    });
    req.on("error", reject);
  });
}

export async function GET() {
  const now = new Date();
  const dayIndex = getDayOfYear(now) % DAILY_VERSE_SCHEDULE.length;
  const pick = DAILY_VERSE_SCHEDULE[dayIndex];
  const encoded = encodeURIComponent(pick.reference);
  const apiUrl = `https://bible-api.com/${encoded}?translation=web`;

  let liveData: BibleApiPayload | null = null;

  try {
    const res = await fetch(apiUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(6000),
      headers: {
        Accept: "application/json",
        "User-Agent": "IBS-Studio/1.0",
      },
    });

    if (res.ok) {
      liveData = (await res.json()) as BibleApiPayload;
    }
  } catch {
    // If undici fetch hits IPv6/Happy-Eyeballs timeout, retry directly over IPv4 HTTPS
    try {
      liveData = await fetchViaIpv4Https(apiUrl, 6000);
    } catch (ipv4Err) {
      console.warn(
        `Daily verse live fetch unreachable (${
          ipv4Err instanceof Error ? ipv4Err.message : "network error"
        }); serving curated verse.`
      );
    }
  }

  const cleanText = (liveData?.text || "").replace(/\s+/g, " ").trim();
  if (cleanText) {
    return NextResponse.json({
      reference: liveData?.reference || pick.reference,
      text: cleanText,
      translation: liveData?.translation_name || "World English Bible",
      bookSlug: pick.bookSlug,
      chapterNumber: pick.chapterNumber,
    });
  }

  return NextResponse.json({
    reference: pick.reference,
    text: pick.fallbackText,
    translation: "World English Bible",
    bookSlug: pick.bookSlug,
    chapterNumber: pick.chapterNumber,
  });
}
