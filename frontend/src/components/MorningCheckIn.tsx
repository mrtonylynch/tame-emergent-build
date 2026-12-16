import { CloudDrizzle, CloudFog, HeartPulse, Scale, Sun, type LucideIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { MorningMood } from '../lib/types';

const MOODS: { value: MorningMood; label: string; icon: LucideIcon }[] = [
  { value: 'Heavy', label: 'Heavy', icon: Scale },
  { value: 'Anxious', label: 'Anxious', icon: CloudDrizzle },
  { value: 'Foggy', label: 'Foggy', icon: CloudFog },
  { value: 'Steady', label: 'Steady', icon: Sun },
  { value: 'Determined', label: 'Determined', icon: HeartPulse },
];

export function MorningCheckIn({ date }: { date: string }) {
  const { state, setMoodCheckIn } = useApp();
  const checked = state.moodCheckIns[date] ?? null;

  return (
    <section
      className="animate-fade-up rounded-2xl border border-sage-200 bg-card px-5 py-4 shadow-sm"
      aria-label="Morning check-in"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">
            Morning check-in
          </p>
          <p className="mt-0.5 text-sm text-ink-soft">
            {checked
              ? `You arrived ${checked.mood.toLowerCase()} today — your coaching, journal tone and verses are tuned to that. Tap any mood to retune.`
              : 'How are you arriving today? One tap tunes your whole day — no wrong answers.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {MOODS.map((m) => {
            const active = checked?.mood === m.value;
            return (
              <button
                key={m.value}
                data-testid={`mood-checkin-${m.value.toLowerCase()}`}
                onClick={() => setMoodCheckIn(date, m.value)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-sage-400 bg-sage-50 text-sage-700'
                    : 'border-line bg-card text-ink-soft hover:border-sage-300 hover:text-sage-700'
                }`}
              >
                <m.icon size={13} /> {m.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
