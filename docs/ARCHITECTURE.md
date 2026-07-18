# Architecture — JourneyQuest AI

## High-level design

JourneyQuest AI is a **client-only SPA**. There is no application backend. Persistence is browser `localStorage`. Optional intelligence uses the **Google Generative Language API** directly from the browser when a Vite-exposed API key is present.

```text
Browser SPA (React + Vite)
├── Presentation  → components/*
├── Domain types  → types.ts
├── Services      → utils/aiEngine.ts, travelLore.ts, soundEffects.ts
├── Persistence   → localStorage (journeyquest_save, gemini_api_key, mute)
└── External      → generativelanguage.googleapis.com (optional)
```

## Screen state machine

Owned by `App.tsx`:

```text
start ──New──▶ creator ──Confirm──▶ guild ──Generate──▶ map ──Enter──▶ dashboard
  ▲                                      │                              │
  └──────────── Save & Exit ─────────────┴──────────────────────────────┘
  ▲
  └── Continue (load save) ─────────────────────────────────────────────▶ dashboard
```

| Screen | Purpose |
|--------|---------|
| `start` | Title, continue, social/demo panels |
| `creator` | Build `Player` |
| `guild` | Collect trip params; call generators |
| `map` | Narrative transition into the kingdom |
| `dashboard` | Tooling tabs for the active campaign |

## Core domain models

Defined in `src/types.ts`.

### Player

Identity, progression, cosmetics, inventory snapshot, journal, badges, gold, XP, level.

### DestinationQuest

Trip package:

- Meta: destination, kingdomName, emoji, duration, budget, travelStyle, weather  
- `itinerary: DayQuest[]` with `QuestTask` (type, XP, optional timeOfDay, duration, locationHint)  
- `packingList`, `npcGuides`  
- Extended: `expenses`, `survival`, `forecast`, `dailyEvent`

### Enrichment pipeline

Every quest (AI or procedural) should pass through:

```ts
enrichQuest(quest) → DestinationQuest
```

This guarantees:

1. Task **time slots** and estimated minutes  
2. **SurvivalKit** from destination lore  
3. **DayForecast** array  
4. Empty **expenses** array if missing  
5. **dailyEvent** roll when undefined  

Old saves loaded via Continue are re-enriched so new features work without wiping progress.

## Generation services

### `generateProceduralQuest(destination, budget, days, travelStyle)`

1. Resolve preset by normalized destination key / fuzzy match  
2. Else `generateFallbackPreset(name)`  
3. Expand day templates into tasks  
4. Build packing + NPCs  
5. `enrichQuest`

### `generateGeminiQuest(apiKey, …)`

1. Prompt Gemini for strict JSON matching the domain shape  
2. `responseMimeType: application/json`  
3. Parse + `enrichQuest`  
4. On any failure → procedural fallback  

### `askGuildOracle` / `offlineOracleReply`

Conversational help. Live path uses Gemini; offline path routes keywords (food, safety, currency, packing, phrases) through survival lore.

### `travelLore.ts`

Content service (not UI):

- Phrase packs and emergency data per region  
- Forecast synthesis  
- Random event pool  
- Share/export text formatter  
- Time-slot helpers  

## Dashboard composition

`App.tsx` renders a shell (status bar + progress strip + sidebar) and mounts one panel:

| Tab id | Component |
|--------|-----------|
| quest | QuestLog |
| budget | BudgetWallet |
| expenses | ExpenseTracker |
| inventory | Inventory |
| npc | NPCGuides |
| oracle | GuildOracle |
| survival | SurvivalKitPanel |
| passport | Passport |
| shop | Marketplace |
| camera | PostcardCamera |
| journal | Inline diary list |

Updates flow upward via callbacks (`onUpdatePlayer`, `onUpdateQuest`, `onTaskToggle`) so `saveGameState` always sees the latest tree.

## Persistence schema

Key: `journeyquest_save`

```json
{
  "savedPlayer": { "...Player" },
  "savedQuest": { "...DestinationQuest" }
}
```

Other keys:

- `gemini_api_key` — optional user override  
- mute preference via sound module  

## Styling system

- Tailwind theme extension: `rpg.*` colors, pixel shadows, retro fonts  
- Global CRT overlay and utility animations in `index.css`  
- Component-level pixel borders and buttons (`.pixel-btn`, etc.)

## Security considerations

| Topic | Approach |
|-------|----------|
| API keys | `.env` gitignored; Vite prefix `VITE_` only |
| Client exposure | Browser apps cannot fully hide API keys — restrict keys in Google Cloud / AI Studio |
| XSS | React escapes text; avoid `dangerouslySetInnerHTML` |
| PII | No accounts; data stays on device |

## Extension points

| Want to… | Start here |
|----------|------------|
| Add a kingdom | Preset object in `aiEngine.ts` + lore in `travelLore.ts` + Guild Hall card |
| New dashboard tab | Component + `DashTab` union + sidebar button in `App.tsx` |
| Change XP curve | `QuestLog.tsx` threshold logic |
| Swap AI model | URL / model id in `aiEngine.ts` |
| Backend proxy | Replace fetch URLs with your API; keep domain types |

## Performance notes

- Static Vite bundle; no SSR  
- Quest generation is async; Guild Hall shows progress animation in parallel  
- Canvas map should avoid unnecessary re-renders (player/quest props)

## Testing strategy (recommended)

Not yet automated. Suggested next steps:

1. Unit: `enrichQuest`, `formatQuestExport`, `buildSurvivalKit`  
2. Component: QuestLog toggle XP math  
3. E2E: Playwright happy path with procedural only  

## Versioning

Semantic version in `package.json`. App UX version shown only in docs for demos.
