# JourneyQuest AI

### Your next adventure begins before you leave home.

**JourneyQuest AI** is an immersive, 8-bit retro RPG–themed travel planner. It turns itinerary planning, budgeting, packing, and on-trip guidance into a playable quest: destinations become kingdoms, days become campaign chapters, and expenses are tracked in gold.

Built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Google Gemini** for live AI spellcasting.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Google%20Gemini-AI-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)

**Live repo:** [github.com/diyaahh-18/JourneyQuest-AI](https://github.com/diyaahh-18/JourneyQuest-AI)

---

## Table of contents

1. [Overview](#overview)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [Quick start](#quick-start)
5. [Environment variables](#environment-variables)
6. [How to play](#how-to-play)
7. [Project structure](#project-structure)
8. [Scripts](#scripts)
9. [Architecture](#architecture)
10. [Kingdoms & content](#kingdoms--content)
11. [Safety & privacy](#safety--privacy)
12. [Documentation](#documentation)
13. [Roadmap](#roadmap)
14. [Contributing](#contributing)
15. [License](#license)

---

## Overview

Most travel apps feel like spreadsheets. JourneyQuest AI feels like an indie RPG:

| Real-world task        | In-game metaphor              |
|------------------------|-------------------------------|
| Destination            | Kingdom / realm               |
| Day-by-day itinerary   | Quest Log (boss / side / tavern) |
| Budget plan            | Gold Wallet + Expense Ledger  |
| Packing list           | Inventory Bag                 |
| Local tips & phrases   | NPC Guides + Survival Scroll  |
| AI advice              | Guild Master / Guild Oracle   |
| Photos & diary         | Pixel Camera + Hero Diary     |
| Progress               | XP, levels, badges, passport stamps |

Works **with or without** an API key: live Gemini itineraries when configured, rich procedural spellbook offline.

---

## Features

### Core loop
- **Start menu** — New adventure, continue save, co-op lobby demo, daily challenge UI
- **Character creator** — Class (Explorer / Warrior / Mage / Rogue), outfit, pet, backpack, travel style, difficulty
- **Guild Hall interview** — Multi-step wizard (destination → days → budget → party → AI mode) with typewriter dialogue
- **World map** — Pixel overworld with weather, fog-of-war vibes, enter-kingdom CTA
- **Dashboard** — Full campaign HUD with progress bars and modular panels

### Planning & progress
- **Quest Log** — Day tabs, **timeline** or list view, time-of-day slots, XP on complete, level-up badges
- **Share Scroll** — Export itinerary + packing list to clipboard
- **Gold Wallet** — Allocate inns / taverns / portals / shopping
- **Expense Ledger** — Log real expenses by day & category vs total budget
- **Inventory Bag** — Packing grid with critical items and Guild Master lore
- **Passport** — Traveler credentials, kingdom stamps, achievements
- **Hero Diary** — Auto journal entries from completed quests + camera memories
- **Pixel Camera** — Postcard-style captures into the diary
- **Upgrade Shop** — Cosmetic backpacks, pets, outfits for gold

### Intelligence & safety
- **Gemini AI quest generation** — Custom RPG itineraries for any destination
- **Guild Oracle** — Freeform chat (food, transit, safety, packing, culture)
- **Procedural fallback** — Offline generation if AI fails or no key
- **Survival Kit** — Emergency numbers, scam lists, food tips, currency notes, **copyable phrases**, multi-day weather forecast, **daily random events**
- **NPC Guides** — Role-based dialogue (Innkeeper, Tavern, Fast Travel, Scholar, Merchant)

### UX polish
- Retro CRT overlay, pixel fonts, SFX (muteable)
- Toast notifications for quest forge, objectives, achievements
- Campaign HUD (quest %, packing %, budget spent, weather chip, mini XP)
- Local save / continue via `localStorage`

---

## Tech stack

| Layer        | Choice                                      |
|-------------|----------------------------------------------|
| UI          | React 19 + TypeScript                        |
| Build       | Vite 8                                       |
| Styling     | Tailwind CSS 4 + custom RPG design tokens    |
| Icons       | lucide-react                                 |
| Motion      | GSAP (where used) + CSS keyframes            |
| AI          | Google Gemini (`gemini-2.5-flash`)           |
| State       | React hooks + `localStorage` persistence     |
| Lint        | Oxlint                                       |

---

## Quick start

### Requirements
- **Node.js** 18+ (20+ recommended)
- **npm** 9+
- Optional: [Google AI Studio](https://aistudio.google.com/apikey) Gemini API key

### Install & run

```bash
# Clone
git clone https://github.com/diyaahh-18/JourneyQuest-AI.git
cd JourneyQuest-AI

# Install dependencies
npm install

# Optional: enable live AI
cp .env.example .env
# Edit .env and set VITE_GEMINI_API_KEY=your_key

# Start dev server
npm run dev
```

Open **http://localhost:5173/**

### Production build

```bash
npm run build
npm run preview
```

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_GEMINI_API_KEY` | No | Google Gemini API key for live quest generation and Guild Oracle |

Create a local `.env` file (never commit it):

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

See [`.env.example`](./.env.example). Keys are **gitignored**. You can also paste a key in Guild Hall (stored only in browser `localStorage`).

---

## How to play

1. **New Adventure** on the start screen  
2. Create your **adventurer** (name, class, style)  
3. Speak with the **Guild Master** — pick kingdom, days, budget, party  
4. Choose **Live Gemini AI** or **Procedural Spellbook**  
5. Explore the **World Map**, then **Enter Kingdom**  
6. Use the dashboard:
   - Clear quests → earn XP  
   - Pack inventory  
   - Log expenses  
   - Ask the **Guild Oracle**  
   - Open **Survival Kit** for phrases & safety  
   - Stamp progress in **Passport** / **Diary**  
7. **Save & Exit** — resume later with **Continue**

---

## Project structure

```text
JourneyQuest-AI/
├── docs/
│   ├── ARCHITECTURE.md      # System design & data flow
│   ├── FEATURES.md          # Feature catalog for judges / demos
│   ├── SETUP.md             # Detailed setup & troubleshooting
│   └── TESTING.md           # Quality / a11y / security targets
├── tests/                   # Vitest + Testing Library suite
│   ├── unit/                # security, progress, AI engine, lore
│   └── components/          # StartMenu + App a11y
├── public/                  # Static assets (favicon, icons)
├── src/
│   ├── components/          # UI screens & panels
│   │   ├── StartMenu.tsx
│   │   ├── CharacterCreator.tsx
│   │   ├── GuildHall.tsx
│   │   ├── WorldMap.tsx
│   │   ├── QuestLog.tsx
│   │   ├── BudgetWallet.tsx
│   │   ├── ExpenseTracker.tsx
│   │   ├── Inventory.tsx
│   │   ├── NPCGuides.tsx
│   │   ├── GuildOracle.tsx
│   │   ├── SurvivalKit.tsx
│   │   ├── Passport.tsx
│   │   ├── Marketplace.tsx
│   │   ├── PostcardCamera.tsx
│   │   └── Toast.tsx
│   ├── utils/
│   │   ├── aiEngine.ts      # Gemini + procedural quest generation
│   │   ├── travelLore.ts    # Survival, phrases, forecast, export
│   │   └── soundEffects.ts  # Web Audio SFX
│   ├── types.ts             # Shared TypeScript models
│   ├── App.tsx              # Screen router + dashboard shell
│   ├── main.tsx
│   └── index.css            # Global retro theme & effects
├── .env.example
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (HMR) |
| `npm run build` | Typecheck + production bundle to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |
| `npm test` | Run Vitest unit + component suite |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:coverage` | Coverage report (text + HTML) |

---

## Architecture

```text
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  StartMenu  │────▶│  Character   │────▶│   Guild Hall    │
└─────────────┘     │  Creator     │     │  (wizard + AI)  │
                    └──────────────┘     └────────┬────────┘
                                                  │
                         ┌────────────────────────┼────────────────────────┐
                         ▼                        ▼                        ▼
                  Gemini API              Procedural DB              enrichQuest()
                  (optional)              (offline)                  survival/timeline
                         └────────────────────────┬────────────────────────┘
                                                  ▼
                                           ┌────────────┐
                                           │  World Map │
                                           └──────┬─────┘
                                                  ▼
                                           ┌────────────┐
                                           │ Dashboard  │◀── localStorage save
                                           │ tabs/panels│
                                           └────────────┘
```

- **Screen state** is owned by `App.tsx` (`start` → `creator` → `guild` → `map` → `dashboard`).
- **Quest generation** lives in `src/utils/aiEngine.ts`; all quests are normalized via `enrichQuest()`.
- **Destination lore** (phrases, emergencies, forecasts, random events) is centralized in `travelLore.ts`.
- **Saves** store `{ savedPlayer, savedQuest }` under `journeyquest_save`.

More detail: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)

---

## Kingdoms & content

Preset realms with full RPG itineraries, packing lore, and NPCs:

| ID | Kingdom | Real place |
|----|---------|------------|
| `japan` | Sakura Kingdom | Japan |
| `goa` | Beach Kingdom | Goa |
| `paris` | Royal Kingdom | Paris |
| `dubai` | Golden Desert | Dubai |
| `italy` | Marble Republic | Italy |
| `bali` | Island of Temples | Bali |
| `thailand` | Kingdom of Smiles | Thailand |
| `nyc` | Neon Boroughs | New York |

Custom destinations use AI (if key present) or a smart **fallback preset** generator.

---

## Safety & privacy

- API keys belong in `.env` or browser local storage — **never commit secrets**.
- No backend server: all processing is client-side + Google Generative Language API when enabled.
- Travel safety content is educational guidance, not professional legal/medical advice.
- For public demos, use a restricted API key and rotate if exposed.

---

## Documentation

| Doc | Purpose |
|-----|---------|
| [docs/SETUP.md](./docs/SETUP.md) | Install, env, troubleshooting |
| [docs/FEATURES.md](./docs/FEATURES.md) | Full feature list for demos / judges |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) | Data models, flow, extension points |
| [docs/TESTING.md](./docs/TESTING.md) | Quality scores, a11y & security checklists |
| [tests/README.md](./tests/README.md) | Test suite layout and conventions |
| [LICENSE](./LICENSE) | MIT License |

---

## Roadmap

- [ ] Multi-user real-time co-op rooms  
- [ ] Map pins with real POI data  
- [ ] PDF / printable quest scroll  
- [ ] Multi-currency live FX rates  
- [ ] PWA offline install  
- [ ] Accessibility audit (keyboard + reduced motion)

---

## Contributing

1. Fork the repo  
2. Create a feature branch: `git checkout -b feature/your-idea`  
3. Commit with a clear message  
4. Open a pull request  

Please keep the RPG tone consistent and avoid committing `.env` or personal keys.

---

## License

MIT © JourneyQuest AI contributors — see [LICENSE](./LICENSE).

---

### Credits

- Design language inspired by classic 8-bit RPGs and modern all-in-one travel planners  
- Icons: [Lucide](https://lucide.dev/)  
- Fonts: Press Start 2P, Pixelify Sans (Google Fonts)  
- AI: [Google Gemini](https://ai.google.dev/)

**JourneyQuest AI** — plan the quest. Live the adventure.
