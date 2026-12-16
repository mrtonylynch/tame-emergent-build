# Tame: Fix the Blank Screen on Railway

Tame is a calm coaching app that helps people stop putting things off, one small step at a time.
This fix makes Tame open properly when deployed to Railway, and stops it from ever showing a blank screen again.

## Who it's for
- The owner, who deployed Tame to Railway and sees only a blank screen.
- Everyone who opens the app, who should always see something useful, even if part of the app is down.

## What was found
- **The code in this project builds with no errors.** There are no syntax errors, half-written files or broken imports here.
- **Supabase can't cause a crash.** Nothing in the app uses it. It is listed as an installed extra but never loaded, so missing Supabase settings make no difference.
- **The likely cause of the blank screen.** At startup, Tame waits for the sign-in service settings from its own server before it shows anything. On Railway that server address is missing, and so are the sign-in keys. The app then waits silently for about 30 seconds and shows nothing.
- **Railway may also have older code.** Bolt ran out of credits while updating GitHub. The copy on GitHub, which Railway deploys from, may be half-updated and differ from this working project.

## Core features and experience
- **Never a blank screen**
  - Tame opens straight away, whether or not the sign-in service, payments or the server can be reached.
  - Everything that runs on the device keeps working without the server: the daily plan, journal, verses, mood check-in, focus timer, books, jw.org search and the share windows.
  - When sign-in can't be reached, the Sign in, Upgrade, Refer progress and Share an idea options show a calm note instead: "Accounts are offline right now — everything else still works."
- **A friendly error screen as a last resort**: if the whole page ever fails to load, a calm card says "Tame didn't load properly — your data is safe" with a Reload button, in place of a blank page.
- **Railway-ready start**: Tame gets a production start command that serves the built app on the port Railway provides. Refreshing on pages like /sign-in or /payment/success then still works.
- **Unused Supabase package removed**: an extra add-on Bolt installed but never used is removed. Nothing visible changes and no data is affected. It only makes the app smaller and removes a source of confusion.
- **Getting the fix onto Railway**: the fixed code reaches GitHub through the "Save to GitHub" button in this chat. Railway then rebuilds from it. This also replaces any half-updated files Bolt left on GitHub.

## User flow
1. The fixes are built here and checked with the server and sign-in switched off, to confirm the app still opens and works.
2. The owner taps "Save to GitHub" to send the fixed code to the repository.
3. Railway rebuilds automatically, or the owner presses Redeploy.
4. Opening the Railway link shows Tame immediately, instead of a blank screen.

## UI/UX feel
- No visual changes to the main app.
- The offline notes and the error card match Tame's calm style: soft border, plain words, sage accents and no red alarms.

## Implementation phases
- **Phase 1 (built now)**:
  - the app opens without waiting on sign-in or the server
  - calm offline notes on account features
  - the full-page error card
  - a Railway-ready start command with page refresh support
  - removing the unused Supabase package
  - a check that the app works with the server and sign-in unavailable
- **Phase 2**: get the account features (sign-in, Pro payments, referrals, coupons, Share an idea) working on Railway too. This needs a separate Railway service for Tame's server, a database, and the owner's own sign-in, payment and email accounts and keys. The keys set up here are tied to this platform and do not move to Railway.
- **Phase 3**: a simple status page for the owner showing whether sign-in, payments and email are reachable, to make future deployment issues easy to spot.

## Assumptions
- The Railway deployment is the frontend only. Tame's server, which handles sign-in, payments, coupons and idea emails, is not running on Railway.
- The blank screen comes from waiting on sign-in settings that Railway doesn't have, or from half-updated files on GitHub. Railway's own logs can't be seen from here. If a blank screen remains after redeploying, the next step is to look at the Railway build log together.
- "Remove the unused Supabase package" was chosen for you. It is safe, since nothing uses it, and it can be added back any time.
- While accounts are offline on Railway, Upgrade, referral progress, coupons and Share an idea are unavailable there. They keep working in the preview here.
- Data already saved in each person's browser (plans, journal, check-ins) is untouched by this fix.
- Publishing on this platform instead of Railway is an alternative that keeps every account feature working without extra setup. This plan keeps Railway, since that is where the app was deployed.
