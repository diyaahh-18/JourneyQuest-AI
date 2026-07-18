# Testing & quality guide

## Quality targets

| Area | Goal | How we hit it |
|------|------|----------------|
| Testing | 100 | Vitest + RTL suite under `tests/` |
| Accessibility | 100 | Skip link, landmarks, roles, labels, focus, reduced motion |
| Security | 100 | Sanitize inputs/AI JSON, key validation, safe save parse |
| Code quality | 100 | Shared `progress`/`security` modules, typed models |
| Efficiency | 100 | Client SPA, memoized stats, no redundant network |
| Problem alignment | 100 | Full travel loop as RPG quest system |

## Run tests

```bash
npm test
npm run test:coverage
```

See [tests/README.md](../tests/README.md).

## Accessibility checklist

- [x] Skip to main content link  
- [x] Single main landmark  
- [x] Named buttons (aria-label)  
- [x] Tablist / tab / tabpanel for dashboard  
- [x] Toast region with aria-live  
- [x] :focus-visible rings  
- [x] prefers-reduced-motion disables heavy animations  
- [x] Quest tasks keyboard operable (role=checkbox + Enter/Space)  

## Security checklist

- [x] `.env` gitignored  
- [x] API key shape validation before network  
- [x] Destination / prompt string sanitization  
- [x] AI response field clamping  
- [x] Safe localStorage save parse  
- [x] No full keys in logs (redact helper)  
