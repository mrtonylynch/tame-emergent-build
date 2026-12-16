import type { GuidanceMode, OnboardingAnswers } from './types';

export interface SampleProfile {
  id: string;
  label: string;
  blurb: string;
  mode: GuidanceMode;
  answers: OnboardingAnswers;
}

const base: OnboardingAnswers = {
  whereInLife: '',
  whyApp: '',
  jwAnswer: null,
  bibleAnswer: null,
  jwTipsAnswer: null,
  stuck: '',
  selfView: '',
  habits: '',
  fires: '',
  goals: '',
};

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: 'overwhelmed-parent',
    label: 'Overwhelmed at home',
    blurb: 'Parent, drowning in mess and behind on everything',
    mode: 'jw',
    answers: {
      ...base,
      jwAnswer: 'yes',
      bibleAnswer: null,
      jwTipsAnswer: null,
      whereInLife:
        'Work full time and raise two kids, and the house is a constant mess. Everything is piling up — bills, laundry, school forms. I feel like I am drowning and can never keep up. There is just too much.',
      whyApp:
        'I keep putting things off until they become crises, and the overwhelm makes me freeze. I want to stop dropping everything and feel on top of normal life again.',
      stuck: 'Housework, paperwork, and feeling buried before the day even starts',
      selfView: 'Someone who used to cope, now always behind',
      habits: 'Staying up too late, avoiding the mail pile, scrolling instead of starting',
      fires: 'Overdue water bill, kitchen overflowing with dishes, school permission slip due',
      goals: 'A calm, tidy home evenings and weekends, and no more last-minute panics',
    },
  },
  {
    id: 'burnout',
    label: 'Burned out at work',
    blurb: 'Exhausted, drained, running on empty',
    mode: 'bible',
    answers: {
      ...base,
      jwAnswer: 'no',
      bibleAnswer: 'yes',
      jwTipsAnswer: null,
      whereInLife:
        'I am completely burned out at work. I am exhausted and drained all the time — no energy in the evenings, tired when I wake up. I feel numb about a job I used to care about.',
      whyApp:
        'I believe small daily wins might help me rebuild, because I have nothing left for big pushes. I need something gentle that works with the little energy I have.',
      stuck: 'Work projects I keep delaying because I am worn out',
      selfView: 'Reliable person running on an empty tank',
      habits: 'Skipping lunch, lying awake rehearsing tomorrow, too tired to exercise',
      fires: 'A report two weeks overdue, an unanswered manager email, ignored burnout signs',
      goals: 'Sustainable pace, energy left for family and worship after work',
    },
  },
  {
    id: 'anxious-starter',
    label: 'Anxious and stuck at the start',
    blurb: 'Worried, scared of failing, avoids beginning',
    mode: 'jw',
    answers: {
      ...base,
      jwAnswer: 'yes',
      bibleAnswer: null,
      jwTipsAnswer: null,
      whereInLife:
        'I am anxious most of the time. I worry about money and about failing at anything new. The fear of doing it wrong is exactly what stops me from starting — what if I mess it up?',
      whyApp:
        'I think if something could shrink tasks down and quiet the dread, I might actually begin instead of freezing. I want help getting past the fear of starting.',
      stuck: 'Starting anything — the anxiety hits right before I begin',
      selfView: 'Capable once moving, but the start feels impossible',
      habits: 'Re-reading instructions repeatedly, delaying calls, catastrophising outcomes',
      fires: 'An insurance call I keep avoiding, a credit card statement unopened for weeks',
      goals: 'Make the anxious call, send the email, take the small step the same day it appears',
    },
  },
  {
    id: 'scattered-creative',
    label: 'Scattered and distracted',
    blurb: 'Starts everything, finishes nothing',
    mode: 'jw_tips',
    answers: {
      ...base,
      jwAnswer: 'no',
      bibleAnswer: 'no',
      jwTipsAnswer: 'yes',
      whereInLife:
        'My mind is all over the place. I am scattered and distracted — I have four half-done projects and a dozen browser tabs, literally and figuratively. I can never finish what I start.',
      whyApp:
        'I want something to force one thing at a time. If this app helps me pick a single focus and stick with it, that alone would change my life.',
      stuck: 'Half-finished projects everywhere; I jump to whatever is newest',
      selfView: 'Full of ideas, short on follow-through',
      habits: 'Phone scrolling between tasks, opening new projects before closing old ones',
      fires: 'A client invoice unpaid for a month, a half-painted spare room',
      goals: 'Finish one project fully before starting the next, and feel the difference',
    },
  },
  {
    id: 'determined-restart',
    label: 'Determined fresh start',
    blurb: 'Motivated now, wants structure to keep it',
    mode: 'secular',
    answers: {
      ...base,
      jwAnswer: 'no',
      bibleAnswer: 'no',
      jwTipsAnswer: 'no',
      whereInLife:
        'I am in a season of change and I am determined. I am ready and committed this time — no excuses. I have started again after falling off, and I am going to keep going.',
      whyApp:
        'I know motivation fades, so I want structure: streaks, reps, and a system that keeps me disciplined after the excitement wears off.',
      stuck: 'Nothing right now — I want to protect this momentum',
      selfView: 'Back on the wagon and serious about staying on it',
      habits: 'Morning routine going well; evening routine still inconsistent',
      fires: 'Renew gym plan, finish online course module before it expires',
      goals: 'Ninety consistent days, then a full year — trackable, honest progress',
    },
  },
];
