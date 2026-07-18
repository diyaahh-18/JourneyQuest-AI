# Setup guide — JourneyQuest AI

## Prerequisites

- **Node.js** 18 or newer (LTS 20+ recommended)
- **npm** 9+ (ships with Node)
- A modern browser (Chrome, Edge, Firefox, Safari)
- Optional: Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

Check versions:

```bash
node -v
npm -v
```

## Install

```bash
git clone https://github.com/diyaahh-18/JourneyQuest-AI.git
cd JourneyQuest-AI
npm install
```

## Configure AI (optional)

1. Copy the example env file:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

2. Edit `.env`:

```env
VITE_GEMINI_API_KEY=your_actual_key_here
```

3. Restart the dev server after changing env vars (Vite only reads them at startup).

Without a key, the app still runs using the **procedural spellbook** (offline presets).

You can also paste a key later in **Guild Hall → AI Spellcasting** (saved in `localStorage` only).

## Run locally

```bash
npm run dev
```

Default URL: **http://localhost:5173/**

## Production build

```bash
npm run build
npm run preview
```

Output folder: `dist/` (static files — deploy to Vercel, Netlify, GitHub Pages, etc.).

For static hosts, set `VITE_GEMINI_API_KEY` in the host’s environment UI if you want AI in production. Prefer **restricted keys** and never expose unrestricted keys in public client apps for long-lived production.

## Scripts reference

| Script | Command | Purpose |
|--------|---------|---------|
| Dev | `npm run dev` | Hot-reload development |
| Build | `npm run build` | `tsc -b` + Vite production bundle |
| Preview | `npm run preview` | Serve `dist/` |
| Lint | `npm run lint` | Oxlint |

## Troubleshooting

### Port 5173 already in use

```bash
# Windows: find and stop the process, or
npm run dev -- --port 5174
```

### AI always falls back to procedural

1. Confirm `.env` has `VITE_GEMINI_API_KEY` (no quotes needed).
2. Fully restart `npm run dev`.
3. Check browser Network tab for `generativelanguage.googleapis.com` errors (403 = key/billing; 429 = rate limit).
4. Guild Hall: ensure **Live Gemini AI** is selected.

### Blank screen after update

1. Hard refresh (Ctrl+Shift+R).
2. Clear site data if an old save shape breaks UI: DevTools → Application → Local Storage → delete `journeyquest_save`.
3. Run `npm run build` to surface TypeScript errors.

### `npm install` fails on Windows

- Run terminal as a normal user with write access to the project folder.
- Delete `node_modules` and `package-lock.json`, then `npm install` again if the lockfile is corrupted.

### Environment key accidentally committed

1. Rotate the key in Google AI Studio immediately.
2. Ensure `.env` is listed in `.gitignore`.
3. Remove from git history if it was pushed (e.g. `git filter-repo` / BFG) — or treat the key as burned and issue a new one.

## Demo checklist (for judges)

1. `npm install` → `npm run dev`
2. New Adventure → create character
3. Guild Hall → Japan (or custom city) → Generate with AI if key set
4. Enter kingdom → complete a quest task → see toast + diary
5. Expense Ledger → log a meal
6. Survival Kit → copy a phrase
7. Guild Oracle → ask “What should I eat?”
8. Quest Log → Share Scroll

## Deploy notes

| Platform | Notes |
|----------|--------|
| Vercel / Netlify | Import repo, framework Vite, set env `VITE_GEMINI_API_KEY` |
| GitHub Pages | Build then publish `dist/`; set `base` in `vite.config.ts` if needed |
| Static S3 / Cloudflare Pages | Upload `dist/` after `npm run build` |

Client-side Gemini keys are visible in the browser bundle. For public production, use a backend proxy if you need hard secrecy.
