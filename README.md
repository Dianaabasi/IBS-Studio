# IBS Studio — Inductive Bible Study Platform

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=flat&logo=firebase)](https://firebase.google.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)

**IBS Studio** is a live, full-Bible web application designed to guide believers, students, and small-group leaders through the **Inductive Bible Study (IBS)** method across all 66 books of Scripture:
1. **Observation** (*What does the text say?*)
2. **Interpretation** (*What does the text mean?*)
3. **Application** (*How does this transform my life?* — powered by the 9-lens **SPACEPETS** framework)

---

## ✨ Key Features

- **Warm Parchment & Navy Design System**: Light parchment surfaces (`#FAF7F2`), deep navy (`#0F2042`), warm gold accents (`#C5A059` / `#855E1B`), Iconoir monoline icons, pill tabs/buttons, and mobile-first responsiveness (`320px` to desktop).
- **Live Bible Reader & Study Workspace (`/bible`)**:
  - **6 English Translations**: `KJV`, `BSB` (Berean Standard Bible), `WEB`, `ASV`, `BBE`, and `DARBY` via `bible-api.com`.
  - **Continuous Audio Narration**: 4 distinct voices (`Grace`, `Claire`, `Daniel`, `Arthur` with `ffmpeg` baritone formant shaping), variable speed (`0.75×`–`1.5×`), and zero-pause verse prefetching.
  - **Book Introductions & Bookmarking**: Structured 66-book introductions (Theological Core, Author & Date, Setting, Reading Rule, Outline) and Firestore-persisted chapter bookmarks.
  - **Collapsible Study Tools Panel**:
    - **Intro, IBS & Context**: Gemini-generated, structured chapter study guides cached per user in Firestore (`users/{uid}/chapterGuides`).
    - **Live Commentaries**: Open-web commentaries via `bible.helloao.org` (*Exposition* — Matthew Henry, *Notes* — Jamieson-Fausset-Brown, *Classic / Gill* — John Gill / Adam Clarke, *Tyndale Notes* — Tyndale Open Study Notes).
    - **Context Q&A & Quick IBS Notes**: Interactive formatted AI context chat and quick Observation + SPACEPETS saving to My Studies.
- **Live 5-Stage Study Studio (`/study/[bookSlug]/[chapterNum]`)**:
  - **Live Scripture & Strong's Lexicon**: Works for any book and chapter; tap any word in the text to look up its original Hebrew, Aramaic, or Koine Greek Strong's entry and add it to your notes.
  - **Stage 1 — Read**: First impressions & prayerful scratchpad.
  - **Stage 2 — Observe**: Literary genre & form, interactive **Section Outline & Paragraph Breaks** (reflected live on the Scripture text while on Observe), color-coded logical/contrast/temporal connector highlights, full **5 W's** (*Who, What, When, Where, Why*) + Key Verbs & Commands, auto-detected repeated words, and a **"I don't understand..." Questions** list.
  - **Stage 3 — Interpret**: Carry-over questions from Observe, **Immediate Context Check** (*Preceding & Following Context*), **Cross-References** (*Scripture Interprets Scripture*), Authorial Intent, Strong's notes, **One-Sentence Main Idea**, and **Christ-Centred & Redemptive Link**.
  - **Stage 4 — Apply (SPACEPETS)**: Independent 9-lens personal transformation checklist (**S**in, **P**romise, **A**ttitude, **C**ommand, **E**xample, **P**rayer, **E**rror, **T**ruth, **S**omething to praise).
  - **Stage 5 — Review**: Completeness tracker, full Exegetical Synthesis Dossier, Personal Takeaway & Prayer, and formatted Gemini pastoral/exegetical review.
  - **Full Analysis Mode**: Live AI-generated side-by-side Observation, Interpretation, and SPACEPETS breakdown for any chapter.
- **My Studies Notebook (`/notebook`)**:
  - Real-time Firestore sync (`users/{uid}/studies`), search across all fields, **Testament / Book / Status** filters, **Canonical / Recent / Completed** sorting, and one-click **Complete / Reopen** toggling.
  - Full-notes modal viewer, direct **New Study** book & chapter picker, `.md` Markdown export, and dedicated `@media print` dossier printing.
- **Dashboard, Profile & Support (`/dashboard`, `/profile`, `/donate`)**:
  - Computed study streaks, 7-day activity chart, Daily Verse, Google profile photo with initials fallback, Reading & Audio studio, and EVM Crypto support (`/donate`).

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 20+ (tested on Node 22) and `npm`
- **ffmpeg** (optional, recommended on Linux/macOS for baritone male voice shaping on fallback TTS)
- A **Firebase** project (Authentication + Firestore) and a **Google Gemini API** key

### 1. Clone & Install
```bash
git clone https://github.com/your-username/ibs-studio.git
cd ibs-studio
npm install
```

### 2. Environment Variables
Create `.env.local` in the project root:
```env
# Firebase Client SDK
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"

# Google Gemini AI (required for Study Studio, Chapter Guides, Strong's & Q&A)
GEMINI_API_KEY="your-gemini-api-key"
# Optional model override (defaults to gemini-3.5-flash-lite)
GEMINI_MODEL="gemini-3.5-flash-lite"
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts
- `npm run dev` — Start Next.js development server
- `npm run build` — Create production build
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint across the repository
- `npx tsc --noEmit` — Run TypeScript typechecking

---

## 🛠 Project Structure

```text
IBS-Tool/
├── docs/                                # Product phases & inductive study guides
├── public/                              # Static images & branding assets
├── firestore.rules                      # Firestore security rules (users/{uid}/studies, chapterGuides)
└── src/
    ├── instrumentation.ts               # IPv4-first DNS & socket timeout setup
    ├── app/
    │   ├── page.tsx                     # Public landing page
    │   ├── dashboard/                   # Study hub, Daily Verse & 7-day activity
    │   ├── bible/                       # Live Bible reader, audio & Study Tools panel
    │   ├── books/[bookSlug]/            # Book overview, outline & live chapter status
    │   ├── study/[bookSlug]/[chapterNum]/ # 5-Stage Study Studio & Full Analysis
    │   ├── notebook/                    # My Studies archive, filters, viewer & print dossier
    │   ├── profile/                     # Profile, Reading & Audio studio, Account data
    │   ├── donate/                      # Stewardship & EVM crypto support
    │   └── api/
    │       ├── ai/                      # Context Q&A, explain & Stage 5 study review
    │       ├── ai/chapter-study/        # Structured Gemini Intro, IBS, Context & Studio
    │       ├── ai/word-study/           # Live Strong's Hebrew/Greek lexicon lookup
    │       ├── bible-audio/             # IPv4 keep-alive TTS + ffmpeg male shaping
    │       ├── bible-chapter/           # 6 English translations via bible-api.com
    │       ├── bible-commentary/        # Open-web commentaries via bible.helloao.org
    │       └── daily-verse/             # Daily verse endpoint with fallback
    ├── components/
    │   ├── app/                         # AppLayout, AppSidebar (Google PFP), AuthGuard
    │   ├── auth/                        # AuthModal (Email/Password & Google Sign-In)
    │   ├── bible/                       # BibleIndexView, BibleBookView, BibleToolsPanel, FormattedAiText
    │   ├── landing/                     # Navbar, Hero, Pillars, SPACEPETS Explorer, Genre Showcase, Footer
    │   └── ui/                          # Button, IconButton, PillTabs, Iconoir icon exports
    ├── context/                         # AuthContext & LanguageContext
    ├── hooks/                           # useBibleAudio, useChapterBookmarks, useStudies
    └── lib/
        ├── bible-data/                  # 66-book catalog, book intros, translations, voices, SPACEPETS
        ├── firebase/                    # Firebase client SDK & schema types
        ├── stats/                       # Streak & weekly activity computation
        └── storage/                     # Firestore repositories (studies-repo, chapter-guides-repo)
```

---

## 📜 License
This project is private and licensed for community and church study use.
