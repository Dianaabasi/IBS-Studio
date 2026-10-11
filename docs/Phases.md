# IBS Studio — Development Roadmap & Phasing Plan

This document breaks down the development of the **IBS Studio** (Inductive Bible Study Platform) into structured, sequential phases. The architecture is engineered around the Inductive Bible Study method (**Observation → Interpretation → Application** with the **SPACEPETS** framework) and is built from Day 1 with multi-tenant `community_id` scoping to support single-church launch and seamless public expansion.

---

## Architecture Overview & Design Principles

- **Brand & Theme:** IBS Studio Navy (`#0A192F` / `#0F2042`) and Warm Gold (`#C5A059` / `#D4AF37`) with refined typography (scripture-grade serifs for Bible text, modern sans for UI).
- **Theological Engine:** Strict adherence to inductive study principles:
  - **Observation:** "What does it say?" (Facts, characters, repeated words, structure, paraphrase)
  - **Interpretation:** "What does it mean?" (Original author intent, historical/cultural/geographical context, Strong's original-language word study)
  - **Application:** "What does it mean to me?" (SPACEPETS: Sin, Promise, Attitude, Command, Example, Prayer, Error, Truth, Something to praise)
- **Classification Engine:** Two-axis classification metadata (Genre + Literary Mode/Tone) driving reading guidance badges and contextual prompts.
- **Tenant Scoping:** Every user, small group, analysis, reading plan, and note is anchored with `community_id` from inception.

---

## Phase Breakdown Matrix

| Phase | Title | Primary Focus | Key Deliverables |
|---|---|---|---|
| **Phase 1** | **MVP: Foundation, Reading & Full Analysis** | Core scripture reader & pre-written study experience | Multi-tenant DB schema, Auth & invite gating, Book intro + classification badges, Bible reader with Strong's & context drawer, Full Analysis view (O-I-A with SPACEPETS), Seeded starter books |
| **Phase 2** | **Step-by-Step Guided Study & AI Engine** | Interactive study flow & AI-assisted feedback | 5-stage interactive study wizard (Read → Observe → Interpret → Apply → Review), AI evaluation & encouragement engine, My Studies notebook, Reading Plans engine |
| **Phase 3** | **Community, Small Groups & Leader Tools** | Church engagement & collaborative study | Small group creation & invite codes, Group feed & shared notes, Group reading plans, Leader dashboard with member progress & discussion prompts |
| **Phase 4** | **Admin CMS, Media Studio & Devotion Journal** | Staff content tooling & personal journaling | Admin Content Manager (Analysis editor, Chapter tagger, Context/Lexicon manager), Media Manager (scene art & TTS audio approvals), AI prompt configuration, Freeform Devotion Journal |
| **Phase 5** | **Public Rollout & Multi-Tenancy** | Scale to public & multiple church communities | Public open registration tier (default general community), Church vs. Public content visibility toggles, Moderation & reporting pipeline, API rate limiting & edge caching |

---

## Detailed Phase Specifications

### Phase 1: MVP — Foundation, Reader & Full Analysis (Current Focus)

**Goal:** Provide an end-to-end, high-aesthetic Bible study experience for church members to read scripture with original-language tools and study pre-written Inductive Analyses.

#### 1. Tech Foundation & Database Setup
- Next.js 15 (App Router) + TypeScript + Tailwind CSS with custom brand design tokens.
- **Firebase** (Firestore NoSQL Database + Firebase Authentication + Firebase Admin SDK).
- Framer Motion for high-fidelity animations, micro-interactions, and scroll reveals.
- Multi-tenant Firestore data model containing `communityId` on all tenant-scoped collections:
  - `communities/{communityId}` (name, slug, inviteCode, branding, settings)
  - `users/{userId}` (communityId, email, displayName, role: ADMIN | LEADER | MEMBER)
  - `genres/{genreId}` & `literaryModes/{modeId}` (definitions, reading tips)
  - `books/{bookSlug}` (name, testament, bookOrder, genreId, author, dateWritten, purpose, outline)
  - `books/{bookSlug}/chapters/{chapterNum}` (toneModeId, summary)
  - `verses` (chapterRef, verseNumber, text, translation, strongsMapping)
  - `contextNotes` (chapterRef, verseRange, category: HISTORICAL | CULTURAL | GEOGRAPHICAL, content)
  - `strongsLexicon` (strongsNumber, lemma, transliteration, definition, usageCount)
  - `fullAnalyses/{chapterId}` (communityId, observationMarkdown, interpretationMarkdown, applicationSpacepets)

#### 2. Authentication & Church Invite Gating
- Sign up with email/password and church invite code.
- Auto-assignment to default church community via valid invite code.
- Session management and role-based route protection.

#### 3. Brand Layout & Global Navigation
- Responsive shell incorporating the IBS Studio navy and gold visual identity.
- Clean header with church community branding, testament switchers, and quick navigation.
- Accessible, scripture-optimized reading typography (high legibility, adjustable font size, light/dark mode support).

#### 4. Book Intro & Classification System
- Dedicated book overview page showcasing:
  - Genre badge (e.g. *Historical Narrative*, *Epistle*, *Wisdom*)
  - Literary Mode badge (e.g. *Descriptive*, *Prescriptive*, *Poetic*)
  - Author, Date, Historical Setting, Purpose & Outline.
  - "Reading Tip for this Genre" based on inductive rules.
  - Chapter grid with reading status indicators.

#### 5. Bible Reading Mode & Original Language Tools
- Multi-translation selector (e.g., ESV, KJV/WEB, NASB).
- Verse-by-verse view with inline Strong's number links.
- Tap/hover popover for Hebrew/Greek lemma, transliteration, definition, and biblical frequency.
- Collapsible Context Drawer: historical, geographical, and cultural notes mapped to verses.

#### 6. Full Analysis Study View
- Pre-written Observation section (key facts, repeated words, character actions).
- Pre-written Interpretation section (original audience understanding, theological implications, lexical deep dives).
- Pre-written Application section structured around the **SPACEPETS** framework.
- "Try it yourself" CTA prompting users toward interactive study.

#### 7. Seed Data & Launch Content
- Full seed dataset for 2 diverse starter books:
  - One New Testament Epistle (e.g. **Philippians**)
  - One Old Testament Narrative / Wisdom or Gospel (e.g. **Mark** or **Ruth**)
- Complete genre and literary mode dictionary (all 66 books classified).

---

### Phase 2: Step-by-Step Guided Study & AI Engine

**Goal:** Empower users to perform self-directed Inductive Bible Study with real-time AI evaluation and progress tracking.

#### 1. 5-Stage Guided Study Wizard
- **Stage 1 (Read):** Distraction-free scripture viewer with verse highlight tools and personal scratchpad.
- **Stage 2 (Observe):** Guided question-by-question form ("Who, what, where, repeated words, difficulties") + personal paraphrase text editor.
- **Stage 3 (Interpret):** Questions on authorial intent and meaning, with integrated inline Strong's lookup drawer and context notes.
- **Stage 4 (Apply):** Interactive 9-card SPACEPETS matrix where users select applicable categories and write actionable personal takeaways.
- **Stage 5 (Review & AI Feedback):** Comprehensive study summary screen.

#### 2. Grounded AI Study Review System
- AI feedback engine comparing member observations and interpretations against the pre-written Full Analysis and chapter context data.
- Pastoral, encouraging tone ("What you caught well", "Deeper nuance to consider", "Things you might have missed").
- Strictly avoids pass/fail grading; provides constructive theological guardrails.

#### 3. My Studies & Progress Tracking
- User notebook listing completed and in-progress chapter studies.
- Filter by book, testament, and study date.
- Export to PDF / Markdown for small-group preparation.
- Study streak counter and chapter completion metrics.

#### 4. Media Integration (Initial)
- Chapter scene illustrations display.
- Audio narration player with speed control and verse-by-verse read-along highlight synchronization.

#### 5. Reading Plans (Discover & Enrolled)
- Curated reading plans (e.g. "Gospels in 30 Days", M'Cheyne, Sermon Series plan).
- Daily dashboard widget with direct links to today's assigned passage.

---

### Phase 3: Community, Small Groups & Leader Tools

**Goal:** Connect church members through small-group study cohorts, shared reflections, and pastoral leader workflows.

#### 1. Small Groups & Invite Codes
- Group creation and management for small group leaders.
- Sub-group invite codes (e.g. "Young Adults West", "Men's Breakfast").
- Group roster and member directory.

#### 2. Group Feed & Shared Notes
- Opt-in sharing: studies remain private by default with a "Share with my group" toggle.
- Group activity feed displaying shared reflections, questions, and SPACEPETS takeaways.
- Commenting and encouraging reactions on shared member notes.

#### 3. Group Reading Plans & Sync
- Group leaders set shared reading schedules for the cohort.
- Cohort alignment: group members receive prompts for the weekly discussion chapter.

#### 4. Leader Dashboard
- Member engagement overview (completion rates, reading activity).
- Discussion builder: tools for leaders to synthesize common questions and themes from member notes before weekly meetings.
- Chapter announcement and pinned prayer prompt tools.

---

### Phase 4: Admin CMS, Media Studio & Devotion Journal

**Goal:** Provide church pastoral and media staff with intuitive content authoring tools, media generation workflows, and personal journaling tools.

#### 1. Admin Content Manager
- Rich text / Markdown editor for chapter Full Analyses (Observation, Interpretation, Application).
- Book & Chapter Tagger: UI for configuring Genre and Literary Mode overrides.
- Context Note & Strong's Lexicon Manager: manage verse-associated background notes.
- Draft vs. Published lifecycle management per book and chapter.

#### 2. Media Studio & Approval Pipeline
- Image generation interface for passage scene artwork with review/approval controls.
- Text-to-speech narration generator producing chapter audio files.
- Asset storage and CDN management.

#### 3. AI Review Prompt Configuration
- Customization of AI review system prompts, tone parameters, and theological guardrails.
- Admin testing playground to simulate AI review responses on draft analyses.

#### 4. Devotion Journal
- Freeform daily devotional journaling separate from the structured inductive flow.
- Link journal entries to daily reading plan passages or custom prayer requests.

---

### Phase 5: Multi-Community Expansion & Public Rollout

**Goal:** Open the IBS Studio to sister churches and the general public without architectural rewrites.

#### 1. Public Self-Registration
- Registration without an invite code defaults users into a global "General Community".
- Multi-church tenant switcher for users who belong to multiple ministries.

#### 2. Granular Content Visibility
- Content tagging: "Church Private" vs. "Public Community Commons".
- Allow sister churches to subscribe to shared curated analyses and reading plans.

#### 3. Moderation & Compliance
- Automated and human moderation queue for public notes, shared feeds, and comments.
- Flagging and reporting mechanisms for inappropriate community content.
- GDPR / privacy compliance exports and account deletion flows.

#### 4. Infrastructure Scaling
- Edge caching for Bible text and public study analyses.
- Strict API rate limiting and token budget monitoring for AI Review and media generation endpoints.
