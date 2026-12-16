import { HeartHandshake } from 'lucide-react';
import { Button } from './ui';
import { useApp } from '../context/AppContext';
import { bumpStreakIfNeeded } from '../lib/streakStatus';

/**
 * "Never Miss Twice" — a calm afternoon nudge. No threats, no countdown:
 * if today has no win yet, reassure and offer one small step.
 */
export function StreakInsuranceBanner({ date }: { date: string }) {
  const { state, logResistanceRep, setBatteryLevel } = useApp();

  const hour = new Date().getHours();
  if (hour < 17) return null;

  const activeToday = bumpStreakIfNeeded(state, date);
  if (activeToday) return null;

  return (
    <div className="animate-fade-up flex flex-col gap-3 rounded-xl border border-sage-200 bg-sage-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <HeartHandshake size={16} className="mt-0.5 shrink-0 text-sage-600" />
        <div>
          <p className="text-sm font-semibold text-sage-800">
            {state.streak.totalDays > 0
              ? `You've shown up ${state.streak.totalDays} day${state.streak.totalDays === 1 ? '' : 's'} so far — that doesn't go anywhere.`
              : "Today's list is still wide open — that's all."}
          </p>
          <p className="text-xs text-sage-700">
            Yesterday was a wash? Missing once never erases the days you've
            shown up. Missing twice is the only thing we avoid — and one small
            win now takes care of it.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setBatteryLevel(3)}>
          I'm running low
        </Button>
        <Button
          size="sm"
          onClick={() => logResistanceRep('never_miss_twice', 'One small win before the day closed')}
        >
          One small win
        </Button>
      </div>
    </div>
  );
}
