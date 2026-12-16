# Project memory

## Product intent & audience

- **MyChanges**: commercial-ready SaaS for forward-motion coaching / anti-procrastination, targeting people who feel stuck, overwhelmed, or chronically procrastinate.
- Core loop: daily brief → journal → battery check → 3 Must-Dos + ONE Thing → focus reps → recovery on failure.
- Four worldview segments routed at onboarding: `jw`, `bible`, `jw_tips`, `secular`; switchable anytime via Settings with immediate UI adaptation.
- Onboarding **"Load sample profile"** picker: five pre-filled demo profiles (Overwhelmed at home (jw), Burned out at work (bible), Anxious and stuck (jw), Scattered and distracted (jw_tips), Determined fresh start (secular)) with full interview answers, jumping to plan preview; marked demo so real data stays untouched; feeds the diagnosis engine.
- **Pending build (user-approved plan)**: (1) Morning mood check-in before the daily brief — one-tap options (Heavy, Anxious, Foggy, Steady, Determined) that pre-sets journal tone, tunes the brief, feeds verse/book prescription; editable via chip; skippable with journal-tone fallback. (2) Pin Joshua 1:8 and Deuteronomy 11:18 into the daily 10-verse prescription, wired into matching diagnoses (Determined/perseverance), requiring new Bible-book link map entries. (3) JW-only **"Habit Killer"** section (subtitle "Hearts weighed down — Luke 21:34") in the JW area: daily yes/no self-examination — overeat? overdrink? exercise? — logged per day, no streaks/scores, framed as noticing not judgment; yesterday's answers kept as private history.

## Brand personality & voice

- Calm, compassionate, clutter-free; progress-first framing (celebrate achievements before pending work).
- Failure reframed as neutral diagnostic data ("Data, Not Verdict"); procrastination framed as external "Resistance."
- Guilt-free "Bonus" tasks; praise for reaching out ("I Failed - Help"); Habit Killer framed as self-examination, scriptural not preachy.

## Visual design & UX direction

- Palette: cool off-white `#F8FAFC`, slate text, indigo primary, soft amber for Resistance alerts; calm minimalist cards; no emoji icons or rose-red.
- Focus timer ultra-minimal: countdown pill + thin progress bar; gentle dismissible completion badge; toast notifications for friendly feedback.
- Task rows show category badges; Master List category picker (Home, Work, Fitness, Spiritual/Personal) with filter pills.
- Two switchable dashboard layouts: Scoreboard Workspace vs. Calm Single Column; Reading Shelf copy frames picks as matched to how the user is doing today.
- Planned: mood check-in chip on main page; Habit Killer check-ins styled as calm yes/no, no gamification.
- lucide-react icons; `@/` path alias.

## Decisions, constraints & rationale

- Stack: React + TypeScript, Vite, Tailwind CSS; localStorage via `src/services/storage.ts`, structured for future Supabase/PostgreSQL swap.
- Guidance branches by mode: `jw`/`bible` get Scripture; `jw_tips` practical tips; `secular` behavioral science. No scraping/iframes of external JW sites — **link, never embed** (jw.org sends anti-framing headers); every verse has outbound "Read on jw.org" NWT reader links.
- **Scripture translation & verification**: NWT wording with "Jehovah" restored; every verse touched is manually verified against jw.org's online NWT (no live fetching). Corrections so far: Proverbs 22:13, 21:5; ~29 verses in the 31-verse bank remain unverified individually. Bank + copyright boundary in `src/lib/scripture.ts`.
- **Reading Shelf strictly secular-only** in all four modes (locked rule comment in recommendation logic). Pool: Atomic Habits, The War of Art, The ONE Thing, How to Keep House While Drowning, Deep Work, Feel-Good Productivity, Four Thousand Weeks, Tiny Beautiful Things, The 5-Minute Journal Method.
- Book matching runs the latest full journal entry through the same diagnosis engine as verses; shelf re-tunes per save; preview-next-week refreshes on new entries. Mood check-in will feed this same engine.
- Milestones dual-typed per goal (Outcome, Resistance Rep). Battery slider (1–10): 1–4 Survival (2–5 min), 5–7 Steady (15–20 min), 8–10 Momentum.
- Journal tone engine detects Overwhelmed/Exhausted/Anxious/Scattered/Determined/Hopeful; adapts coaching copy + task intensity.
- Recovery modal: 5-min Resistance Filter timer → 4 stall-reason buttons → Minimum Viable Reset (2-min win). Resistance Pattern Data card with percentage bars. Clutter Triage: Mind (brain dump) and Room (3-min rounds).
- Implementation notes: timer completion logs +1 Focus Rep; recovery targets today's ONE Thing; avoid render-phase state updates in shelf; watch edit regressions dropping form/filter state. Typecheck + production build pass.

## Open questions & assumptions

- Full verse-bank NWT verification pending; more mismatches possible. Joshua 1:8 / Deut 11:18 wording must be verified when built.
- Default dashboard layout unconfirmed; both kept available.
- Tone detection and diagnosis/verse matching are local heuristics; tuning against real entries may be needed (sample profiles exist for testing).
- Mood check-in options copy and where it persists relative to journal tone not yet finalized.
- Category filter × daily flow interactions untested across mode switches and layouts.
- Future backend migration anticipated; storage interface shape is the contract to preserve.