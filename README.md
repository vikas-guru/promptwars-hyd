# ⚡ PromptWars Hyderabad — Vibe-Coding Starter

Problem-agnostic scaffold wired to the whole **Google** stack. Clone → run → build the idea the second the secret prompt drops.

**Stack:** Vite + Vue 3 + Tailwind v4 · Gemini API · Firebase (Auth · Firestore · Storage · Hosting)

## 60-second start

```bash
npm install
cp .env.example .env      # paste your Gemini key (Firebase optional to boot)
npm run dev               # http://localhost:5173
```

The app runs **without any keys** — the Gemini chat just shows "not configured" until you add `VITE_GEMINI_API_KEY`. Get one free at https://aistudio.google.com/apikey.

## When the problem statement drops

1. Keep `src/lib/*` — Gemini + Firebase are already wired.
2. Gut `src/App.vue`'s hero and build the domain UI.
3. Use the helpers:
   - `ask(prompt)` — one-shot text
   - `askStream(prompt)` — streaming (see `AiChat.vue`)
   - `askJson(prompt, schema)` — structured JSON output (extract fields, fill forms)
4. Persist with Firestore, gate with `signInWithGoogle()` / `signInGuest()`.

## Deploy (live URL for the pitch)

```bash
npm i -g firebase-tools && firebase login
firebase init hosting        # pick your project, keep dist as public dir
npm run deploy               # build + deploy → https://<project>.web.app
```

## Files

| Path | What |
|------|------|
| `src/lib/gemini.js` | Gemini wrapper: `ask` / `askStream` / `askJson` |
| `src/lib/firebase.js` | Firebase init + auth helpers (safe no-op until configured) |
| `src/components/AiChat.vue` | Working streaming chat — reference implementation |
| `.env.example` | All the keys you need |

## Security note
The Gemini key is exposed client-side here — fine for a hackathon demo with a
restricted/short-lived key. For anything public, proxy calls through a Firebase
Cloud Function so the key stays server-side.

## Data layer & local DB server

Real leaderboard persistence lives in `src/lib/db.js` (Firestore collection
`leaderboard`). Two ways to run a real database locally — **no cloud account
needed** for the first:

```bash
npm run emulator     # Firestore + Auth emulators (UI at http://127.0.0.1:4000)
npm run dev          # in a second terminal — app auto-connects to the emulator
```

`src/lib/firebase.js` connects to the emulator automatically in dev whenever no
real Firebase keys are set (toggle with `VITE_USE_EMULATOR`). Add real keys to
`.env` and the same code talks to cloud Firestore — which is what `npm run
deploy` ships, so the deployed link works for judges.

**Data model** — `leaderboard/{id}` → `{ name: string, score: number, createdAt: Timestamp }`.
Writes are validated (`normalizeEntry`) and Firestore security rules
(`firestore.rules`) enforce append-only, length-bounded entries.

### Emulator prerequisites (one-time, macOS)
- **JDK 21+** required by the emulator: `brew install openjdk@21` (or ensure a
  21+ `java` is on `PATH`).
- If the `firebase` CLI errors with `EACCES … ~/.config/configstore`, fix perms
  once: `sudo chown -R $(whoami) ~/.config`.

## Quality gates

```bash
npm test         # Vitest unit tests (src/lib/db.test.js)
npm run coverage # coverage report
npm run lint     # ESLint (flat config, Vue 3)
npm run format   # Prettier
npm audit        # 0 vulnerabilities
```

## Gen AI services used
- **Product runtime:** Google **Gemini** (`gemini-2.5-flash`) via `src/lib/gemini.js`
  — real API calls for generation, streaming chat, and structured JSON.
- **Build tooling:** Google **Antigravity** (planning + agentic coding), Claude, Codex.
