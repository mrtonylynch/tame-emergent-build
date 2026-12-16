import type { TameState } from './types';
import { todayKey } from '../services/storage';

/** Has the user already earned today's streak credit (task done, rep logged, journal written, verses read)? */
export function bumpStreakIfNeeded(state: TameState, date: string): boolean {
  if (state.streak.lastActiveDate === date) return true;
  const hasFocus = state.focusSessions.some((s) => s.date === date);
  const hasTaskDone = state.tasks.some((t) => t.completed && t.completedAt === date);
  const hasJournal = state.journal.some((j) => j.date === date);
  const plan = state.plans[date];
  const hasVerses = !!plan?.versesRead;
  return hasFocus || hasTaskDone || hasJournal || hasVerses;
}

export function todayStamp(): string {
  return todayKey();
}
