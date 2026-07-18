# Contributing to JourneyQuest AI

Thanks for helping improve the quest.

## Development

1. Fork and clone the repository  
2. `npm install`  
3. Copy `.env.example` → `.env` if you need Gemini  
4. `npm run dev`  
5. Before PR: `npm run build` and `npm run lint`

## Guidelines

- Keep the **retro RPG tone** in user-facing copy  
- Prefer TypeScript types in `src/types.ts` over `any`  
- New destinations: add preset + survival lore together  
- Never commit `.env`, keys, or personal tokens  
- Small, focused PRs are easier to review  

## Commit style

Use clear messages, for example:

- `feat: add expense ledger category filters`
- `fix: prevent double XP on quest toggle`
- `docs: update SETUP troubleshooting`

## Code of conduct

Be respectful. This is a learning- and demo-friendly project.
