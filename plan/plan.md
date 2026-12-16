# Tame: jw.org Search, $4.99 Pro Price and Refer a Friend

Tame is a calm coaching app that helps people stop putting things off, one small step at a time.
This update adds a jw.org search for Jehovah's Witnesses, lowers the Pro price to $4.99 a month and adds a way to share the app with friends.

## Who it's for
- **jw.org search**: users in Jehovah's Witnesses mode who want to look something up on jw.org.
- **New price and Refer a friend**: everyone using Tame.

## Core features and experience
- **jw.org search box**
  - Sits in the Jehovah's Witnesses area, the expandable "goals, meetings & study" section.
  - Users type a word or phrase, then press Enter or tap Search.
  - jw.org opens in a new tab at `https://www.jw.org/en/search/?q=<what they typed>`. Spaces become `+`, e.g. "patience in trials" becomes `?q=patience+in+trials`. Nothing is added in front of the term.
  - The Search button stays off while the box is empty.
  - Results are not shown inside Tame. This keeps the existing "link, never embed" rule for jw.org.
- **Pro price change**
  - Forward Motion Pro changes from $12 / month to **$4.99 / month** in the pricing window.
  - The free Starter plan and all features stay the same.
- **Refer a friend**
  - A "Refer a friend" button sits in the top bar next to the other actions.
  - Tapping it opens a small window with sharing choices:
    - **Share…**: opens the device's own share menu. It only shows where the device supports it, which is most phones.
    - **WhatsApp**
    - **Text message**
    - **Email**
    - **Copy link**: shows a short "Link copied" confirmation.
  - Each choice comes with a ready-made friendly message plus the app link, e.g. "I've been using Tame to stop putting things off, one small step at a time. Try it: <link>".

## User flow
1. **Search**: open the Jehovah's Witnesses section, type a term, then press Search. jw.org search results open in a new tab.
2. **Pricing**: open SaaS Pricing and see Pro at $4.99 / month.
3. **Sharing**: tap Refer a friend, pick a way to share, and the message is ready to send.

## UI/UX feel
- Matches Tame's current calm style: soft borders, sage accents and lucide icons, with no loud colours.
- The search box is one clean input with a search icon and a small "Opens jw.org" hint.
- The share window is a short list of clear options, with no clutter.

## Implementation phases
- **Phase 1 (built now)**: the jw.org search box, the $4.99 Pro price and the Refer a friend button and window with all the sharing choices above.
- **Phase 2**: language choice for jw.org search, e.g. Spanish (`/es/`), and a short list of recent searches kept on the device.
- **Phase 3**: personal referral links that count how many friends joined, with a thank-you when someone signs up through a link.

## Assumptions
- The search sends exactly what the user types, using the English jw.org site (`/en/`).
- The search box shows only in Jehovah's Witnesses mode, inside the existing expandable section.
- Only the displayed price changes. The Upgrade button still does not take real payments; it stays a preview, as it is today.
- The shared link is the app's current web address.
- Refer a friend does not track or reward referrals yet (see Phase 3).
- The Refer a friend button shows in every mode (JW, Bible, JW tips and secular), and the message text is the same for all.
