# Scam Vaccine

**Practise telling real calls from scams, in Hindi or English, before a real one comes.**

[![CodeSolstice 2026](https://img.shields.io/badge/CodeSolstice_2026-Trust_Issues-0f766e?style=flat-square)](#)
[![Live Demo](https://img.shields.io/badge/Live_Demo-scam--vaccine.vercel.app-2563eb?style=flat-square)](https://scam-vaccine.vercel.app)
[![Bilingual](https://img.shields.io/badge/Language-Hindi_%7C_English-f59e0b?style=flat-square)](#what-it-does)
[![Zero Keys Required](https://img.shields.io/badge/Runs-Without_API_Keys-16a34a?style=flat-square)](#run-it-locally)
[![Automated Tests](https://img.shields.io/badge/Tests-311_Passing-15803d?style=flat-square)](#testing--validation)

**[Try the live app](https://scam-vaccine.vercel.app)** · **[Watch the demo video](https://drive.google.com/file/d/1pyoz8FYzSdfVD1Xnv2tA_jMmZ_6rvaOB/view)** · **[Who did what & AI disclosure](CONTRIBUTIONS.md)** · **[Presentation](docs/Scam-Vaccine-Presentation.pdf)** ([PowerPoint](docs/Scam-Vaccine-Presentation.pptx)) · **[Testing notes](docs/testing.md)**

Built by **Team codeHack** for **CodeSolstice 2026** — Theme: **Trust Issues**.

---

## Screenshots

| Home | Practice Call | Replay |
|---|---|---|
| ![Home page](docs/screenshots/home.png) | ![A practice call](docs/screenshots/call.png) | ![The replay marks where to stop](docs/screenshots/replay.png) |

| Daily Check (`/today`) | Check a Message (`/check`) | Save a Friend (`/friend`) |
|---|---|---|
| ![Daily 3-message practice](docs/screenshots/today.png) | ![Scam check helper](docs/screenshots/check.png) | ![Practice talking a friend out of a scam](docs/screenshots/friend.png) |

---

## The Problem

Phone and messaging scams in India—digital arrest threats, fake KYC freezes, urgent family transfer pleas, and card alerts—exploit fear, authority, and urgency. Advice like *"don't trust anyone"* sounds safe, but parents and older adults still have to answer genuine bank alerts and real family calls.

**Scam Vaccine** builds judgement, not paranoia. You get realistic practice calls and chats—**some scams and some genuine**—and the app never tells you which until you've decided. Treating every contact as a scam fails just as surely as trusting every caller.

---

## What It Does

- **Bilingual calls & chats (Hindi / English):** Answer realistic phone calls and chat messages by speaking, typing, or tapping simple options. Every screen is designed phone-first with few words and large, clear controls.
- **Live caller voices & backup audio:** Callers speak using Cartesia live voices (and listen via speech-to-text), with pre-recorded MP3 fallbacks bundled in `public/audio/`.
- **A replay that asks *why*:** After each round, the replay highlights the first clear warning step you moved past and asks a reflection question before a talking helper explains what happened.
- **The Trust Compass:** Tracks whether you lean toward **trusting too easily**, **trusting no one**, or **calibrated judgement**.
- **Adaptive next rounds:** Plain code picks the next scenario to target the tactic you miss most while regularly mixing in genuine contacts.
- **Consent-based family reports:** A child sends a private practice link. Only if the parent opts in does the child see summary results—**never** voice recordings or chat transcripts. The parent can stop sharing and delete shared results at any time.
- **Real-life companion tools:**
  - **Check a call or message** (`/check`) — paste or describe a suspicious contact for guidance.
  - **Daily check** (`/today`) — quick practice with three short messages a day.
  - **Save a friend** (`/friend`) — practise talking a worried friend or relative out of a scam.
  - **Emergency help** (`/help`) — clear steps if someone has already been cheated.

---

## Scenario Library

**11 bilingual scenarios** (**8 scams** and **3 genuine contacts** across **6 calls** and **5 chats**). Individual outcomes are intentionally not listed here so you can try them without spoilers.

| Family | Channels | Stories |
|---|---|---|
| **Digital Arrest** | Video call | 2 |
| **Bank KYC** | Chat | 3 |
| **Card Alerts** | Phone call | 2 |
| **Urgent Transfers & Relatives** | Phone call & Chat | 4 |

Across the library, the scams use authority, fear, urgency, secrecy, guilt, money requests, requests for private details, and link or app pressure.

All banks, callers, numbers, and links are strictly fictional (e.g., *Neelgagan Gramin Bank*).

---

## How It Works

> **Core rule: AI only chooses words. Plain code decides every branch and score.**

```mermaid
flowchart LR
  A[You speak, type, or tap] --> B[Secret check]
  B --> C[Gemini: classify reply & phrase next line]
  C --> D[Safety check on AI line]
  D --> E[Deterministic engine chooses next step]
  E --> F[Cartesia speaks line / MP3 fallback]
  E --> G[Deterministic engine scores round]
```

### Three-layer safety & reliability

1. **Client & server secret check (`src/lib/secrets.ts`):** Typed replies are scanned on the phone *before* leaving the device for anything resembling an OTP, PIN, or card number and blocked immediately. Spoken replies are transcribed first and then checked on the server.
2. **AI output safety check (`src/lib/ai/safety.ts`):** Any line generated by Gemini is rejected if it contains links, domain names, emails, UPI IDs, runs of 4+ digits (ASCII or Devanagari), real company names, or the wrong script.
3. **Zero-key deterministic fallback:** Without `GEMINI_API_KEY`, rule-based intent matching (`src/lib/ai/guess.ts`) and written scripts keep every round playable. Without `CARTESIA_API_KEY`, pre-recorded audio in `public/audio/` keeps calls working.

---

## App Routes & API

| Route | Purpose |
|---|---|
| `/` | Home page & practice launcher (with Hindi/English toggle) |
| `/today` | Daily 3-message quick check |
| `/check` | Helper to assess a suspicious call or message |
| `/friend` | "Save a friend" conversation practice |
| `/family` | Consent-based family report dashboard |
| `/help` | Real-life steps & emergency reporting numbers |
| `/privacy` | Plain-language privacy policy |

**Backend API routes:** `/api/turn`, `/api/voice`, `/api/listen`, `/api/review`, `/api/ask`, `/api/friend`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework & UI** | Next.js 16, React 19, TypeScript 5, Tailwind CSS 4 |
| **AI & Language** | Google Gemini (`@google/genai` — `gemini-3.1-flash-lite` with `gemini-3.5-flash-lite` fallback) |
| **Voice (TTS & STT)** | Cartesia (live caller speech & `ink-whisper` speech-to-text) + bundled MP3 fallbacks |
| **Validation** | Zod 4 |
| **Family Sharing** | Supabase (anonymous auth + Row-Level Security SQL policies) |
| **Testing & CI** | Vitest 5, PGlite (local Postgres policy tests), ESLint, GitHub Actions |
| **Hosting** | Vercel |

---

## Project Structure

| Part | Location |
|---|---|
| Shared contract & types | `src/lib/types.ts` |
| Practice scenarios (HI/EN) | `src/scenarios/` |
| Branching, scoring & adaptive picker | `src/lib/engine/` |
| Secret detection | `src/lib/secrets.ts` |
| AI reply, review, helper & safety checks | `src/lib/ai/` |
| Live voices & STT helpers | `src/lib/ai/voice.ts`, `src/lib/ai/hear.ts`, `src/components/speaker.ts` |
| Pre-recorded audio & scripts | `public/audio/`, `scripts/` |
| Family sharing & SQL access rules | `src/lib/family/`, `supabase/schema.sql`, `supabase/invites.sql` |
| Screens & reusable UI | `src/components/`, `src/app/` |
| Automated tests | `tests/` |
| Testing notes & screenshots | `docs/` |

---

## Run It Locally

Requires **Node.js 22.12 or newer**.

```bash
git clone https://github.com/code-1705/scam-vaccine.git
cd scam-vaccine
npm install
npm run dev
```

Open **http://localhost:3000**. **It works out of the box with no API keys.**

### Optional environment variables (`.env.local`)

| Variable | Enables |
|---|---|
| `GEMINI_API_KEY` | Live AI reply understanding, dynamic caller lines, round explanations, and Q&A |
| `GEMINI_MODEL` | Override default Gemini model (`gemini-3.1-flash-lite`) |
| `CARTESIA_API_KEY` | Live caller voices and speech-to-text transcription |
| `NEXT_PUBLIC_SUPABASE_URL` | Family sharing backend URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Family sharing publishable key (enable anonymous sign-ins, then run `supabase/schema.sql` and `supabase/invites.sql`) |

Never commit `.env.local` or any API keys.

---

## Testing & Validation

```bash
npm run check   # Runs ESLint, TypeScript typecheck, and Vitest in parallel
npm run build   # Production Next.js build
```

- **Automated CI:** `.github/workflows/ci.yml` runs `lint`, `typecheck`, `test` (**311 tests** across engine, AI safety, secrets, voice, family RLS rules, scenarios, and UI), and `build` on every pull request and push to `main`.
- **Real-device testing (29–30 Dec 2026):** Tested on Android (Chrome over 4G/5G) covering Hindi/English switching, read-aloud practice, "Save a friend", debrief audio, family link generation, and reports. See [docs/testing.md](docs/testing.md) for full notes and screenshots.
- **Parent sessions:** Tested with 5+ parents using tap replies (no names collected). Parents initially assumed every call was a scam, then learned to tell genuine contacts apart from scams.

---

## Privacy & Limitations

- **No stored conversations or audio:** Voices and transcripts are not stored by us. Cartesia and Google process live requests under their own policies.
- **Local by default:** Practice results stay on the device unless a parent explicitly agrees to share summary results with family.
- **Fictional scenarios only:** No real banks, phone numbers, links, or account numbers appear in any story.
- **Practice, not a guarantee:** Scam Vaccine provides practice and general guidance—it cannot guarantee whether a real-world call or message is safe.

---

## Team codeHack

| Member | Role | Focus |
|---|---|---|
| **Vanssh Agarrwal** | Engine, data, integration & release | Shared contract, scoring, adaptive engine, family sharing & RLS, live voices, talking helper, redesign, companion tools, deployment |
| **Garima Agarwal** | Screens | Initial start, chat, replay, trust compass, incoming call, and family dashboard screens |
| **Arya Sankar Ram TS** | AI replies | Gemini reply handler, AI line safety checks, rate limiting, tests, and first voice script |
| **Ankit Tiwari** | Stories & testing | Hindi/English scam and genuine scenarios, scenario tests, and Android/parent testing |

Full PR-level breakdown and AI tool disclosure: **[CONTRIBUTIONS.md](CONTRIBUTIONS.md)**.

---

**If you have been scammed, call `1930` or report it at [cybercrime.gov.in](https://cybercrime.gov.in).**
