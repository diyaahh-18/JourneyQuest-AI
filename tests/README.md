# Testing — JourneyQuest AI

## Stack

- **Vitest** — unit & component runner
- **jsdom** — browser-like environment
- **React Testing Library** — accessible UI tests
- **@testing-library/user-event** — realistic interactions
- **@vitest/coverage-v8** — coverage reports

## Layout

```text
tests/
├── setup.ts                 # jest-dom matchers, cleanup, mocks
├── unit/
│   ├── security.test.ts     # sanitization, API key checks, save parsing
│   ├── progress.test.ts     # quest/pack/spend stats
│   ├── travelLore.test.ts   # survival kits, forecast, export
│   └── aiEngine.test.ts     # procedural quests, AI sanitize, oracle
├── components/
│   ├── StartMenu.test.tsx   # start UX + a11y names
│   └── App.a11y.test.tsx    # skip link + landmarks
└── README.md
```

## Commands

```bash
npm test                 # run once
npm run test:watch       # watch mode
npm run test:coverage    # coverage report (text + html)
```

## What we test

| Area | Why |
|------|-----|
| Security utils | Injection-resistant inputs & AI payloads |
| Progress math | Correct % for HUD and completion |
| Travel lore | Offline content never empty |
| Procedural AI engine | Quest shape + clamp + sanitize |
| Start menu / App shell | Labels, skip link, main landmark |

## Writing new tests

1. Prefer testing **behavior** and **accessible roles** over CSS classes  
2. Mock `soundEffects` in component tests  
3. Keep unit tests pure (no network) — mock `fetch` if testing Gemini paths  
