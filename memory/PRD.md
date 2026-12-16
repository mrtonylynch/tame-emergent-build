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
## Done (2026-12-16) — jw.org search, $4.99 Pro, Refer a friend
- JwSearchCard in JW section opens jw.org/en/search/?q=term+with+plus; Pro price $4.99/month (display only, no real payments); Refer a friend modal (native share, WhatsApp, SMS, email, copy link). Header made mobile-safe (icon-only buttons, Settings pinned). Tested (iteration_2).
## Next
- Phase 2: jw.org search language choice + recent searches
- Phase 3: personal referral links with join counts
## Done (2026-12-16) — Verse search links, private journal, real Pro billing, referrals, coupons
- Verse "Search on jw.org" links; journal intro (The Artist's Way/Blinkist), nudge, searchable history (word/tone/date), optional AES-GCM passcode lock with auto-lock, encrypted backup/restore, deletes. Journal stays on device.
- Clerk sign-in (email+password, Google) for paying; Stripe sandbox subscription $4.99/mo (backend/billing.py); referral links (?ref=) with $1/paying friend ladder to free; owner coupons page /owner/coupons (ADMIN_EMAIL=mr.tonylynch@gmail.com); manage subscription (cancel/resume/coupon). Tested iteration_3 (14/14 backend, full Stripe e2e).
## Next
- Phase 2: journal prompts per mode, weekly look-back, referral thank-you
- Phase 3: encrypted journal sync, yearly pricing, owner reports
- Note: coupon end dates are re-checked when Stripe sends the upcoming-invoice event
## Done (2026-12-16) — Search placement, share day's text, share an idea
- jw.org search moved to bottom of JW section; "Share with a student" on Text for the day banner (share menu, WhatsApp, SMS, email, copy) with standard message + personal Tame link.
- Footer "Share an idea" → POST /api/ideas emails IDEAS_INBOX (mr.tonylynch@gmail.com) via Emergent managed email (from "Tame"); 3 per 10 min per person + 30 global cap; sender email shown as mailto link (reply-to can't be user input). Tested iteration_4.
## Next
- Phase 2: editable/saved day-text message, saved student names
- Phase 3: owner ideas inbox page, in-app replies
