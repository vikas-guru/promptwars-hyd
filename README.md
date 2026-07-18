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
