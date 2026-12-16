# Tame: jw.org Search Placement, Share the Day's Text, and Share an Idea

Tame is a calm coaching app that helps people stop putting things off, one small step at a time.
This update moves the jw.org search, lets users share the day's text with Bible students, and lets anyone send an app idea to the owner.

## Who it's for
- **Search placement and day-text sharing:** users in Jehovah's Witnesses mode, who see the "Text for the day" banner and the Jehovah's Witnesses section.
- **Share an idea:** everyone using Tame, signed in or not.
- **Idea emails:** the owner, at mr.tonylynch@gmail.com.

## Core features and experience

### 1. jw.org search moves to the bottom
- In the expandable "Jehovah's Witnesses — goals, meetings & study" section, the "Search jw.org" box moves from the top to the bottom, below the meeting workbook card.
- How the search works stays the same.

### 2. Share the day's text with students
- The "Text for the day" banner at the top gets a **"Share with a student"** button, next to "Read the day's text".
- Tapping it opens a share window that works like Refer a friend:
  - **Share…** (the device's own share menu, which lets you pick several contacts on most phones)
  - **WhatsApp**
  - **Text message**
  - **Email**
  - **Copy message** (shows "Message copied")
- The window shows the ready-made message before sending. To share with several students, the user picks several people in the share menu or WhatsApp, or copies the message once and pastes it to each person.
- The standard message:

  > 🌻 I thought of you today and wanted to share this with you.
  >
  > Here's today's Bible text. It only takes a couple of minutes to read, and a few minutes with the Bible each day can bring real calm and strength to the whole day. It's a small habit that grows into something beautiful.
  >
  > Today's text: \<link to today's text on wol.jw.org\>
  >
  > I use Tame to help me keep up daily reading. Have a look if you like: \<Tame link\>

- The Tame link is the user's personal referral link when they're signed in, and the plain app link when they're not.

### 3. Share an idea
- A **"Share an idea"** link sits in the page footer, available in every mode.
- It opens a small window with:
  - a box for the idea (required, up to 2,000 characters)
  - an optional name
  - an optional email, filled in automatically when the user is signed in, so the owner can reply
- Tapping Send emails the idea to mr.tonylynch@gmail.com, from Tame. When the sender gave an email, replying to the email goes straight to them.
- The window then shows a short thank-you: "Thank you — your idea is on its way."
- The email to the owner contains the idea, the sender's name and email if given, the date, and which mode they use (e.g. Jehovah's Witnesses or secular).
- Nothing from the journal is ever included.
- Each person can send up to 3 ideas every 10 minutes, to stop spam.

## User flow
1. **Search**: open the Jehovah's Witnesses section, scroll to the bottom and search jw.org as before.
2. **Share the day's text**:
   1. On the Text for the day banner, tap "Share with a student".
   2. Pick a way to share, or copy the message.
   3. Choose one or several students and send.
3. **Share an idea**:
   1. Tap "Share an idea" in the footer.
   2. Write the idea, optionally add a name and email.
   3. Tap Send and see the thank-you.

## UI/UX feel
- Tame's existing calm style: soft borders, sage accents, lucide icons.
- The share window matches Refer a friend exactly, so it feels familiar.
- The sunflower emoji appears only inside the shared message text, not as an app icon.
- The idea window is short and friendly, with no extra fields or clutter.

## Implementation phases
- **Phase 1 (built now)**:
  - move the jw.org search to the bottom of the section
  - "Share with a student" on the Text for the day banner, with all five sharing choices and the standard message
  - the "Share an idea" footer link and window, with emails sent to mr.tonylynch@gmail.com
- **Phase 2**:
  - let users edit the day-text message before sending and save their own version
  - a short list of saved student names for quick sharing
- **Phase 3**:
  - an owner page listing all ideas received, so they're kept in one place as well as emailed
  - optional replies to the sender from inside Tame

## Assumptions
- "Share with a student" shows only in Jehovah's Witnesses mode, like the Text for the day banner.
- "Multiple students" is handled by the device share menu, WhatsApp's multi-pick, or copy and paste. Tame does not keep a list of students in this phase.
- The day's text link points to today's text on the jw.org Watchtower Online Library (wol.jw.org), the same page the existing "Read the day's text" button opens. Nothing is embedded.
- The message wording above is the standard text. It is the same for everyone in this phase.
- Idea emails are sent by Tame's built-in email service. They arrive from Tame's sending address, not from the user's own email.
- The owner address mr.tonylynch@gmail.com is used for now and can be changed later.
- Ideas are not stored in the app in this phase, only emailed.
- "Share an idea" shows in every mode.
- The footer link uses the same calm style as the existing footer text.
