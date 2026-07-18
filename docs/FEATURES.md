# Feature catalog — JourneyQuest AI

Use this document for demos, hackathon judging, and portfolio write-ups.

## 1. Game shell

| Feature | Description | Location |
|---------|-------------|----------|
| Start menu | New game, continue save, multiplayer demo, daily challenge panel | `StartMenu.tsx` |
| CRT aesthetic | Scanlines, pixel fonts, RPG color tokens | `index.css`, `tailwind.config.js` |
| Sound effects | Coin, select, dialogue blip, level-up, mute toggle | `soundEffects.ts` |
| Save system | Persist player + quest to `localStorage` | `App.tsx` |
| Toasts | Success / achievement / warn notifications | `Toast.tsx` |

## 2. Onboarding & identity

| Feature | Description | Location |
|---------|-------------|----------|
| Character classes | Explorer, Warrior, Mage, Rogue with perks | `CharacterCreator.tsx` |
| Cosmetics | Outfit color, pet, backpack relic | `CharacterCreator.tsx` |
| Travel style | Adventure, luxury, family, solo, budget | `CharacterCreator.tsx` |
| Difficulty | Casual / survival flavor | `CharacterCreator.tsx` |

## 3. Quest generation

| Feature | Description | Location |
|---------|-------------|----------|
| Guild Hall wizard | 5-step progress UI + dialogue typewriter | `GuildHall.tsx` |
| 8 preset kingdoms | Japan, Goa, Paris, Dubai, Italy, Bali, Thailand, NYC | `aiEngine.ts`, Guild Hall |
| Custom destination | Free-text city/country | Guild Hall |
| Gemini generation | Live JSON itinerary via Gemini 2.5 Flash | `generateGeminiQuest` |
| Procedural engine | Offline templates + fallback kingdoms | `generateProceduralQuest` |
| enrichQuest | Timeline slots, survival kit, forecast, daily event | `aiEngine.ts` |

## 4. World & dashboard

| Feature | Description | Location |
|---------|-------------|----------|
| World map | Canvas-style overworld + weather + enter CTA | `WorldMap.tsx` |
| Campaign HUD | XP mini-bar, weather, quest %, budget spent, packing | `App.tsx` |
| Sidebar navigation | All tools in one quest menu | `App.tsx` |

## 5. Quest Log

| Feature | Description | Location |
|---------|-------------|----------|
| Day tabs | Per-day task lists with completion counters | `QuestLog.tsx` |
| Timeline view | Dawn → night vertical timeline | `QuestLog.tsx` |
| List view | Classic checklist | `QuestLog.tsx` |
| Task types | Boss / side / tavern with XP rewards | `types.ts` |
| Level-up | Threshold every 300 XP + badges | `QuestLog.tsx` |
| Share Scroll | Clipboard export of full plan | `travelLore.formatQuestExport` |
| Auto diary | Completing tasks writes journal entries | `App.tsx` |

## 6. Money systems

| Feature | Description | Location |
|---------|-------------|----------|
| Gold Wallet | Plan allocation across inns/taverns/portals/shopping | `BudgetWallet.tsx` |
| Expense Ledger | Actual spend log by day & category | `ExpenseTracker.tsx` |
| Budget bar | Spent % on main HUD | `App.tsx` |

## 7. Packing & shop

| Feature | Description | Location |
|---------|-------------|----------|
| Inventory grid | Pack toggles, critical flags, lore panel | `Inventory.tsx` |
| Marketplace | Spend gold on cosmetics | `Marketplace.tsx` |

## 8. Knowledge & safety

| Feature | Description | Location |
|---------|-------------|----------|
| NPC Guides | Five roles, branching questions | `NPCGuides.tsx` |
| Guild Oracle | Freeform Gemini (or offline) Q&A | `GuildOracle.tsx` |
| Survival Kit | Emergency, scams, food, currency | `SurvivalKit.tsx` |
| Phrasebook | Local phrases with pronunciation + copy | `travelLore.ts` |
| Weather forecast | Day-by-day conditions | `travelLore.buildForecast` |
| Daily events | Blessing / challenge / discovery with rewards | `travelLore.rollDailyEvent` |

## 9. Memories & identity docs

| Feature | Description | Location |
|---------|-------------|----------|
| Passport | Credentials, stamps, achievements | `Passport.tsx` |
| Pixel Camera | Postcard capture → diary | `PostcardCamera.tsx` |
| Hero Diary | Chronological adventure log | `App.tsx` journal panel |

## 10. Research alignment

Features map to leading 2026 travel-planner expectations:

| Industry need | JourneyQuest implementation |
|---------------|----------------------------|
| AI itinerary | Gemini + procedural |
| Day-by-day plan | Quest Log + timeline |
| Budget & expenses | Wallet + Expense Ledger |
| Packing lists | Inventory Bag |
| Local phrases / tips | Survival Kit + NPCs + Oracle |
| Safety awareness | Emergency + scam lists |
| Share / export | Share Scroll |
| Memories | Camera + Diary |
| Offline resilience | Procedural fallback |

## Demo script (3 minutes)

1. **0:00** Start screen aesthetic + New Adventure  
2. **0:30** Character create → Guild Hall Japan / custom city  
3. **1:00** Generate with Gemini → World Map enter  
4. **1:30** Timeline quest complete → toast + diary  
5. **2:00** Expense log + Survival phrases  
6. **2:30** Guild Oracle question  
7. **2:50** Share Scroll + Save & Exit / Continue  

## Metrics for evaluation

- **Completeness**: plan → budget → pack → execute → remember  
- **Differentiation**: full RPG metaphor, not a white spreadsheet UI  
- **Resilience**: AI + offline path  
- **Polish**: SFX, CRT, toasts, HUD, typewriter dialogue  
