import type {
  BatteryZone,
  GuidanceMode,
  MorningMood,
  ToneState,
  StallReason,
} from './types';

// ---------- Tone engine ----------

const TONE_KEYWORDS: Record<Exclude<ToneState, 'Neutral'>, string[]> = {
  // Stems, not whole words, so variants are caught: 'overwhelm' matches
  // overwhelmed/overwhelming, 'anxi' matches anxious/anxiety, etc.
  Overwhelmed: [
    'overwhelm', 'too much', 'too many', 'drown', 'behind', 'everything', 'pile',
    'can\'t keep up', 'swamped', 'spinning', 'chaos', 'mess', 'buried', 'so many',
    'pressure', 'heavy',
  ],
  Exhausted: [
    'exhaust', 'tired', 'drain', 'no energy', 'burned out', 'burnt out',
    'burnout', 'sleep', 'worn out', 'empty', 'numb', 'fatigue', 'weary',
    'wrecked', 'spent', 'no strength', 'dragging',
  ],
  Anxious: [
    'anxi', 'worry', 'worried', 'scared', 'afraid', 'panic', 'nervous', 'dread',
    'what if', 'fear', 'stress', 'on edge', 'uneasy', 'restless', 'troubled',
  ],
  Scattered: [
    'scatter', 'distract', 'all over', 'unfocused', 'can\'t focus', 'stuck',
    'jumping', 'start', 'never finish', 'half done', 'everywhere', 'foggy',
  ],
  Determined: [
    'determin', 'ready', 'do this', 'committed', 'push',
    'discipline', 'today i', 'going to', 'must', 'no excuses', 'motivated',
    'locked in',
  ],
  Hopeful: [
    'hope', 'better', 'progress', 'proud', 'grateful', 'good day',
    'excited', 'optimistic', 'win', 'improv', 'forward', 'calm', 'thankful',
    'blessed', 'encouraged',
  ],
};

const TONE_ORDER: Exclude<ToneState, 'Neutral'>[] = [
  'Exhausted',
  'Overwhelmed',
  'Anxious',
  'Scattered',
  'Determined',
  'Hopeful',
];

export function analyzeTone(text: string): ToneState {
  const lower = ` ${text.toLowerCase()} `;
  let best: ToneState = 'Neutral';
  let bestScore = 0;
  for (const tone of TONE_ORDER) {
    let score = 0;
    for (const kw of TONE_KEYWORDS[tone]) {
      if (lower.includes(kw)) score += kw.length; // longer phrase = stronger signal
    }
    if (score > bestScore) {
      bestScore = score;
      best = tone;
    }
  }
  return best;
}

// ---------- Coaching copy per tone ----------

export interface CoachingCopy {
  headline: string;
  encouragement: string;
  taskIntensity: 'micro' | 'standard' | 'gentle';
  reps: string;
}

const COACHING: Record<ToneState, CoachingCopy> = {
  Overwhelmed: {
    headline: 'We shrink the list, not you.',
    encouragement:
      'There is a lot in your head right now. You do not have to hold it all today. One small piece is enough.',
    taskIntensity: 'micro',
    reps: 'Every 2-minute step you take counts double today.',
  },
  Exhausted: {
    headline: 'Rest is part of the work.',
    encouragement:
      'Low battery is information, not failure. We will pick tasks that fit the energy you actually have.',
    taskIntensity: 'micro',
    reps: 'Showing up while tired is its own kind of resistance rep.',
  },
  Anxious: {
    headline: 'Let\'s make the day small and safe.',
    encouragement:
      'Worry narrows everything. We will pick one clear, concrete step so your mind has less to juggle.',
    taskIntensity: 'gentle',
    reps: 'Naming the worry by pressing help instead of quitting — that is a rep.',
  },
  Scattered: {
    headline: 'One tab for your brain today.',
    encouragement:
      'Your attention is pulled in many directions. The ONE Thing is your anchor; everything else is Bonus.',
    taskIntensity: 'standard',
    reps: 'Every return to the ONE Thing is a rep for your focus muscle.',
  },
  Determined: {
    headline: 'Channel it into one domino.',
    encouragement:
      'Great energy today. Aim it at the single task that makes everything else easier, then bank the win.',
    taskIntensity: 'standard',
    reps: 'Momentum mode: protect the streak with a real block of focus time.',
  },
  Hopeful: {
    headline: 'Ride the wave, gently.',
    encouragement:
      'Good days are building days. Do the meaningful thing now while the door is open.',
    taskIntensity: 'standard',
    reps: 'Add one extra resistance rep while you feel strong.',
  },
  Neutral: {
    headline: 'A steady day works too.',
    encouragement:
      'You do not need to feel great to make progress. Pick the ONE Thing and give it one honest block.',
    taskIntensity: 'standard',
    reps: 'Neutral days build the quietest streaks.',
  },
};

export function coachingFor(tone: ToneState): CoachingCopy {
  return COACHING[tone] ?? COACHING.Neutral;
}

export const MOOD_TONE: Record<MorningMood, ToneState> = {
  Heavy: 'Overwhelmed',
  Anxious: 'Anxious',
  Foggy: 'Scattered',
  Steady: 'Neutral',
  Determined: 'Determined',
};

const KNOWN_TONES = new Set(Object.keys(COACHING));

// Repairs tones saved as raw mood words (or anything unknown).
export function normalizeTone(tone: string | undefined): ToneState {
  if (tone && KNOWN_TONES.has(tone)) return tone as ToneState;
  return MOOD_TONE[tone as MorningMood] ?? 'Neutral';
}

// ---------- Battery ----------

export function batteryZone(level: number): BatteryZone {
  if (level <= 4) return 'survival';
  if (level <= 7) return 'steady';
  return 'momentum';
}

export function batteryZoneCopy(zone: BatteryZone): {
  title: string;
  detail: string;
  blockLabel: string;
} {
  switch (zone) {
    case 'survival':
      return {
        title: 'Survival Mode',
        detail: 'Everything shrinks to 2–5 minute micro-steps. That is the assignment, not a compromise.',
        blockLabel: '2–5 min micro-steps',
      };
    case 'steady':
      return {
        title: 'Steady Motion',
        detail: 'Standard 15–20 minute blocks. Enough to move, not enough to dread.',
        blockLabel: '15–20 min blocks',
      };
    case 'momentum':
      return {
        title: 'Momentum Mode',
        detail: 'Deeper work and declutter blocks are unlocked today. Use them on the ONE Thing.',
        blockLabel: '25–45 min deep blocks',
      };
  }
}

// ---------- Recovery copy per guidance mode ----------

export interface RecoveryFlavor {
  label: string;
  body: string;
}

export function recoveryResetCopy(
  mode: GuidanceMode,
  dayIndex: number,
  microWin: string,
): RecoveryFlavor {
  if (mode === 'jw' || mode === 'bible') {
    const refs = [
      { ref: 'Proverbs 24:16', line: 'The righteous one may fall seven times, and he will get up again.' },
      { ref: 'Lamentations 3:23', line: 'His mercies are new each morning. So is this moment.' },
      { ref: 'Isaiah 41:10', line: 'Do not be afraid, for I am with you. Right here, right now.' },
    ];
    const pick = refs[dayIndex % refs.length];
    return {
      label: `Scripture anchor — ${pick.ref}`,
      body: `${pick.line} Your reset for right now: ${microWin}`,
    };
  }
  if (mode === 'jw_tips') {
    const tips = [
      'Reset with modesty, not guilt: a two-minute step is a faithful use of this moment.',
      'Start again quietly, without rehearsing the setback. Effort now counts.',
    ];
    return {
      label: 'Practical reset',
      body: `${tips[dayIndex % tips.length]} Your reset: ${microWin}`,
    };
  }
  const science = [
    'Behavioral science calls this a "fresh start" — resets lower the cost of restarting more than motivation does.',
    'Procrastination is an emotion-regulation problem, not a character flaw. Shrinking the task regulates the emotion.',
    'The 2-minute rule from Atomic Habits: make starting so easy it feels silly not to.',
  ];
  return {
    label: 'Behavioral science prompt',
    body: `${science[dayIndex % science.length]} Your reset: ${microWin}`,
  };
}

export function stallReasonCopy(reason: StallReason): { label: string; advice: string; quote?: string } {
  switch (reason) {
    case 'exhaustion':
      return {
        label: 'Exhaustion',
        advice: 'Low energy is data. Today we use micro-steps, and rest counts as a legitimate plan.',
        quote:
          '"You do not rise to the level of your goals; you fall to the level of your systems." — James Clear, Atomic Habits',
      };
    case 'task_too_big':
      return {
        label: 'Task too big / unclear',
        advice: 'The task needs a smaller first move. We will rewrite it as one visible 2-minute step.',
        quote:
          '"What is the ONE Thing I can do such that by doing it everything else will be easier or unnecessary?" — Gary Keller, The ONE Thing',
      };
    case 'visual_overwhelm':
      return {
        label: 'Visual overwhelm',
        advice: 'Too much in view competes for your attention. Triage the clutter, then return to one thing.',
        quote:
          '"We don\'t need more time — we need fewer, better commitments." — Gary Keller, The ONE Thing',
      };
    case 'perfectionism':
      return {
        label: 'Perfectionism',
        advice: 'Resistance loves "not ready yet". The goal is a finished draft, not a perfect one.',
        quote:
          '"If you\'re in paradise yet still dissatisfied, the problem isn\'t your circumstances — it\'s your expectations." — Richard Rohr, Falling Upward',
      };
  }
}
