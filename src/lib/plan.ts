import type {
  GuidanceMode,
  Milestone,
  OnboardingAnswers,
  Task,
  BookRecommendation,
  ToneState,
} from './types';
import { uid } from '../services/storage';

// ---------- Plan generation from onboarding answers ----------

interface ParsedArea {
  area: string;
  seed: string;
}

function splitAreas(answers: OnboardingAnswers): ParsedArea[] {
  const raw = [answers.habits, answers.fires, answers.stuck]
    .join('; ')
    .split(/[,;\n]| and /i)
    .map((s) => s.trim())
    .filter((s) => s.length > 2 && s.length < 80);
  const seen = new Set<string>();
  const out: ParsedArea[] = [];
  for (const s of raw.slice(0, 6)) {
    const key = s.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ area: s.charAt(0).toUpperCase() + s.slice(1), seed: s });
  }
  if (out.length === 0) out.push({ area: 'Forward motion', seed: 'getting unstuck' });
  return out;
}

const MICRO_TEMPLATES: ((
  area: string,
  seed: string,
) => { text: string; micro: string; minutes: number })[] = [
  (a) => ({ text: `Write down the very next physical action for "${a}"`, micro: 'Write one sentence describing the next step', minutes: 5 }),
  (a) => ({ text: `Do a 5-minute starter push on "${a}"`, micro: 'Touch "${a}" for 2 minutes — no quality bar', minutes: 5 }),
  (a) => ({ text: `Clear one visible surface or folder related to "${a}"`, micro: 'Remove or file 3 items, nothing more', minutes: 10 }),
  (a) => ({ text: `Identify the smallest deliverable for "${a}"`, micro: 'Name it in one line and set it as tomorrow\'s ONE Thing candidate', minutes: 5 }),
  (a) => ({ text: `Schedule a realistic block for "${a}" this week`, micro: 'Put a 20-minute block on the calendar and title it', minutes: 5 }),
  (a) => ({ text: `Ask for or review one piece of input on "${a}"`, micro: 'Send one short message requesting clarity or help', minutes: 10 }),
  (a) => ({ text: `Do a 15-minute focused block on "${a}"`, micro: 'Start the 5-minute header timer and simply begin', minutes: 15 }),
  (a) => ({ text: `Declutter tools or notes for "${a}" so starting is easier`, micro: 'Lay out exactly what tomorrow\'s start needs', minutes: 15 }),
];

export function generateInitialPlan(
  answers: OnboardingAnswers,
  mode: GuidanceMode,
): { tasks: Task[]; milestones: Milestone[] } {
  const areas = splitAreas(answers);
  const tasks: Task[] = [];
  let tIdx = 0;
  areas.forEach(({ area }) => {
    const picks = [tIdx % MICRO_TEMPLATES.length, (tIdx + 3) % MICRO_TEMPLATES.length];
    picks.forEach((p) => {
      const tpl = MICRO_TEMPLATES[p](area, area.toLowerCase());
      tasks.push({
        id: uid(),
        text: tpl.text,
        createdAt: new Date().toISOString(),
        completed: false,
        completedAt: null,
        area,
        microTask: tpl.micro,
        minutes: tpl.minutes,
      });
    });
    tIdx += 2;
  });

  const milestones: Milestone[] = [];
  areas.slice(0, 4).forEach(({ area }) => {
    milestones.push({
      id: uid(),
      goal: area,
      type: 'outcome',
      label: `Complete 5 starter tasks in "${area}"`,
      target: 5,
      progress: 0,
      createdAt: new Date().toISOString(),
    });
    milestones.push({
      id: uid(),
      goal: area,
      type: 'resistance',
      label: `Push through Resistance 3 times on "${area}"`,
      target: 3,
      progress: 0,
      createdAt: new Date().toISOString(),
    });
  });

  // Foundational rep milestone so the counter exists from day one.
  milestones.push({
    id: uid(),
    goal: 'Anti-procrastination practice',
    type: 'resistance',
    label: 'Log 7 resistance reps (any area)',
    target: 7,
    progress: 0,
    createdAt: new Date().toISOString(),
  });

  return { tasks, milestones };
}

// ---------- Weekly book shelf ----------
// Rule: this shelf is strictly secular. No devotionals, no religious authors
// writing as religious voices, no spiritually-framed titles — practical,
// behavioral-science and psychology books only, for every guidance mode.

interface BookSeed {
  title: string;
  author: string;
  blurb: (mode: GuidanceMode) => string;
  tags: string[];
  blinkist: string; // slug on blinkist.com/books/{slug}
}

const BOOKS: BookSeed[] = [
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    blurb: () =>
      'Gives you the 2-minute rule and identity-based habits, which map directly onto the micro-wins you are logging. Ideal when tasks keep feeling bigger than they are.',
    tags: ['habits', 'scattered', 'task_too_big'],
    blinkist: 'atomic-habits-en',
  },
  {
    title: 'The War of Art',
    author: 'Steven Pressfield',
    blurb: () =>
      'Names the invisible force — Resistance — that stops you at the moment of starting. Reading it makes the "I Failed - Help" data feel like a fight you can actually win.',
    tags: ['procrastination', 'perfectionism', 'determined'],
    blinkist: 'the-war-of-art-en',
  },
  {
    title: 'The ONE Thing',
    author: 'Gary Keller & Jay Papasan',
    blurb: () =>
      'The source of your daily "lead domino" question: what single task makes everything else easier or unnecessary? Perfect for scattered weeks with too many open fronts.',
    tags: ['scattered', 'focus', 'overwhelmed'],
    blinkist: 'the-one-thing-en',
  },
  {
    title: 'How to Keep House While Drowning',
    author: 'KC Davis',
    blurb: () =>
      'Compassionate, shame-free care tasks for people whose energy is low. Pairs with Survival Mode battery days better than any other book on the shelf.',
    tags: ['exhausted', 'overwhelmed', 'clutter'],
    blinkist: 'how-to-keep-house-while-drowning-en',
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    blurb: () =>
      'Turns your focus timer into a philosophy: blocks of undistracted attention are the new valuable skill. Best used when your focus streak is climbing.',
    tags: ['focus', 'momentum', 'determined'],
    blinkist: 'deep-work-en',
  },
  {
    title: 'Feel-Good Productivity',
    author: 'Ali Abdaal',
    blurb: () =>
      'Argues playfulness and positivity — not discipline — drive sustainable output. A kind companion when your journal entries read heavy or anxious.',
    tags: ['anxious', 'hopeful', 'burnout'],
    blinkist: 'feel-good-productivity-en',
  },
  {
    title: 'Four Thousand Weeks',
    author: 'Oliver Burkeman',
    blurb: () =>
      'Reframes finitude so you can choose three Must-Dos without guilt about the Bonus list. Strong medicine for perfectionism and FOMO.',
    tags: ['perfectionism', 'overwhelmed', 'anxious'],
    blinkist: 'four-thousand-weeks-en',
  },
  {
    title: 'Tiny Beautiful Things',
    author: 'Cheryl Strayed',
    blurb: () =>
      'Warm, honest letters about starting over and self-forgiveness — the exact tone the recovery engine tries to strike on hard days.',
    tags: ['self_view', 'exhausted', 'hopeful'],
    blinkist: 'tiny-beautiful-things-en',
  },
  {
    title: 'The 5-Minute Journal Method',
    author: 'Alexandra Wells',
    blurb: () =>
      'A structured five-minute reflection practice that your daily "What\'s on my mind today?" card extends. Good anchor when entries feel rambling.',
    tags: ['journal', 'scattered', 'hopeful'],
    blinkist: 'the-5-minute-journal-method-en',
  },
];

export interface BookContext {
  mode: GuidanceMode;
  tone: ToneState;
  themes: string[]; // diagnosed from today's journal text, e.g. 'procrastination', 'Anxious'
  stallReasons: string[]; // recent stall reason keys
  weekIndex: number; // rotate every 7 days
}

export function pickWeeklyBooks(ctx: BookContext): BookRecommendation[] {
  const signals = new Set<string>([
    ctx.tone.toLowerCase(),
    ...ctx.themes.map((t) => t.toLowerCase()),
    ...ctx.stallReasons,
  ]);
  const scored = BOOKS.map((b, i) => {
    const tagHits = b.tags.filter((t) => signals.has(t)).length;
    // deterministic rotation offset so each week differs even with the same signals
    const rotation = (i + ctx.weekIndex * 3) % BOOKS.length;
    return { b, score: tagHits, rotation };
  });
  scored.sort(
    (a, z) => z.score - a.score || a.rotation - z.rotation,
  );
  return scored.slice(0, 3).map(({ b }) => ({
    title: b.title,
    author: b.author,
    why: b.blurb(ctx.mode),
    blinkistUrl: `https://www.blinkist.com/books/${b.blinkist}`,
  }));
}

export function previewNextBooks(ctx: BookContext): BookRecommendation[] {
  return pickWeeklyBooks({ ...ctx, weekIndex: ctx.weekIndex + 1 });
}
