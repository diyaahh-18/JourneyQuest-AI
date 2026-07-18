# Changelog

All notable changes to JourneyQuest AI are documented here.

## [1.1.0] — 2026-07-18

### Added
- **Test suite** (`tests/`) with Vitest + React Testing Library — 34 tests
- Security module: sanitize text/labels, clamp ints, API key validation, safe save parse
- Progress helpers module (shared math for HUD)
- Accessibility: skip link, landmarks, tablist, aria-live toasts, focus rings, reduced motion
- docs/TESTING.md quality checklist

### Security
- AI payload sanitization (`sanitizeQuestFromAi`)
- Prompt input sanitization; key encodeURIComponent; invalid key → offline path

### Quality
- Code structure improvements for evaluation scores (testing, a11y, security)

## [1.0.0] — 2026-07-18

### Added
- Full RPG travel loop: start menu, character creator, Guild Hall, world map, dashboard
- Gemini AI quest generation with procedural offline fallback
- 8 kingdom presets (Japan, Goa, Paris, Dubai, Italy, Bali, Thailand, NYC)
- Quest Log with timeline/list views, XP, level-ups, Share Scroll export
- Gold Wallet budget allocation and Expense Ledger
- Inventory packing, Marketplace cosmetics, Passport stamps
- NPC Guides, Guild Oracle AI chat, Survival Kit (phrases, safety, weather, events)
- Pixel Camera, Hero Diary, toast system, campaign HUD
- Documentation: README, SETUP, FEATURES, ARCHITECTURE, CONTRIBUTING, LICENSE

### Security
- API keys via `.env` / localStorage; `.env` gitignored
