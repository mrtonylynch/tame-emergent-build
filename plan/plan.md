# Tame: Verse Search Links, Private Journal, Real Pro Payments with Referrals and Coupons

Tame is a calm coaching app that helps people stop putting things off, one small step at a time.
This update adds jw.org search links on daily verses, a private searchable journal, and real Pro billing that friends' referrals and owner-issued coupons can reduce to free.

## Who it's for
- **Verse search links**: users in Jehovah's Witnesses and Bible modes, who see the daily verses.
- **Private journal**: everyone, in every mode.
- **Pro payments, referrals and coupons**: anyone who upgrades to Pro or invites friends.
- **Coupon management**: the owner only (mr.tonylynch@gmail.com).

## Core features and experience

### 1. "Search this on jw.org" next to daily verses
- Each daily verse gets a small "Search on jw.org" link beside the existing "Read on jw.org" link.
- It opens jw.org search in a new tab for that verse reference, e.g. `https://www.jw.org/en/search/?q=Proverbs+21%3A5`.
- Nothing is embedded in Tame. The "link, never embed" rule still applies.

### 2. Private journal for everyone
- **Intro panel**, shown at the top of the journal and collapsible after the first read:
  - A short, plain explanation of why journaling helps. It clears mental clutter, names the Resistance, shows patterns over time and makes small wins visible.
  - A recommended book, **The Artist's Way by Julia Cameron**, with a link to its Blinkist summary (blinkist.com/books/the-artists-way-en). It is introduced through its best-known habit, "Morning Pages": three pages of free writing first thing each morning, never judged and never edited. The panel uses only one short, attributed line from the book, plus Tame's own summary in its own words.
- **Daily nudge**: a gentle "You haven't written today. Two lines is enough" prompt until something is written that day. It never shames, never counts misses and is never shown in red.
- **Writing**: the existing daily journal box stays. Tone detection, coaching, verses and book picks keep working from it.
- **History**: every past entry is listed by date, newest first, with its tone badge.
- **Search**: a search box filters the history by words in the entry, with matches highlighted. A tone filter (e.g. Anxious, Determined) and a date range are also available.
- **Privacy, as safe and clean as possible**:
  - Entries **never leave the device**. They are not sent to Tame's server, are not included in sign-in or payments, and are not shared, analysed or seen by the owner.
  - **Journal lock with a passcode.** The user sets a passcode, and entries are then stored scrambled (encrypted) on the device. Anyone opening the browser without the passcode sees nothing readable. The lock closes again after a few minutes away. It is strongly suggested on first use and can be skipped.
  - **Private backup**: the user can download an encrypted backup file and restore it on another device with their passcode.
  - **Delete**: single entries can be deleted, and the whole journal can be deleted with a clear confirmation.
  - A plain privacy note is shown in the journal: "Only you can read this. It stays on this device. Not even Tame can see it."

### 3. Real Pro payments
- Forward Motion Pro is a real monthly subscription at **$4.99 / month**, paid by card through a secure hosted checkout.
- Upgrading needs a Tame account. Sign-in uses email and password or Google.
  - Everything else in Tame keeps working without an account, on the device as today.
- A "Manage subscription" option lets members see their price and cancel.
- Payments run on a test payment account first. The owner can claim it to take real money.

### 4. Referral tracking with unique share links
- Each signed-in user gets their own share link. The "Refer a friend" window now uses it in place of the plain app link.
- A friend counts only once they have **paid for Pro**, meaning their first real card payment has gone through.
- Discount ladder, applied to the referrer's monthly bill:
  - 1 paying friend: $3.99
  - 2 friends: $2.99
  - 3 friends: $1.99
  - 4 friends: $0.99
  - 5 friends: **free** (the 5th friend takes off $0.99)
- A progress card in the Refer window shows "2 of 5 friends joined. You pay $2.99 / month", with five simple slots. Friends are listed by first name only.
- If a referred friend cancels Pro, their slot stops counting from the next bill.
- Friends who joined through a link before the referrer upgrades are still counted. The discount starts on the referrer's next bill once they are on Pro.

### 5. Coupon codes (owner-controlled)
- Users enter a code at checkout or in "Manage subscription".
- **Owner page**, visible only to mr.tonylynch@gmail.com:
  - Create a code with a name (e.g. SPRING50) and a reduction, either a fixed amount off or a percentage off, up to 100% (free).
  - Optional: a maximum number of uses and an end date.
  - Switch any code **off or on** at any time. Switching it off stops it applying from the next bill.
  - See how many people are using each code.
- Coupons and referrals add together. The monthly price never goes below $0.

## User flow
1. **Verse search**: on a daily verse, tap "Search on jw.org" to open the jw.org search results.
2. **Journal**:
   1. Open the journal and read the short intro.
   2. Set a passcode, or skip it.
   3. Write a few lines.
   4. Later, unlock the journal and search past entries by word, tone or date.
3. **Upgrade**:
   1. Open SaaS Pricing and tap Upgrade.
   2. Sign in or create an account.
   3. Optionally enter a coupon.
   4. Pay $4.99 (or the discounted price) on the secure checkout page and return to Tame as Pro.
4. **Refer**:
   1. Tap Refer a friend and share the personal link.
   2. The friend opens it, signs up and pays for Pro.
   3. The referrer's progress card fills one slot, and their next bill drops by $1.
5. **Owner**: sign in as mr.tonylynch@gmail.com, open Coupons, then create, switch off or switch back on codes.

## UI/UX feel
- Tame's existing calm style: soft borders, sage accents, lucide icons and no loud colours.
- The journal feels like a quiet, private notebook. It uses a simple lock icon, generous spacing and a calm search bar.
- The referral progress shows five gentle slots filling in, with no confetti or pressure.
- The owner coupon page is a plain, tidy list with on/off switches.

## Implementation phases
- **Phase 1 (built now)**: everything listed above:
  - verse search links
  - the journal intro, book recommendation, nudge, searchable history, passcode lock, encrypted backup and delete
  - sign-in for upgrading
  - real $4.99 Pro billing
  - unique referral links with the $1-per-paying-friend ladder down to free
  - owner coupon codes with on/off control
- **Phase 2**:
  - optional journal prompts for each mode (scripture-based for JW and Bible, practical for the others)
  - a weekly "look back" summary built on the device from journal entries
  - a referral thank-you message when a friend joins
- **Phase 3**:
  - optional private journal sync across devices, encrypted with the user's passcode so the server can never read it
  - yearly Pro pricing
  - referral and coupon reports for the owner

## Assumptions
- The journal stays on the device and is never sent to the server. This was chosen as the safest, leak-free option.
- The passcode lock is optional but strongly suggested.
  - A forgotten passcode cannot be recovered, by design, so this is stated clearly when it is set.
  - The encrypted backup file is the way to avoid losing entries.
- The new journal builds on the existing daily journal, so it does not create a second one. Tone detection and coaching keep using it.
- The recommended book is The Artist's Way (on Blinkist). It is quoted with one short, attributed line. Everything else is Tame's own summary, to respect copyright.
- The verse search link uses the English jw.org site and searches the verse reference as written, e.g. "Proverbs 21:5".
- Sign-in is needed only to pay, refer or manage coupons. The rest of Tame works without an account.
- A friend counts after their first successful paid charge. A friend who joins free through a 100% coupon does not count.
- Referral discounts are capped at 5 friends, which makes Pro free. Extra friends beyond 5 are welcome but add no further discount.
- A cancelled friend stops counting from the referrer's next bill.
- Coupon reductions apply every month while the code is switched on. Switching a code off stops it from the next bill, and it is not charged back.
- When the price reaches $0, the subscription stays active with no charge.
- Prices are in US dollars.
- Payments start on a test payment account that the owner claims to go live.
- mr.tonylynch@gmail.com is the only owner and admin. No other roles are added.
