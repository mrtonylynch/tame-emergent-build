import type { TameState, Task, Milestone } from '../lib/types';
import { defaultResetRhythm } from '../lib/rhythm';
import { normalizeTone } from '../lib/coaching';
import { persistTexts, vaultEnabled, disableVault } from '../lib/vault';
import type { HabitCheck } from '../lib/types';

const STORAGE_KEY = 'tame:v1';
const LEGACY_STORAGE_KEY = 'mychanges:v1';
const STATE_VERSION = 1;

export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isoWeekKey(d: Date = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function emptyState(): TameState {
  return {
    version: STATE_VERSION,
    onboardingComplete: false,
    demoProfile: false,
    guidanceMode: 'secular',
    layout: 'scoreboard',
    palette: 'sand',
    appearance: 'system',
    onboarding: {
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
    },
    journal: [],
    tasks: [],
    milestones: [],
    focusSessions: [],
    stalls: [],
    reading: [],
    plans: {},
    bookShelf: null,
    bookShelfHistory: [],
    briefShown: {},
    dayReviews: {},
    resetRhythm: defaultResetRhythm(),
    resetReviews: {},
    moodCheckIns: {},
    habitChecks: {},
    verseSource: 'today',
    weekReadings: {},
    personalPortion: null,
    streak: { lastActiveDate: null, current: 0, best: 0, totalDays: 0 },
    doneWins: [],
    personalAnchor: null,
    scriptureStreak: 0,
    scriptureStreakLastDate: null,
    studyLinks: [],
    spiritualGoals: [],
    fruitOfTheMonth: null,
    fruitReflections: {},
  };
}

/** Serializable snapshot; swap this module for a Supabase client later. */
export function loadState(): TameState {
  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // One-time handoff: carry data saved under the pre-rebrand key into
      // the new one so nobody loses tasks, journal, or streaks.
      const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        window.localStorage.setItem(STORAGE_KEY, legacy);
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
        raw = legacy;
      }
    }
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<TameState>;
    const state: TameState = { ...emptyState(), ...parsed };
    // Saved before the reset rhythm existed: fill in the default schedule
    // rather than leaving an undefined value behind.
    if (!state.resetRhythm) state.resetRhythm = defaultResetRhythm();
    if (!state.resetReviews) state.resetReviews = {};
    if (!state.moodCheckIns) state.moodCheckIns = {};
    state.journal = (state.journal ?? []).map((j) => ({ ...j, tone: normalizeTone(j.tone) }));
    if (!state.habitChecks) state.habitChecks = {};
    if (!state.verseSource) state.verseSource = 'today';
    if (!state.weekReadings) state.weekReadings = {};
    if (state.personalPortion === undefined) state.personalPortion = null;
    const EMPTY_HABIT: HabitCheck = { overate: null, overdrank: null, exercised: null };
    for (const k of Object.keys(state.habitChecks)) {
      state.habitChecks[k] = { ...EMPTY_HABIT, ...state.habitChecks[k] };
    }
    if (state.appearance !== 'light' && state.appearance !== 'dark' && state.appearance !== 'system') {
      state.appearance = 'system';
    }
    if (state.streak && typeof state.streak.totalDays !== 'number') {
      state.streak = { ...state.streak, totalDays: 0 };
    }
    // Drop a saved shelf from before the Blinkist links existed so it is
    // regenerated with them on first render.
    if (state.bookShelf && state.bookShelf.books.some((b) => !b.blinkistUrl)) {
      state.bookShelf = null;
    }
    return state;
  } catch {
    return emptyState();
  }
}

export function saveState(state: TameState): void {
  try {
    if (vaultEnabled()) {
      persistTexts(state.journal);
      const sealedState = { ...state, journal: state.journal.map((j) => ({ ...j, text: '' })) };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sealedState));
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage full or unavailable: app keeps working in-memory
  }
}

export function clearState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    disableVault();
  } catch {
    // noop
  }
}

export function planFor(state: TameState, date: string) {
  return (
    state.plans[date] ?? {
      date,
      batteryLevel: 5,
      mustDoIds: [],
      oneThingId: null,
      versesRead: false,
      spotlightId: null,
    }
  );
}

export function yesterdayKey(d: Date = new Date()): string {
  return todayKey(new Date(d.getTime() - 86400000));
}

export function todaysJournal(state: TameState, date: string) {
  return state.journal.find((j) => j.date === date) ?? null;
}

export function openTasks(state: TameState): Task[] {
  return state.tasks.filter((t) => !t.completed);
}

export function completedToday(state: TameState, date: string): Task[] {
  return state.tasks.filter((t) => t.completed && t.completedAt === date);
}

export function focusMinutesOn(state: TameState, date: string): number {
  return state.focusSessions
    .filter((s) => s.date === date)
    .reduce((sum, s) => sum + s.minutes, 0);
}

export function resistanceRepsAll(state: TameState): number {
  return state.milestones
    .filter((m) => m.type === 'resistance')
    .reduce((sum, m) => sum + m.progress, 0);
}

export function outcomeProgress(m: Milestone): number {
  if (m.target <= 0) return 0;
  return Math.min(1, m.progress / m.target);
}
