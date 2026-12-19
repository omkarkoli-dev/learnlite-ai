# LearnLite AI — Inclusive Learning Platform

**NIRMAN LAB Project** | Offline-Ready, Accessible, AI-Enhanced Learning Workspace

> *"Learning should not be limited by a student's income, internet connection, device capability, language comfort, or preferred learning style."*

## Clean Folder Structure (Only 3 Subfolders)

```text
learnlite-ai/
├── index.html             # App entry point & responsive shell
├── server.js              # Local full-stack Node server (frontend + /api/gemini on port 3000)
├── manifest.webmanifest   # PWA manifest for installable offline support
├── sw.js                  # Service worker caching app shell & local lessons
├── package.json           # Convenience scripts (serve / vercel dev)
├── .env.example           # Server-side Gemini environment template
├── .gitignore             # Protects .env and build artifacts
├── css/
│   └── styles.css         # Cobalt-to-midnight architectural UI, transitions & accessibility modes
├── js/
│   ├── data.js            # Built-in demo lessons, quizzes, flashcards & sample tutor Q&A
│   ├── storage.js         # Local persistence (progress, bookmarks, scores, preferences, cache)
│   ├── ai.js              # Gemini 3.5–3.8 API client with timeout, caching & honest Demo Mode fallback
│   └── app.js             # Complete SPA UI (Overview, Explore, Lesson, Generator, Tutor, Quiz, Flashcards, Saved, Progress, Settings)
└── api/
    └── gemini.js          # Server-side Gemini 3.5–3.8 serverless route (keeps API key off the browser)
```

## Quick Start

### Option 1 — Instant Offline Demo (Zero Setup)
Double-click `index.html` in any modern browser, or run a lightweight local server:

```bash
python3 -m http.server 8080
# Then open http://localhost:8080
```

All built-in lessons (including **Class 9 Biology: Chloroplast Structure & Photosynthesis** with a labelled interactive SVG diagram, **Ohm's Law**, **Indus Valley Civilization**, **Solar Harvester Blueprint**, and **Viva Practice Rubrics**), quizzes, flashcards, reading comfort tools, text-to-speech, and Demo Mode AI responses work immediately without an API key or internet connection.

### Option 2 — Enable Live Google Gemini API (Local Dev)
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add your server-side key and select a supported Gemini model (`gemini-3.8-flash`, `gemini-3.7-flash`, `gemini-3.6-flash`, `gemini-3.5-flash`, or `gemini-3.5-flash-lite`):
   ```env
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-3.8-flash
   ```
3. Start the full-stack local server (frontend + `/api/gemini` on port 3000):
   ```bash
   npm start
   # Opens http://localhost:3000
   ```
4. Never commit `.env` or expose your API key in frontend code.

### Deploy to Vercel
1. Import this repository into Vercel and set the project root to the folder containing `package.json`, `index.html`, and `api/`.
2. Select **Other** as the Framework Preset. Leave the Build Command and Output Directory unset; Vercel serves the root static files and deploys `api/gemini.js` as a serverless function automatically.
3. Add `GEMINI_API_KEY` and, optionally, `GEMINI_MODEL` under **Project Settings → Environment Variables**. Apply them to the environments you use, then redeploy.

The app also works without these variables in Demo Mode. The Gemini key is read only by the serverless function and must never be added to frontend code.

## 2–3 Minute NIRMAN LAB Demo Flow
1. **Overview Dashboard**: Show the cobalt-to-midnight study workspace, weekly study schedule, animated progress ring, and Study Signal instrument.
2. **Explore Demo Lesson**: Click **"Explore Demo Lesson"** to open **Class 9 Biology — Chloroplast Structure & Photosynthesis**.
3. **Accessibility & Reading Comfort**: Toggle font size, Light/Warm/Dark reader surface, Dyslexia-friendly spacing, or click **Listen (TTS)** to demonstrate browser-native speech synthesis.
4. **Practice Tools**: Launch the built-in **Quiz Studio** (instant feedback + explanations) and **Flashcards** (3D flip + mastery tracking).
5. **AI Generator & Tutor Resilience**: Generate structured notes or ask the AI Tutor a question — live Gemini runs when configured, and honest **Demo Mode** preloaded content keeps the demo running seamlessly if offline or without an API key.
