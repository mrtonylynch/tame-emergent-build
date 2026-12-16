import type { GuidanceMode, ToneState } from './types';

export interface ScriptureVerse {
  ref: string;
  text: string;
}

/**
 * Built-in verse bank with New World Translation-style wording (paraphrased
 * from memory, not copied — NWT text is copyrighted by Watch Tower, and no
 * official API exists, so these are close-wording renderings rather than
 * exact quotes). Used for the 10-verse anchor, recovery prompts and coaching
 * copy. No external fetch, so the app works offline. Do not scrape jw.org.
 */
const VERSE_BANK: ScriptureVerse[] = [
  { ref: 'Proverbs 21:5', text: 'The plans of the diligent surely lead to success, but all who are hasty surely head for poverty.' },
  { ref: 'Galatians 6:9', text: 'Let us not give up in doing what is fine, for in due time we will reap if we do not tire out.' },
  { ref: 'Philippians 4:13', text: 'For all things I have the strength through the one who gives me power.' },
  { ref: 'Proverbs 22:13', text: 'The lazy one says: "There is a lion outside! I will be killed in the streets!"' },
  { ref: 'Ecclesiastes 11:4', text: 'The one who watches the wind will not sow seed, and the one who looks at the clouds will not reap.' },
  { ref: 'Colossians 3:23', text: 'Whatever you are doing, work at it whole-souled as for Jehovah, and not for men.' },
  { ref: 'Isaiah 40:31', text: 'But those hoping in Jehovah will regain power. They will soar on wings like eagles. They will run and not grow weary; they will walk and not tire out.' },
  { ref: 'Matthew 6:34', text: 'Never be anxious about the next day, for the next day will have its own anxieties. Each day has enough of its own troubles.' },
  { ref: 'Proverbs 24:16', text: 'For the righteous one may fall seven times, and he will get up again.' },
  { ref: '1 Corinthians 14:40', text: 'Let all things take place decently and by arrangement.' },
  { ref: 'Luke 16:10', text: 'The person faithful in what is least is also faithful in much.' },
  { ref: 'Psalm 94:19', text: 'When anxieties multiply within me, your consolations soothe me.' },
  { ref: 'Proverbs 15:22', text: 'Plans succeed when there are many advisers.' },
  { ref: 'Ecclesiastes 7:8', text: 'Better is the end of a matter than its beginning; better is patience than pride.' },
  { ref: 'Zechariah 4:10', text: 'Who has despised the day of small beginnings?' },
  { ref: 'Psalm 55:22', text: 'Throw your burden on Jehovah, and he will sustain you.' },
  { ref: 'Proverbs 6:6-8', text: 'Go to the ant, you lazy one; consider its ways and become wise. It prepares its food even in summer.' },
  { ref: '2 Timothy 1:7', text: 'God gave us a spirit of power, and of love, and of soundness of mind.' },
  { ref: 'Matthew 6:33', text: 'Keep seeking first the Kingdom and his righteousness, and all these things will be added.' },
  { ref: 'Hebrews 12:1', text: 'Let us throw off every weight and run with endurance the race set before us.' },
  { ref: 'Proverbs 13:4', text: 'The desires of the diligent are fully satisfied.' },
  { ref: 'Lamentations 3:22-23', text: 'The expressions of Jehovah’s loving-kindness have not ceased; they are new each morning.' },
  { ref: 'Ephesians 5:15-16', text: 'Keep strict watch on how you walk, not as unwise but as wise, buying up the opportune time.' },
  { ref: 'Psalm 37:5', text: 'Commit your way to Jehovah; rely on him, and he will act.' },
  { ref: 'Proverbs 27:17', text: 'As iron sharpens iron, so one man sharpens the face of his friend.' },
  { ref: 'Isaiah 41:10', text: 'Do not be afraid, for I am with you. I will really hold on to you with my right hand.' },
  { ref: 'Philippians 4:8', text: 'Continue considering the things that are true, honorable, and lovable.' },
  { ref: 'Proverbs 16:3', text: 'Commit your works to the LORD, and your plans will succeed.' },
  { ref: 'Micah 6:8', text: 'What is Jehovah requiring of you? To exercise justice, to cherish loyal love, and to walk in modesty with your God.' },
  { ref: '1 Peter 5:7', text: 'Throw all your anxiety on him, because he cares for you.' },
  { ref: 'Joshua 1:8', text: 'This book of the Law should not depart from your mouth. Read it in an undertone day and night, so that you may carefully follow everything written in it; then you will succeed.' },
  { ref: 'Deuteronomy 11:18', text: 'You must impress these words of mine on your heart and your soul and tie them as a reminder on your hand, and they should be like a frontlet band between your eyes.' },
];

// ---------- Daily diagnosis → verse prescription ----------

type Theme =
  | 'Overwhelmed'
  | 'Exhausted'
  | 'Anxious'
  | 'Scattered'
  | 'Determined'
  | 'Hopeful'
  | 'procrastination'
  | 'perseverance';

// Word stems, not whole words, so variants are caught: 'overwhelm' matches
// overwhelmed/overwhelming, 'anxi' matches anxious/anxiety, etc.
const THEME_KEYWORDS: Record<Theme, string[]> = {
  Overwhelmed: ['overwhelm', 'too much', 'drown', 'behind', 'everything', 'pile', 'spinning', 'chaos', 'mess', 'buried', 'so many', 'can\'t keep up'],
  Exhausted: ['exhaust', 'tired', 'drain', 'no energy', 'burned out', 'burnt out', 'burnout', 'sleep', 'worn out', 'empty', 'numb', 'fatigue', 'weary'],
  Anxious: ['anxi', 'worry', 'worried', 'scared', 'afraid', 'panic', 'nervous', 'dread', 'what if', 'fear', 'stress'],
  Scattered: ['scatter', 'distract', 'all over', 'unfocused', 'can\'t focus', 'stuck', 'jumping', 'start', 'never finish', 'half done', 'everywhere', 'foggy'],
  Determined: ['determin', 'ready', 'do this', 'committed', 'push', 'discipline', 'today i', 'going to', 'must', 'no excuses', 'motivated'],
  Hopeful: ['hope', 'better', 'progress', 'proud', 'grateful', 'good day', 'excited', 'optimistic', 'win', 'improv', 'forward', 'calm'],
  procrastination: ['procrastinat', 'putting off', 'put it off', 'putting things off', 'avoid', 'lazy', 'keep delaying', 'never start', 'stalling'],
  perseverance: ['give up', 'giving up', 'quit', 'keep going', 'persist', 'consistent', 'streak', 'fall', 'start again', 'try again', 'keep holding'],
};

const THEME_VERSES: Record<Theme, string[]> = {
  Overwhelmed: ['Matthew 6:34', 'Psalm 55:22', '1 Peter 5:7', 'Psalm 94:19', 'Lamentations 3:22-23', 'Proverbs 15:22'],
  Exhausted: ['Isaiah 40:31', 'Galatians 6:9', 'Psalm 55:22', 'Matthew 6:34', 'Zechariah 4:10', 'Ecclesiastes 7:8'],
  Anxious: ['Matthew 6:34', '1 Peter 5:7', 'Psalm 94:19', '2 Timothy 1:7', 'Philippians 4:8', 'Isaiah 41:10', 'Psalm 37:5'],
  Scattered: ['Proverbs 21:5', 'Ecclesiastes 11:4', '1 Corinthians 14:40', 'Luke 16:10', 'Ephesians 5:15-16', 'Philippians 4:8'],
  Determined: ['Philippians 4:13', 'Colossians 3:23', 'Hebrews 12:1', 'Proverbs 21:5', 'Proverbs 16:3', 'Proverbs 13:4', 'Joshua 1:8', 'Deuteronomy 11:18'],
  Hopeful: ['Zechariah 4:10', 'Galatians 6:9', 'Lamentations 3:22-23', 'Proverbs 13:4', 'Proverbs 16:3', 'Psalm 37:5'],
  procrastination: ['Proverbs 22:13', 'Proverbs 6:6-8', 'Ecclesiastes 11:4', 'Proverbs 24:16', 'Luke 16:10', 'Ephesians 5:15-16'],
  perseverance: ['Proverbs 24:16', 'Galatians 6:9', 'Hebrews 12:1', 'Lamentations 3:22-23', 'Isaiah 41:10', 'Ecclesiastes 7:8', 'Joshua 1:8', 'Deuteronomy 11:18'],
};

export function diagnoseThemes(text: string, tone: ToneState): Theme[] {
  const lower = ` ${text.toLowerCase()} `;
  const themes = new Set<Theme>();
  if (tone !== 'Neutral' && tone in THEME_VERSES) themes.add(tone);
  for (const theme of Object.keys(THEME_KEYWORDS) as Theme[]) {
    if (theme === tone) continue;
    if (THEME_KEYWORDS[theme].some((kw) => lower.includes(kw))) themes.add(theme);
  }
  if (themes.size === 0) themes.add('perseverance');
  return [...themes];
}

/** The daily prescription: 10 verses matched to how the person is today. */
export function prescribeVerses(
  text: string,
  tone: ToneState,
  seedKey: string,
  dayIndex: number,
  count = 10,
): ScriptureVerse[] {
  const themes = diagnoseThemes(text, tone);
  const scored = VERSE_BANK.map((v, i) => {
    let score = 0;
    for (const theme of themes) {
      if (THEME_VERSES[theme].includes(v.ref)) score += theme === tone ? 3 : 1;
    }
    return { i, score };
  });
  const chosen = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, count)
    .map((s) => VERSE_BANK[s.i]);
  const start = (hashKey(seedKey) + dayIndex * 10) % VERSE_BANK.length;
  for (let k = 0; chosen.length < count; k++) {
    const v = VERSE_BANK[(start + k) % VERSE_BANK.length];
    if (!chosen.includes(v)) chosen.push(v);
  }
  return chosen;
}

export function verseForMoment(mode: GuidanceMode, dayIndex: number): ScriptureVerse {
  return VERSE_BANK[(hashKey(mode) + dayIndex * 7) % VERSE_BANK.length];
}

export function verseByRef(ref: string): ScriptureVerse | undefined {
  return VERSE_BANK.find((v) => v.ref === ref);
}

export function usesScripture(mode: GuidanceMode): boolean {
  return mode === 'jw' || mode === 'bible';
}

const BOOK_SLUGS: Record<string, string> = {
  Genesis: 'genesis',
  Deuteronomy: 'deuteronomy',
  Joshua: 'joshua',
  Psalms: 'psalms',
  'Psalm': 'psalms',
  Proverbs: 'proverbs',
  Ecclesiastes: 'ecclesiastes',
  Isaiah: 'isaiah',
  Jeremiah: 'jeremiah',
  Lamentations: 'lamentations',
  Micah: 'micah',
  Zechariah: 'zechariah',
  Matthew: 'matthew',
  Luke: 'luke',
  '1 Corinthians': '1co',
  '2 Corinthians': '2co',
  Galatians: 'galatians',
  Ephesians: 'ephesians',
  Philippians: 'philippians',
  Colossians: 'colossians',
  Hebrews: 'hebrews',
  '1 Peter': '1pe',
  '2 Peter': '2pe',
  '1 Timothy': '1ti',
  '2 Timothy': '2ti',
};

/** Deep link to the passage on jw.org's official NWT reader (link out, never embed). */
export function jwSearchUrl(term: string): string {
  return `https://www.jw.org/en/search/?q=${encodeURIComponent(term.trim()).replace(/%20/g, '+')}`;
}

export function jwOrgUrl(ref: string): string {
  const match = ref.match(/^((?:[1-3]\s)?[A-Za-z]+)\s(\d+):/);
  if (!match) return 'https://www.jw.org/en/library/bible/nwt/books/';
  const slug = BOOK_SLUGS[match[1]] ?? match[1].toLowerCase();
  return `https://www.jw.org/en/library/bible/nwt/books/${slug}/${match[2]}/`;
}

export function usesJwTips(mode: GuidanceMode): boolean {
  return mode === 'jw_tips' || mode === 'jw' || mode === 'bible';
}

function hashKey(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
}

/** Practical, non-scriptural encouragement inspired by JW principles. */
const JW_TIP_BANK: string[] = [
  'Start with prayer or a quiet moment, then touch the task for two minutes. Momentum follows action.',
  'Keep the evening simple: clothes laid out, one surface cleared, tomorrow\'s ONE Thing written down.',
  'Limit decisions tomorrow. Choose the night before so morning-you only has to move, not decide.',
  'Send one kind message today. Kingdom hall style: encourage someone, and you will feel steadier too.',
  'Do the task "decently and by arrangement": same spot, same time, same first step.',
  'Balance today: ministry or service to others first, then your own list. Generosity quiets restlessness.',
  'Write the worry on paper and give it a scheduled 10-minute slot. Contained worry shrinks.',
  'Perfection is not the standard; faithfulness is. Finish small and repeat.',
];

export function jwTipForMoment(dayIndex: number): string {
  return JW_TIP_BANK[(hashKey('tips') + dayIndex) % JW_TIP_BANK.length];
}

// ---------- Further reading on jw.org ----------
// One hand-picked official article per diagnosed theme, matched to the person's
// state. URLs are direct links to jw.org / Watchtower ONLINE LIBRARY pages
// (link out, never embed). Shown only in jw guidance mode.

export interface JwFurtherReading {
  title: string;
  source: string;
  url: string;
  description: string;
}

const JW_READING: Record<Theme, JwFurtherReading> = {
  Overwhelmed: {
    title: 'Rely on Jehovah God When Under Stress',
    source: 'Watchtower Study, June 2019',
    url: 'https://www.jw.org/en/library/magazines/watchtower-study-june-2019/rely-on-jehovah-god-under-stress',
    description:
      'Looks at how Jehovah helped Elijah when the pressure made him want to give up — including practical helps like sharing the load with a companion.',
  },
  Exhausted: {
    title: 'Burnout—Are You Next?',
    source: 'The Watchtower, 1995',
    url: 'https://wol.jw.org/en/wol/d/r1/lp-e/101995001',
    description:
      'Explains what burnout is, the warning signs to watch for, and balanced steps to recover your joy and energy instead of pushing until you drop.',
  },
  Anxious: {
    title: 'Keep Calm and Trust in Jehovah',
    source: 'Watchtower Study, January 2021',
    url: 'https://www.jw.org/en/library/magazines/watchtower-study-january-2021/Keep-Calm-and-Trust-in-Jehovah',
    description:
      'A calm, practical study on why no one enjoys feeling anxious, and how prayer, perspective and trust in Jehovah quiet a troubled heart.',
  },
  Scattered: {
    title: 'Are You Focusing on the Reward?',
    source: 'The Watchtower, 2004',
    url: 'https://wol.jw.org/en/wol/dsim/r1/lp-e/2004245',
    description:
      'About keeping a "simple eye" — singleness of purpose — so day-to-day distractions do not pull you off the one thing that matters most.',
  },
  Determined: {
    title: '"We Do Not Give Up"!',
    source: 'Watchtower Study, August 2019',
    url: 'https://www.jw.org/en/library/magazines/watchtower-study-august-2019/we-do-not-give-up',
    description:
      'Follows Paul’s determination to finish the race: staying focused on the goal, meeting challenges to endurance, and never giving up.',
  },
  Hopeful: {
    title: 'Jehovah Will Help You During Difficult Times',
    source: 'Watchtower Study, January 2024',
    url: 'https://www.jw.org/en/library/magazines/watchtower-study-january-2024/Jehovah-Will-Help-You-During-Difficult-Times',
    description:
      'A warm, hope-filled study on how Jehovah guards, comforts and strengthens his people when life is hard — good fuel for the progress you are making.',
  },
  procrastination: {
    title: 'Their Light Did Not Go Out',
    source: 'The Watchtower, 1995',
    url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995847',
    description:
      'Faithful men and women of Bible times faced setbacks and apparent failures too — yet they got up, kept moving, and their light did not go out.',
  },
  perseverance: {
    title: 'Do Not Let Your Faith Be Shipwrecked by Discouragement or Personalities',
    source: 'The Watchtower, 1975',
    url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1975606',
    description:
      'Names the waves of discouragement that make people slow down or quit, and shows how to stay afloat — starting with refreshing your mind on Jehovah’s promises.',
  },
};

/** Article matched to the top diagnosed theme from the person's own words. */
export function jwFurtherReadingFor(text: string, tone: ToneState): JwFurtherReading {
  const themes = diagnoseThemes(text, tone);
  return JW_READING[themes[0]];
}

// ---------- Life and Ministry Meeting Workbook links ----------
// Link out to the official workbook on jw.org (never embed). Issues are
// bi-monthly (Jan–Feb, Mar–Apr, …) and each week runs Monday–Sunday.

const WB_MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

export interface MeetingWorkbookInfo {
  issueLabel: string; // e.g. 'November–December 2026'
  weekLabel: string; // e.g. 'December 14–20'
  issueUrl: string;
  referencesUrl: string;
  indexUrl: string;
}

export function meetingWorkbookFor(date: Date): MeetingWorkbookInfo {
  const monday = new Date(date);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const startMonth = monday.getMonth() % 2 === 0 ? monday.getMonth() : monday.getMonth() - 1;
  const year = monday.getFullYear();
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const end = new Date(monday);
  end.setDate(end.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  return {
    issueLabel: `${cap(WB_MONTHS[startMonth])}–${cap(WB_MONTHS[startMonth + 1])} ${year}`,
    weekLabel: `${fmt(monday)}–${fmt(end)}`,
    issueUrl: `https://www.jw.org/en/library/jw-meeting-workbook/${WB_MONTHS[startMonth]}-${WB_MONTHS[startMonth + 1]}-${year}-mwb`,
    referencesUrl: `https://www.jw.org/en/library/jw-meeting-workbook/mwbr${String(year).slice(2)}${String(startMonth + 1).padStart(2, '0')}`,
    indexUrl: 'https://www.jw.org/en/library/jw-meeting-workbook/',
  };
}

// ---------- Daily text + Watchtower Study cover article ----------
// Link out only (never embed or copy). The day's text lives on Watchtower
// ONLINE LIBRARY; the study article for a given week lives in the issue
// published two months earlier.

export const DAILY_TEXT_URL = 'https://wol.jw.org/en/wol/h/r1/lp-e';

interface StudyArticle {
  title: string;
  summary: string;
}

// Verified week → article titles from jw.org issue pages. Weeks without a
// verified entry fall back to a plain issue link.
const STUDY_ARTICLES: Record<string, StudyArticle> = {
  '2026-11-09': {
    title: 'How to Develop "an Obedient Heart"',
    summary: 'A study on why an obedient heart is cultivated rather than automatic, and what it looks like in daily decisions and worship.',
  },
  '2026-11-16': {
    title: 'Sharing the Good News in "All the Languages of the Nations"',
    summary: 'About the worldwide preaching work — reaching people in their own language and heart, and how each congregation takes part.',
  },
  '2026-11-23': {
    title: "How the Priesthood Reveals Jehovah's Love",
    summary: 'Walks through how the arrangement of underpriests shows Jehovah\u2019s personal care for people today.',
  },
  '2026-11-30': {
    title: 'Guard Against "the Spirit of the World"',
    summary: 'Identifies the quiet attitudes of the world that creep in, and how to protect your heart and keep your worship clean.',
  },
  '2026-12-07': {
    title: 'Show Yourself Thankful—Why and How?',
    summary: 'Why gratitude to Jehovah is more than a feeling, with practical ways to show it in conduct, speech and worship.',
  },
  '2026-12-14': {
    title: 'Treasure Your Share in Modern-Day Miracles',
    summary: 'About the modern-day miracle of the global preaching work — and why your personal share in it, however small it feels, is worth treasuring.',
  },
  '2026-12-28': {
    title: 'Examine the Scriptures Daily',
    summary: 'The value of a daily text routine: how Jehovah makes it available in hundreds of languages and how to get the most from it each day.',
  },
};

export interface StudyWeekInfo {
  issueLabel: string; // e.g. 'October 2026'
  issueUrl: string;
  weekLabel: string; // e.g. 'December 14-20'
  article: StudyArticle | null;
}

export function studyArticleFor(date: Date): StudyWeekInfo {
  const monday = new Date(date);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const weekLabel = `${fmt(monday)}-${sunday.getMonth() !== monday.getMonth() ? fmt(sunday) : String(sunday.getDate())}`;

  // A study week is published in the issue two calendar months earlier.
  let issueMonth = monday.getMonth() - 2;
  let issueYear = monday.getFullYear();
  if (issueMonth < 0) {
    issueMonth += 12;
    issueYear -= 1;
  }
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const key = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;

  return {
    issueLabel: `${cap(WB_MONTHS[issueMonth])} ${issueYear}`,
    issueUrl: `https://www.jw.org/en/library/magazines/watchtower-study-${WB_MONTHS[issueMonth]}-${issueYear}`,
    weekLabel,
    article: STUDY_ARTICLES[key] ?? null,
  };
}

// ---------- Fruits of the spirit (Gal 5:22-23) + personal study ----------
// Verified jw.org study articles and book chapters for each fruit, plus a
// library search deep link as a catch-all (link out, never embed).

export const FRUITS_OF_THE_SPIRIT = [
  'Love',
  'Joy',
  'Peace',
  'Patience',
  'Kindness',
  'Goodness',
  'Faith',
  'Mildness',
  'Self-Control',
] as const;

export interface StudyLinkItem {
  title: string;
  source: string;
  url: string;
  description: string;
}

const FRUIT_STUDY: Record<string, { blurb: string; links: StudyLinkItem[] }> = {
  Love: {
    blurb: 'Love is the first fruit of the spirit — the identifying mark of true Christians and the motive for everything else.',
    links: [
      {
        title: '"He First Loved Us"',
        source: 'Draw Close to Jehovah, ch. 23',
        url: 'https://www.jw.org/en/library/books/draw-close/he-first-loved-us/',
        description: 'Chapter on how Jehovah showed love first, and what that means for the way we love others.',
      },
      {
        title: '"Go On Walking in Love"',
        source: 'Draw Close to Jehovah, ch. 30',
        url: 'https://www.jw.org/en/library/books/draw-close/go-on-walking-in-love/',
        description: 'Practical chapter on making love a daily walk rather than a feeling.',
      },
    ],
  },
  Joy: {
    blurb: 'Joy is a quality we acquire from God — deeper than happiness, and possible even in hard circumstances.',
    links: [
      {
        title: 'Joy—A Quality We Acquire From God',
        source: 'Watchtower Study, February 2018',
        url: 'https://www.jw.org/en/library/magazines/watchtower-study-february-2018/fruitage-of-the-spirit-joy',
        description: 'Study article on where joy comes from, how to protect it, and examples to imitate.',
      },
    ],
  },
  Peace: {
    blurb: 'Peace with God, with others and with yourself — a fruit that has to be pursued, not just wished for.',
    links: [
      {
        title: 'Peace—Doing Our Best to Pursue It',
        source: 'Watchtower Study, 2018 fruitage series',
        url: 'https://www.jw.org/en/library/magazines/watchtower-study-may-2018',
        description: 'Found in the May 2018 study issue alongside the other fruitage articles.',
      },
      {
        title: '"Those Who Promote Peace" — search the library',
        source: 'Watchtower ONLINE LIBRARY',
        url: 'https://wol.jw.org/en/wol/s/r1/lp-e?q=peace+fruitage+of+the+spirit&fc%5B%5D=w',
        description: 'Prepared search of the official library for articles on pursuing peace.',
      },
    ],
  },
  Patience: {
    blurb: 'Patience (long-suffering) is endurance with a purpose — the first quality love is said to have.',
    links: [
      {
        title: 'Patience—Endurance With a Purpose',
        source: 'Watchtower Study, August 2018',
        url: 'https://www.jw.org/en/library/magazines/watchtower-study-august-2018/fruitage-of-the-spirit-patience',
        description: 'What patience means, and how to develop it through prayer and trust in Jehovah’s timing.',
      },
    ],
  },
  Kindness: {
    blurb: 'Kindness shown to people regardless of what they can do in return reflects Jehovah’s own kindness.',
    links: [
      {
        title: 'Kindness — search the library',
        source: 'Watchtower ONLINE LIBRARY',
        url: 'https://wol.jw.org/en/wol/s/r1/lp-e?q=kindness+fruitage+of+the+spirit&fc%5B%5D=w',
        description: 'Prepared search of the official library for articles on cultivating kindness.',
      },
    ],
  },
  Goodness: {
    blurb: 'Goodness is love in action — doing good generously, even when nobody is watching.',
    links: [
      {
        title: 'Goodness—How Can You Cultivate It?',
        source: 'Watchtower ONLINE LIBRARY',
        url: 'https://wol.jw.org/en/wol/s/r1/lp-e?q=goodness+cultivate+fruitage&fc%5B%5D=w',
        description: 'Prepared search including the classic article on cultivating genuine goodness.',
      },
    ],
  },
  Faith: {
    blurb: 'Faith — sure, tested, and shown in works — keeps you walking with Jehovah when you cannot see the outcome yet.',
    links: [
      {
        title: 'Faith — search the library',
        source: 'Watchtower ONLINE LIBRARY',
        url: 'https://wol.jw.org/en/wol/s/r1/lp-e?q=faith+fruitage+of+the+spirit&fc%5B%5D=w',
        description: 'Prepared search of the official library for articles on strengthening faith.',
      },
    ],
  },
  Mildness: {
    blurb: 'Mildness (gentleness) endears us to others and pleases Jehovah — strength under control.',
    links: [
      {
        title: 'Mildness—How Does It Benefit Us?',
        source: 'Watchtower Study, May 2020',
        url: 'https://www.jw.org/en/library/magazines/watchtower-study-may-2020/Mildness%E2%80%8B-How-Does-It-Benefit-Us',
        description: 'Study article on why mildness matters and how to clothe yourself with it.',
      },
    ],
  },
  'Self-Control': {
    blurb: 'Self-control is the fruit at the end of the list — and the one a procrastination app knows the value of best.',
    links: [
      {
        title: 'Self-Control—Essential for Jehovah’s Approval',
        source: 'Watchtower Study, June 2020',
        url: 'https://www.jw.org/en/library/magazines/watchtower-study-june-2020/Self-Control-%E2%80%8BEssential-for-Jehovahs-Approval',
        description: 'Study article on why self-control is essential and how holy spirit helps you develop it.',
      },
    ],
  },
};

export function fruitStudyFor(fruit: string): { blurb: string; links: StudyLinkItem[] } | null {
  return FRUIT_STUDY[fruit] ?? null;
}

// ---------- Daily brief: spiritual progress commendation ----------

const FRUIT_SCRIPTURE: Record<string, { ref: string; line: string }> = {
  Love: { ref: '1 John 4:19', line: 'We love, because he first loved us.' },
  Joy: { ref: 'Proverbs 17:22', line: 'A joyful heart is good medicine.' },
  Peace: { ref: 'Philippians 4:7', line: 'The peace of God that surpasses all understanding will guard your hearts.' },
  Patience: { ref: 'Romans 12:12', line: 'Rejoice in the hope. Endure under tribulation. Persevere in prayer.' },
  Kindness: { ref: 'Ephesians 4:32', line: 'Become kind to one another, tenderly compassionate.' },
  Goodness: { ref: 'Galatians 6:10', line: 'Let us work what is good toward all.' },
  Faith: { ref: 'Hebrews 11:6', line: 'Without faith it is impossible to please God well.' },
  Mildness: { ref: 'Philippians 4:5', line: 'Let your mildness be evident to all men.' },
  'Self-Control': { ref: 'Proverbs 25:28', line: 'The one whose self-control is broken is like a city breached, without walls.' },
};

export function fruitScripture(fruit: string): { ref: string; line: string } | null {
  return FRUIT_SCRIPTURE[fruit] ?? null;
}

export interface SpiritualBrief {
  commendations: string[];
  encouragement: string;
  scripture: { ref: string; line: string } | null;
}

/** Commendation copy for the daily brief, from real spiritual activity only. */
export function spiritualBrief(state: {
  guidanceMode: string;
  spiritualGoals: { text: string; target: number; progress: number }[];
  fruitOfTheMonth: string | null;
  fruitReflections: Record<string, string>;
}): SpiritualBrief | null {
  if (state.guidanceMode !== 'jw') return null;

  const commendations: string[] = [];
  const active = state.spiritualGoals.filter((g) => g.progress > 0);
  const completed = state.spiritualGoals.filter((g) => g.progress >= g.target);
  if (completed.length > 0) {
    commendations.push(
      `You have reached ${completed.length === 1 ? 'a spiritual goal' : `${completed.length} spiritual goals`} this season — ${completed[0].text.toLowerCase()}. That is real cultivation, not intention.`,
    );
  }
  if (active.length > 0) {
    const g = active[0];
    commendations.push(
      `"${g.text}" is moving: ${g.progress} of ${g.target} check-ins so far. Each one is a step Jehovah notices.`,
    );
  }
  const fruit = state.fruitOfTheMonth;
  const reflection = fruit ? (state.fruitReflections[fruit] ?? '').trim() : '';
  if (fruit && reflection) {
    commendations.push(
      `You have been honestly reflecting on ${fruit.toLowerCase()} — that kind of self-examination is exactly how the spirit cultivates fruit.`,
    );
  } else if (fruit) {
    commendations.push(`You are deliberately working on ${fruit.toLowerCase()} this month. Purposeful, quiet effort — keep watering it.`);
  }

  if (commendations.length === 0) return null;

  const script = fruit ? fruitScripture(fruit) : null;
  const encouragement = script
    ? 'Progress in godly devotion is rarely loud, but it is real. "Let us not give up in doing what is fine, for in due time we will reap if we do not tire out." (Gal. 6:9) Keep going — Jehovah values your earnest effort.'
    : 'Progress in godly devotion is rarely loud, but it is real. Keep tending the small things — "the day of small beginnings" (Zech. 4:10) is where growth starts.';
  return { commendations, encouragement, scripture: script };
}

