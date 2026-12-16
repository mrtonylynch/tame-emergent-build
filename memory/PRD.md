# Tame (MyChanges) — imported from Bolt
## Problem statement
"import" — import existing Bolt project and get it running on Emergent.
## Architecture
- /app/frontend: Vite + React 18 + TS + Tailwind, lucide-react, pdfjs-dist; data in localStorage (src/services/storage.ts). Runs via `yarn start` (vite on 0.0.0.0:3000).
- /app/backend: minimal FastAPI stub (/api/health) so supervisor stays healthy.
## Done (2026-12-16)
- Moved project into /app/frontend, added start script, vite server config (port 3000, allowedHosts), removed lucide optimizeDeps exclusion (caused 429s). Typecheck passes; onboarding renders.
## Backlog (from .bolt/memory.md, user-approved)
- P0 Morning mood check-in before daily brief
- P0 Pin Joshua 1:8 + Deuteronomy 11:18 into verse prescription
- P0 JW-only Habit Killer daily yes/no section (Luke 21:34)
- P1 Finish NWT verification of verse bank
## Done (2026-12-16) — Morning check-in blank-page fix
- Moods map to tones (Heavy->Overwhelmed, Foggy->Scattered, Steady->Neutral); saved bad tones repaired on load; coachingFor falls back to Neutral; dashboard cards wrapped in SafeSection error card. Tested 100%.
## Next
- P1 Own coaching wording for Heavy/Foggy/Steady
- P2 Show morning mood with journal tone in pattern/history views
- Minor: ReadingShelf updates state during render (console warning)
