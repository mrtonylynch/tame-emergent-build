import type { ResetRhythm } from './types';

export function defaultResetRhythm(): ResetRhythm {
  return {
    frequency: 'weekly',
    dayOfWeek: 0, // Sunday — the gentle fallback, always changeable
    dayOfMonth: 0, // last day of the month
    monthOfYear: 12,
    dayOfYear: 31,
    customDays: 14,
    paused: false,
    lastCompleted: null,
  };
}

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function atMidnight(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}

function lastDayOfMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

/** Next reset date strictly after `from`. Returns null for 'never'. */
export function nextResetDate(
  rhythm: ResetRhythm,
  from: Date = new Date(),
): Date | null {
  if (rhythm.frequency === 'never' || rhythm.paused) return null;
  const today = atMidnight(from);
  if (rhythm.frequency === 'weekly') {
    const delta = (rhythm.dayOfWeek - today.getDay() + 7) % 7;
    return delta === 0 ? today : addDays(today, delta);
  }
  if (rhythm.frequency === 'monthly') {
    const y = today.getFullYear();
    const m = today.getMonth();
    const target = rhythm.dayOfMonth === 0 ? lastDayOfMonth(y, m) : rhythm.dayOfMonth;
    const candidate = new Date(y, m, Math.min(target, lastDayOfMonth(y, m)));
    return candidate >= today ? candidate : new Date(y, m + 1, Math.min(rhythm.dayOfMonth || lastDayOfMonth(y, m + 1), lastDayOfMonth(y, m + 1)));
  }
  if (rhythm.frequency === 'yearly') {
    const y = today.getFullYear();
    const m = rhythm.monthOfYear - 1;
    const target = new Date(y, m, Math.min(rhythm.dayOfYear, lastDayOfMonth(y, m)));
    return target >= today ? target : new Date(y + 1, m, Math.min(rhythm.dayOfYear, lastDayOfMonth(y + 1, m)));
  }
  // custom
  const days = Math.max(1, rhythm.customDays);
  if (!rhythm.lastCompleted) return today;
  const last = new Date(`${rhythm.lastCompleted}T12:00:00`);
  let next = addDays(atMidnight(last), days);
  while (next < today) next = addDays(next, days);
  return next;
}

/** Is the rhythm due today (or overdue since the last completed one)? */
export function rhythmDue(rhythm: ResetRhythm, todayKeyStr: string): boolean {
  const next = nextResetDate(rhythm);
  if (!next) return false;
  const nextKey = dateKey(next);
  // Due once the scheduled day arrives, until it is completed. Never skip
  // ahead — an unopened review waits calmly, no guilt.
  return todayKeyStr >= nextKey;
}

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Human description, e.g. "Every Sunday" or "Every 2 weeks" / "Paused". */
export function describeRhythm(rhythm: ResetRhythm): string {
  if (rhythm.paused) return 'Paused';
  switch (rhythm.frequency) {
    case 'weekly': {
      const day = DAY_NAMES[rhythm.dayOfWeek];
      return rhythm.dayOfWeek === 0 ? `Every ${day}` : `Every ${day}`;
    }
    case 'monthly':
      return rhythm.dayOfMonth === 0
        ? 'On the last day of each month'
        : `On day ${rhythm.dayOfMonth} of each month`;
    case 'yearly':
      return `Every ${MONTH_NAMES[rhythm.monthOfYear - 1]} ${rhythm.dayOfYear}`;
    case 'never':
      return 'No scheduled reviews';
    case 'custom':
      return `Every ${rhythm.customDays} days`;
  }
}

export { DAY_NAMES, MONTH_NAMES };
