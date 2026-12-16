# Fix the Morning Check-in Buttons in Tame

Tame is a calm coaching app that helps people stop putting things off, one small step at a time. This fix makes the five Morning check-in buttons work without blanking the page.

## Who it's for
- Anyone opening Tame in the morning and tapping a mood to set the tone for their day.

## What's wrong today
- Tapping Heavy, Foggy or Steady saves that mood as the journal tone. The coaching messages have no entry for those three words, so the page breaks and turns blank.
- Once one of these moods is saved, the page can stay blank on every reload, because the bad value stays stored in the browser.

## Core features and experience
- **Each mood turns on a coaching tone the app already has**:
  - Heavy → Overwhelmed ("We shrink the list, not you.")
  - Anxious → Anxious
  - Foggy → Scattered ("One tab for your brain today.")
  - Steady → Neutral ("A steady day works too.")
  - Determined → Determined
- **The check-in still shows the chosen mood**: the chip keeps the user's own word, e.g. "You arrived heavy today…". Only the coaching underneath uses the matched tone.
- **Saved data repairs itself**: anyone already stuck on a blank page gets their stored mood switched to the matched tone the next time the app opens. No data is lost and nothing needs clearing by hand.
- **A safety net for unknown tones**: if the app ever meets a tone it doesn't recognise, it uses the Neutral coaching instead of crashing.
- **Calm error card**: if one part of the page fails, a small "Something went wrong here — your data is safe" card appears in that spot, with a Reload button. The rest of the page keeps working.
- **Retuning still works**: tapping a different mood the same day switches the coaching straight away.

## User flow
1. Open the app and see the Morning check-in.
2. Tap a mood. The chip shows the mood, and the coaching, journal tone, verses and book picks adjust.
3. Optionally tap another mood to retune. The page stays up the whole time.

## UI/UX feel
- No visual changes to the check-in. The error card matches the existing calm style: soft border, plain words, no red alarms.

## Implementation phases
- **Phase 1 (built now)**: map moods to tones, repair saved data, add the Neutral fallback and the error card. Then test all five buttons, switching moods on the same day, a page reload after each tap, and both dashboard layouts.
- **Phase 2**: give Heavy, Foggy and Steady their own coaching wording, so they are not borrowing other tones.
- **Phase 3**: show the morning mood alongside the journal tone in the pattern and history views.

## Assumptions
- Steady maps to Neutral, not Hopeful, so the coaching stays calm rather than upbeat.
- Heavy maps to Overwhelmed, not Exhausted, because the app already lists "heavy" as an Overwhelmed word.
- The error card is included, because a blank page loses the user's place and feels alarming.
- Verse and book picks follow the matched tone. No new scripture or books are added in this fix.
