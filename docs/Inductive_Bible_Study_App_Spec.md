# Inductive Bible Study Web App
### Product & Feature Specification — Draft v2
*Prepared for: Church Community Bible Study Platform (single-community launch, public rollout planned)*

---

## 1. Overview & Vision

This is a working draft spec for an Inductive Bible Study (IBS) web app. It aims to carry essentially the same full feature set as the reference site, IBSTH AI (ibsth.org) — pre-written chapter analysis, a guided self-study flow with AI review, original-language (Strong's) word study, historical/cultural/geographical context, scene illustrations, audio narration, reading plans, and devotion journaling — but organized and presented through this app's own lens rather than copying its layout.

**Launch model:** built and launched for one church community first, but designed from the start so it can open up to the general public later without a rebuild. Concretely, that means: content (analyses, tags, context, plans) is modeled as belonging to a "community" from day one, even though only one community exists at launch; invite-code gating, groups, and admin scoping are all built as if more communities could be added, not hard-coded to a single church. See Section 16 (Admin) and Section 19 (Phasing) for how this plays out.

The two things that make the presentation different run through every section below:

- **Genre & Tone Classification** (Section 2) — every book and chapter is tagged with a genre and a literary mode. This drives how content is framed (a psalm's Full Analysis reads differently from a law code's), and surfaces as a visible badge and reading tip everywhere the passage appears.
- **Community Layer** (Section 15) — groups, a shared reading plan, leader tools, and shared notes. At launch this is one church; the same structure is what a second community, or an open public tier, would plug into later.

**Two ways to study, one method underneath:**

- **Full Analysis** — a pre-written Observation / Interpretation / Application walkthrough for a chapter, ready to read (like a study note), enriched with context, word study, and an illustration.
- **Step-by-Step (Guided)** — the user works through the same Observation → Interpretation → Application process themselves, with prompts from the guide, then gets AI-reviewed feedback and can save their own notes.

Both paths use the same Inductive Bible Study method (Observation → Interpretation → Application, with the SPACEPETS application checklist) from the attached guide — this is the theological backbone of the whole app, not just one feature.

*Everything below is a first pass meant to be argued with — flag anything that doesn't match how your church actually studies, and we'll adjust.*

---

## 2. Book Classification System

Every book (and, where useful, individual chapters — e.g. a historical book with an embedded psalm) is tagged along two independent axes. These tags are metadata that other features (chapter view, prompts, icons) read from.

### 2.1 Genre (what kind of book is it)

| Genre | Examples | What it signals to the reader |
|---|---|---|
| Law / Torah | Genesis–Deuteronomy | Covenant, commandments, origin narratives — expect legal/instructional material woven into narrative. |
| Historical Narrative | Joshua–Esther, Acts | Real events, real people — look for cause/effect, God's action in history, not moral-of-the-story allegory. |
| Wisdom Literature | Job, Proverbs, Ecclesiastes | General life principles and observations — not absolute promises. |
| Poetry / Psalms | Psalms, Song of Songs | Emotional, imagery-rich, often prayer or worship — read for feeling and figure of speech, not flat statement. |
| Major Prophets | Isaiah, Jeremiah, Ezekiel, Daniel | Covenant lawsuit, judgment and hope oracles — needs historical context (which king, which crisis). |
| Minor Prophets | Hosea–Malachi | Same as above, shorter — easy to miss the historical anchor without help. |
| Gospel | Matthew–John | Narrative about Jesus — mind genre-within-genre (parable, discourse, miracle account). |
| Epistle / Letter | Romans–Jude | Occasional writing to a real audience with a real problem — read for argument flow, not isolated verses. |
| Apocalyptic | Daniel (parts), Revelation | Heavy symbolism, visions — resist over-literal reading, look for the Old Testament imagery being reused. |

### 2.2 Tone / Literary Mode (how it's meant to be read)

A second, independent tag — genre says what kind of book it is; tone/mode says how a given passage is functioning right now. A narrative book can contain a prescriptive command (e.g. God's instructions in Exodus); an epistle can contain a descriptive aside.

| Mode | Meaning | Reading implication |
|---|---|---|
| Descriptive | Reports what happened or what someone did/said | Not automatically a command to imitate — needs interpretation before application. |
| Prescriptive | Directly commands or instructs | Applies more directly, but still check: to whom, and is it still binding under the New Covenant? |
| Narrative | Tells a story with plot, characters, tension | Look at the whole arc, not a single verse in isolation. |
| Didactic | Teaches doctrine or explains truth directly | Straightforward propositional content — good for theology, needs context of the argument. |
| Poetic / Figurative | Uses imagery, metaphor, parallelism | Don't flatten the metaphor into literal fact — ask what feeling/truth the image conveys. |
| Legal | Sets out a rule, statute, or covenant stipulation | Ask which covenant, and how it points to a bigger principle for today. |
| Apocalyptic / Symbolic | Visionary, symbolic, often coded imagery | Compare with other apocalyptic/OT imagery before assigning literal meaning. |

*This taxonomy can be simplified later if it's more than your team wants to maintain — even genre alone, without the tone layer, already improves the reading experience a lot.*

---

## 3. The Inductive Study Method (Core Engine)

Taken directly from the uploaded guide — this is the method every chapter's content is built around, and the method the Step-by-Step flow walks the user through.

### 3.1 Observation — "What does it say?"

- When and where does this take place?
- Who are the main characters?
- What key words / themes are repeated?
- What stands out?
- What comes before and after this passage?
- What's difficult to understand?
- Are there specific instructions or warnings?

### 3.2 Interpretation — "What does it mean?"

- What does that word/phrase mean?
- What is confusing about this passage?
- What would help this make more sense?
- What would the original hearers/readers have understood?
- What's the surrounding context?

### 3.3 Application — "What does it mean to me?" (SPACEPETS)

| Letter | Question |
|---|---|
| S | Sin to confess? Restitution needed? |
| P | Promise to claim — is it universal, and have conditions been met? |
| A | Attitude to change? |
| C | Command to obey? |
| E | Example to follow (or avoid)? |
| P | Prayer to pray? |
| E | Error to avoid? |
| T | Truth to believe about God? |
| S | Something to praise God for? |

One interpretation, multiple applications — the app should make this explicit: a single Interpretation panel, but an Application section that lets the user (or the pre-written analysis) tick through several SPACEPETS angles rather than forcing one "the point of this passage is..." line.

---

## 4. Site Map (Information Architecture)

| Area | Pages / Screens |
|---|---|
| Public (logged out) | Landing page · About / Our Church · IBS Method (public explainer) · Tour / Preview · Sign up · Log in |
| Core App | Home Dashboard · Book Intro page · Bible Reading Mode (translations, illustrations, audio, word study) · Chapter/Passage view (Full Analysis / Step-by-Step with AI Review) · My Studies (saved notes) · Reading Plans (Discover/Enrolled) · Devotion Journal |
| Community | My Group · Group Feed / Shared Notes · Leader Tools |
| Account | Profile & Settings · Notifications · Progress / Streaks |
| Admin (church staff only) | Content Manager (book/chapter tags, pre-written analyses, media) · User & Group Management · Reading Plan Builder · Announcements · Community/Tenant settings (future public rollout) |

---

## 5. Landing Page

Goal: explain what this is in one screen, and get someone to sign up. At launch the audience is a known community, so it stays simple; the same page is built to later welcome public visitors without a redesign (see Section 19).

1. **Header** — church/ministry name + logo, nav: About · IBS Method · Sign In, primary button "Get Started".
2. **Hero** — one line on what the tool is ("Study Scripture the inductive way — Observe, Interpret, Apply") + a short sub-line + "Start Studying" button.
3. **Why Inductive Study** — 3 short cards explaining Observation / Interpretation / Application (from Section 3), so new users immediately understand the method, not just the app.
4. **What You Get** — feature highlights: pre-written chapter studies, guided step-by-step mode, reading plans, group notes with your church.
5. **How It Works** — 3 steps: Pick a passage → Choose Full Analysis or Step-by-Step → Study & save your notes.
6. **For Your Group / Church** — short note that this is built for [Church Name]'s community, with a "join with invite code" mention if groups are gated.
7. **Footer** — About, IBS Method (full page), Contact/Leader email, Terms/Privacy (lightweight, since this is internal-use at launch).

---

## 6. Onboarding & Auth

- Sign up: email/password (or Google) — plus optional community invite code so new members land directly in their small group. At launch, invite code is effectively required (single church); once public sign-up opens, this becomes optional, with a default "general" community for anyone without a code.
- Short onboarding (3 screens, skippable): (1) Welcome + what IBS means, (2) Pick a starting book or reading plan, (3) Notification preference (daily reminder, yes/no).
- Log in: standard, with "forgot password."

---

## 7. Home Dashboard

The first screen after login — oriented around "what should I study today," not a generic feed.

- **Continue where you left off** — last chapter/book studied, with a resume button.
- **Today's plan** (if enrolled in a reading plan) — today's passage, one tap to open it.
- **Quick pick** — search or browse by book/testament.
- **My streak / progress** — simple counter, not gamified beyond a streak + chapters completed.
- **Group activity** (if in a group) — a short list of group members' recent shared notes/reflections.

---

## 8. Book Intro Page

Shown once per book, before diving into chapters — gives the reader the big-picture frame the guide recommends ("what comes before and after," author's intent, historical context).

| Section | Content |
|---|---|
| Header | Book name, Testament, chapter count. |
| Classification badges | Genre tag(s) and dominant Tone/Mode tag(s) from Section 2, shown as small colored badges (e.g. "Historical Narrative" · "Descriptive"). |
| Author & Date | Traditional author, approximate date/era written. |
| Setting | Where/when the events or writing take place. |
| Purpose & Themes | 2–4 sentence purpose statement + a short list of recurring themes/keywords. |
| Structure / Outline | A simple outline of how the book breaks into sections (e.g. "chs 1–11 early church, chs 13–28 Paul's journeys" for Acts). |
| Reading tip for this genre | A short, genre-specific reminder pulled from Section 2's "reading implication" column, so users are primed on how to read this particular kind of book. |
| Chapter list | Grid/list of chapters to jump into, each showing progress (not started / in progress / complete). |

---

## 9. Chapter / Passage View — Choosing a Path

After picking a chapter, the user chooses how they want to study it:

| Path | Best for | What happens |
|---|---|---|
| Full Analysis | Quick understanding, devotional reading, limited time | Opens a pre-written Observation / Interpretation / Application writeup for that chapter, plus context notes. |
| Step-by-Step (Guided) | Personal Bible study time, small-group prep, deeper engagement | User works through Read → Observe → Interpret → Apply themselves, typing answers into the guide's own questions, with AI-reviewed feedback afterward. |

Both paths sit on top of the same scripture text panel, which stays visible/collapsible throughout so the user can re-read the passage at any point.

---

## 10. Step-by-Step Guided Study Flow

This is the heart of the "tool," as opposed to just a study-notes reader. Five stages, matching the attached method guide:

### Stage 1 — Read
- Full passage text displayed, clean and distraction-free.
- Optional: highlight/underline tool, and a small side note field for first impressions.

### Stage 2 — Observe
The Observation questions from Section 3.1 are shown one at a time (or as a short form), each with a text box for the user's own answer:
- When/where does this take place?
- Who are the main characters?
- What key words/themes repeat?
- What stands out? What's difficult?
- Optional closing box: "Write your own paraphrase of this passage."

### Stage 3 — Interpret
The Interpretation questions from Section 3.2, same format — text boxes per question, plus a "context helper" panel the user can open without leaving the flow, pulling in the same reference material described in Section 12:
- Historical, cultural & geographical background for the passage.
- Original-language (Strong's) word notes for key terms, tap-to-expand.
- Cross-references and surrounding-verse context.

### Stage 4 — Apply
The SPACEPETS grid from Section 3.3 rendered as a checklist: each of the 9 letters is a card the user can tap open, answer, or skip if not relevant to this passage. Not all nine need to be filled in every time — the guide's point (one interpretation, many possible applications) is reflected by making these optional/multi-select rather than mandatory.

### Stage 5 — Review
- A summary screen showing everything the user wrote across Observe/Interpret/Apply.
- **AI Review & Feedback** — the user's own answers are compared against the pre-written Full Analysis and the passage's context/word-study data, and the app returns a short written review: what they caught well, what they may have missed, and a gentle nudge toward anything significant they skipped. Framed as encouragement and a self-check, never a pass/fail grade.
- Save to My Studies, share to group, or mark chapter complete.

---

## 11. Full Analysis View

The pre-written counterpart to Section 10, laid out to read top-to-bottom:

1. Passage text (collapsible), with an optional AI-generated scene illustration for the chapter's key moment.
2. Observation — key facts, repeated words/themes, structure notes, written out in plain prose.
3. Interpretation — meaning of key words/phrases, with inline original-language (Strong's) word notes, plus historical, cultural & geographical background and what the original audience would have understood.
4. Application — a short set of SPACEPETS-style takeaways (not necessarily all nine, just the ones that genuinely fit the passage).
5. "Try it yourself" prompt — a button to switch into Step-by-Step mode for the same chapter, for anyone who wants to dig in personally after reading the summary.

---

## 12. Bible Reading Mode

A separate, lighter reading experience alongside the two study paths — for when someone just wants to read Scripture, listen, or look something up, without entering a structured study flow.

| Feature | How it works |
|---|---|
| Multiple translations | A translation picker (church sets the default; members can switch) — text reflows in the same reading view. |
| Scene illustrations | AI-generated artwork for key scenes, shown inline at the relevant verses, matching the tone of the passage (e.g. solemn for judgment oracles, warm for parables). |
| Audio narration | Play/pause a narrated audio track of the chapter, with adjustable playback speed; current verse highlights as it's read, for read-along. |
| Original-language word study | Tap any underlined word to see its Strong's number, transliteration, short definition, and how often that word appears elsewhere in Scripture. |
| Historical/cultural/geographical context | A collapsible side panel with background notes (people, places, customs) relevant to the open passage — the same data source used in Interpretation and Full Analysis. |
| Jump to study | A persistent button to move from reading straight into Full Analysis or Step-by-Step for the same chapter. |

---

## 13. My Studies & Devotion Journal

- **My Studies** — a list of every chapter the user has completed (Step-by-Step) or read (Full Analysis), with their saved notes, searchable by book/date.
- **Devotion Journal** — a free-form daily entry (separate from the structured study flow) for personal reflection, optionally linked to that day's reading-plan passage.
- Export/print a study or journal entry (useful for small-group prep or personal archiving).

---

## 14. Reading Plans

- **Discover tab** — browse curated plans: named classics like M'Cheyne and a One-Year Bible plan, plus shorter themed plans (e.g. "Gospels in 30 Days"), and a church-specific plan tied to the current sermon series.
- **Enrolled tab** — the plans the user is actively on, each with today's passage one tap away.
- Enroll/leave a plan; daily passage also surfaces on the Home Dashboard.
- Progress bar per plan; missed-day handling (catch-up, not guilt-inducing).
- Admin can create a plan tied to the current sermon series — likely the single most-used feature at launch, since it ties personal study to what's being preached.

---

## 15. Community Features

At launch, "community" means one church. The structure below is written generically on purpose, since it's the same shape a second church or an open public tier would use later (Section 19).

### 15.1 Groups
- Users join a group via invite code (e.g. a small group, Sunday school class, or the whole church as one group).
- Group feed — members can optionally share a note/reflection from their study (not forced; private-by-default with a "share to group" toggle per note).
- Group reading plan — a leader can set the group's shared plan so everyone's on the same passage each week.

### 15.2 Leader Tools
- See group members' completion progress on the shared plan (aggregate, not necessarily every private note).
- Post an announcement or discussion prompt tied to a specific chapter.
- Optionally review shared notes to prep discussion questions for the group meeting.

---

## 16. Admin / Content Management

Since content (Full Analyses, genre/tone tags, context notes, illustrations, audio, reading plans) needs to be written, generated, and maintained by church staff rather than produced live for every visitor, a lightweight admin panel matters as much as the reader-facing app.

- **Book & Chapter Tagger** — assign Genre and Tone/Mode tags (Section 2) per book, and per chapter where it differs from the book default.
- **Analysis Editor** — a rich-text/markdown editor for each chapter's Observation / Interpretation / Application content, previewed in the same layout the reader sees.
- **Context & Word Study Manager** — attach historical/cultural/geographical notes and Strong's word-study data per passage (imported from a licensed dataset, then reviewed rather than written from scratch).
- **Media Manager** — generate or upload the scene illustration and audio narration for a chapter, with a review/approve step before it goes live.
- **AI Review Prompt Config** — edit the instructions/tone the AI Review feature (Section 10, Stage 5) uses when giving feedback, and spot-check sample output before publishing changes.
- **Reading Plan Builder** — create a plan, assign passages to days, publish/unpublish.
- **Group & User Management** — create groups, generate invite codes, view membership.
- **Content status** — draft/published per chapter, so the whole Bible doesn't need to be finished before launch (start with a few books, expand over time).
- **Community/Tenant settings (built now, used later)** — even with one church at launch, content, groups, and plans are scoped to a `community_id` rather than assumed global. This is the difference between "add public rollout later" being a config change versus a re-architecture — see Section 19.

---

## 17. Notifications & Settings

- Daily reminder notification (push/email) at a user-set time, tied to their reading plan or streak.
- Settings: default translation, audio playback speed, text size, dark mode, notification on/off.
- Privacy: default note visibility (private vs shared-to-group), account deletion/export.

---

## 18. Suggested Tech Stack

Aligned with your existing stack for a fast build and easy maintenance:

| Layer | Suggestion |
|---|---|
| Frontend (web) | Next.js + TypeScript + Tailwind |
| Mobile (optional, later) | React Native / Expo, reusing the same API |
| Backend | Node.js API (or Next.js API routes for a leaner v1) |
| Database | PostgreSQL — relational fit for books/chapters/tags/users/groups/notes, with a `community_id` on the tenant-scoped tables from day one |
| Auth | Standard email/password + Google OAuth (Firebase Auth or a lightweight JWT setup) |
| Content storage | Bible text, analyses, context notes, and word-study data as structured rows in Postgres, keyed by book/chapter, so the Content Manager (Section 16) can edit them directly |
| Illustrations | An image-generation API called from the admin Media Manager, with output stored (not regenerated per view) and a human approve step before publishing |
| Audio narration | A text-to-speech API to pre-render one audio file per chapter, stored alongside the text (generated once in admin, not live per visitor) |
| AI review | A language-model API call from the Step-by-Step Stage 5 flow, using a church-editable prompt template plus the chapter's own analysis/context data as grounding |
| Hosting | Docker-based deploy, consistent with your current DevOps setup |

---

## 19. Suggested Phasing (Single Community → Public)

The full feature set above is the target; phasing controls what's built and content-populated first, not what's cut. Phases 1–4 deliver the church tool; Phase 5 is the public opening this was built to support.

| Phase | Scope |
|---|---|
| MVP | Auth · Book Intro pages with Genre/Tone tags · Full Analysis (text + context + word study; illustrations/audio can lag slightly) for a handful of starter books · basic Bible Reading Mode |
| Phase 2 | Step-by-Step guided flow with AI Review · My Studies · illustrations & audio narration fully wired in · one Reading Plan |
| Phase 3 | Groups, leader tools, shared notes |
| Phase 4 | Full Admin content manager (Media Manager, AI Review config), if not already needed earlier · notifications · journaling · additional reading plans |
| Phase 5 — Public rollout | Open sign-up without an invite code (defaulting new users into a general/public community) · content and reading plans marked public vs. church-only · moderation step for any public-facing shared notes or groups · usage/rate limits revisited now that traffic isn't one known community |

---

## 20. Open Questions for the Next Round

- Which Bible translation(s), and which one is the default?
- Who writes/reviews the Full Analysis, context, and word-study content — church staff directly, or a review step over AI-assisted drafts?
- Which providers for image generation, text-to-speech, and the AI review call — and is there a budget/rate-limit constraint to design around, especially once public traffic is added?
- When it opens to the public, should the church's own content (analyses, plans) become visible to everyone by default, or stay church-only with a separate public content set?
- Should the whole Bible be tagged/covered eventually, or is the plan to focus on a subset of books first (e.g. whatever the current sermon series covers)?
- At public scale, is any moderation needed on shared notes/group content, or does that stay a low-risk, church-only feature indefinitely?
