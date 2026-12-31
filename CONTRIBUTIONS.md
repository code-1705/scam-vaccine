# Who did what

Team codeHack, CodeSolstice 2026. This note comes from our merged [pull requests](https://github.com/code-1705/scam-vaccine/pulls?q=is%3Apr+is%3Amerged), where each of us recorded what we did and the AI tools we used.

| Person | Role | Main work | AI tools used |
|---|---|---|---|
| **Vanssh Agarrwal** | Engine, data, integration and release | Shared types, scoring, choosing the next round, family sharing and its access rules, live voices, the talking helper, the home page and the later redesign, the daily messages, scam check and "Save a friend". Reviewed and merged pull requests, and deployed the app. | Claude Code |
| **Garima Agarwal** | Screens | First versions of the start and chat screens, the replay, the trust compass, the incoming call and the family dashboard ([#7](https://github.com/code-1705/scam-vaccine/pull/7), [#8](https://github.com/code-1705/scam-vaccine/pull/8), [#9](https://github.com/code-1705/scam-vaccine/pull/9)) | ChatGPT |
| **Arya Sankar Ram TS** | AI replies | The Gemini reply handler, the safety check on AI lines, request limits, their tests, and the first voice script ([#5](https://github.com/code-1705/scam-vaccine/pull/5)) | Antigravity (Gemini) |
| **Ankit Tiwari** | Stories and testing | Scam and genuine stories in Hindi and English, story tests, and testing on an Android phone with parents ([#3](https://github.com/code-1705/scam-vaccine/pull/3), [#10](https://github.com/code-1705/scam-vaccine/pull/10), [#32](https://github.com/code-1705/scam-vaccine/pull/32)) | Antigravity |

## AI used to build it

| Tool | Used for |
|---|---|
| Claude Code | Code, tests, wording and research for Vanssh's part, and drafts of the first README, this note, the slides, the video script and the demo video |
| ChatGPT | Code for Garima's screens |
| Antigravity | Code and tests for Arya's and Ankit's parts, and the expanded README |
| Kokoro | Backup recordings of the callers, and the narrator in the demo video |
| Cartesia | Recordings of the callers' first lines and of the helper, and the parent's voice in the demo video |

## AI inside the app

| Service | Does | Does not |
|---|---|---|
| Google Gemini | Works out what a reply means, writes the caller's next line, explains the round and answers questions | Decide the score or whether a contact was genuine |
| Cartesia | Speaks the caller's lines and turns speech into text | Choose any words |

Plain code decides every branch and score, and the app still works with both services switched off.
