# IBS Studio — Inductive Bible Study Platform

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=flat&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=flat&logo=firebase)](https://firebase.google.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)

**IBS Studio** is a modern, high-aesthetic web application engineered to guide believers, students, and small-group leaders through the **Inductive Bible Study** method:
1. **Observation** (*What does the text say?*)
2. **Interpretation** (*What does the text mean?*)
3. **Application** (*How does this change my life?* — powered by the 9-lens **SPACEPETS** framework)

---

## ✨ Features

- **Immersive Visual Design**: Liquid-glass specular borders, dark ambient navy palette (`#0A192F` / `#050B14`), warm gold accents (`#C5A059`), and responsive layouts optimized down to 360px mobile viewports.
- **Two-Axis Scripture Classification Engine**:
  - **Literary Genre**: *Historical Narrative, Gospel, Epistle, Poetry, Wisdom, Prophecy, Apocalyptic*.
  - **Literary Mode / Tone**: *Didactic, Hortatory, Narrative, Doxological, Poetic*.
  - Genre-specific inductive reading guidance rules displayed alongside each book.
- **Interactive Scripture Reader**:
  - Verse-by-verse view with inline Strong's Greek & Hebrew numbers.
  - Interactive lexical drawer displaying lemma, transliteration, pronunciation, and deep theological nuances.
  - Historical, Cultural, and Geographical context drawer.
- **Dual Study Studio**:
  - **5-Stage Guided Wizard**: Step-by-step interactive workflow (*Read → Observe → Interpret → Apply → Review & AI feedback*).
  - **Full Analysis Mode**: Pre-written theological breakdown side-by-side with scripture.
- **The SPACEPETS Application Framework**:
  - **S**in to confess
  - **P**romise to claim
  - **A**ttitude to change
  - **C**ommand to obey
  - **E**xample to follow
  - **P**rayer to pray
  - **E**rror to avoid
  - **T**ruth to believe
  - **S**omething to praise God for
- **My Studies Notebook**:
  - Personal saved reflections, exegetical findings, and exportable print-ready study sheets.
- **Authentication**:
  - Real Firebase Authentication (Email/Password & Google Sign-In) with automated session management and instant Demo Scholar fallback.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.18+ or 20+
- npm or pnpm

### 1. Clone the repository
```bash
git clone https://github.com/your-username/ibs-studio.git
cd ibs-studio
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Copy the example environment configuration:
```bash
cp .env.local.example .env.local
```

Populate your Firebase configuration in `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project.firebasestorage.app"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
```
*(Note: If left blank or in development, the app runs with instant local demo mode).*

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠 Project Structure

```text
ibs-tool/
├── docs/                      # Theological method guides & product specs
├── public/                    # Assets, fonts & branding logos
├── src/
│   ├── app/
│   │   ├── page.tsx           # Public landing page (redirects if authenticated)
│   │   ├── dashboard/         # Study hub & scripture library
│   │   ├── books/[bookSlug]/  # Book overview, classification & chapter grid
│   │   ├── study/[book]/[ch]/ # Interactive study studio & reader
│   │   └── notebook/          # Saved personal studies & print view
│   ├── components/
│   │   ├── app/               # Protected layout (AppHeader, AuthGuard)
│   │   ├── auth/              # AuthModal (Sign In / Register / Demo)
│   │   └── landing/           # Landing page components & interactive demo
│   ├── context/               # Global AuthContext & state synchronization
│   └── lib/
│       ├── bible-data/        # Books catalog, Philippians 1 text & Strong's
│       ├── demo-data/         # SPACEPETS dictionary & genres
│       ├── firebase/          # Firebase client & admin SDK config
│       └── storage/           # User study persistence layer
```

---

## 📜 License
This project is private and licensed for community and church study use.
