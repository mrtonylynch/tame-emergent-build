import { Flame, Salad, Wine } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { jwOrgUrl } from '../lib/scripture';
import { yesterdayKey } from '../services/storage';
import type { HabitCheck } from '../lib/types';

const LUKE_REF = 'Luke 21:34';

const QUESTIONS: {
  key: keyof Pick<HabitCheck, 'overate' | 'overdrank' | 'exercised'>;
  label: string;
  icon: typeof Salad;
  yesIsGood: boolean;
}[] = [
  { key: 'overate', label: 'Did I overeat today?', icon: Salad, yesIsGood: false },
  { key: 'overdrank', label: 'Did I overdrink today?', icon: Wine, yesIsGood: false },
  { key: 'exercised', label: 'Did I exercise today?', icon: Flame, yesIsGood: true },
];

/** JW-only daily self-examination, framed as noticing — never scoring. */
export function HabitKillerCard({ today }: { today: string }) {
  const { state, setHabitCheck } = useApp();
  const check: HabitCheck =
    state.habitChecks[today] ?? { overate: null, overdrank: null, exercised: null };
  const yesterday = state.habitChecks[yesterdayKey(new Date(`${today}T12:00:00`))];

  const set = (key: typeof QUESTIONS[number]['key'], value: boolean) =>
    setHabitCheck(today, { [key]: value });

  return (
    <div className="animate-fade-up rounded-2xl border border-clay-200 bg-clay-50/50 p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-clay-700">
        Habit Killer — hearts weighed down
      </p>
      <p className="mt-1.5 font-serif text-sm italic leading-relaxed text-ink">
        “{LUKE_REF} — the hearts of people become weighed down with overeating and
        heavy drinking and anxieties of life.”{' '}
        <a
          href={jwOrgUrl(LUKE_REF)}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-sage-600 hover:text-sage-800"
        >
          Read on jw.org
        </a>
      </p>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        Jesus warned that habits can quietly weigh a heart down. Noticing them —
        honestly, without judgment — is how they lose their grip. These answers
        are private, kept on your device, with no streaks and no scores.
      </p>

      <div className="mt-4 space-y-2">
        {QUESTIONS.map((q) => {
          const value = check[q.key];
          return (
            <div
              key={q.key}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card px-4 py-3"
            >
              <span className="flex items-center gap-2 text-sm font-medium text-ink">
                <q.icon size={15} className="text-clay-600" /> {q.label}
              </span>
              <span className="flex items-center gap-1.5">
                {([true, false] as const).map((v) => {
                  const active = value === v;
                  return (
                    <button
                      key={String(v)}
                      onClick={() => set(q.key, v)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? v === q.yesIsGood
                            ? 'border-sage-400 bg-sage-50 text-sage-700'
                            : 'border-clay-300 bg-clay-50 text-clay-700'
                          : 'border-line bg-card text-ink-soft hover:border-sage-300'
                      }`}
                    >
                      {v ? 'Yes' : 'No'}
                    </button>
                  );
                })}
              </span>
            </div>
          );
        })}
      </div>

      {yesterday && (
        <p className="mt-3 text-xs text-ink-faint">
          Yesterday: {yesterday.exercised ? 'exercised' : 'no exercise'} ·{' '}
          {yesterday.overate ? 'ate past full' : 'ate mindfully'} ·{' '}
          {yesterday.overdrank ? 'drank past moderation' : 'drank moderately or not at all'}
        </p>
      )}
      <p className="mt-2 text-xs text-ink-faint">
        Answering honestly is the win — an honest "yes" today is the first step
        of the habit losing its weight, not a failure.
      </p>
    </div>
  );
}
