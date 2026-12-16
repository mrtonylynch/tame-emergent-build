import { useEffect, useState } from 'react';
import { BatteryCharging, CheckCircle2, Flame, Hourglass, Sparkles, Trophy } from 'lucide-react';
import { Button, Modal } from './ui';
import { useApp } from '../context/AppContext';
import {
  completedToday,
  focusMinutesOn,
  openTasks,
  planFor,
  resistanceRepsAll,
} from '../services/storage';
import { batteryZone, batteryZoneCopy, coachingFor } from '../lib/coaching';
import { spiritualBrief } from '../lib/scripture';

export function DailyBriefModal({ date }: { date: string }) {
  const { state, markBriefShown } = useApp();
  const [open, setOpen] = useState(false);

  const shouldShow = state.onboardingComplete && !state.briefShown[date];
  useEffect(() => {
    if (shouldShow) setOpen(true);
  }, [shouldShow]);

  const close = () => {
    markBriefShown(date);
    setOpen(false);
  };

  const mood = state.moodCheckIns[date]?.mood ?? null;

  const plan = planFor(state, date);
  const done = completedToday(state, date);
  const focusMin = focusMinutesOn(state, date);
  const reps = resistanceRepsAll(state);
  const milestoneTotal = state.milestones.length;
  const milestoneDone = state.milestones.filter(
    (m) => m.progress >= m.target,
  ).length;
  const tone = state.journal.find((j) => j.date === date)?.tone ?? null;
  const zone = batteryZone(plan.batteryLevel);
  const zoneInfo = batteryZoneCopy(zone);
  const coaching = coachingFor(tone ?? 'Neutral');

  const spiritual = spiritualBrief({
    guidanceMode: state.guidanceMode,
    spiritualGoals: state.spiritualGoals,
    fruitOfTheMonth: state.fruitOfTheMonth,
    fruitReflections: state.fruitReflections,
  });
  const movedToday = done.length > 0 || focusMin > 0 || reps > 0;
  const moodLine =
    mood === 'Heavy'
      ? 'You checked in heavy this morning — so today counts gently. Small is the right size.'
      : mood === 'Anxious'
        ? 'You arrived anxious today. Everything below is optional; one calm step is plenty.'
        : mood === 'Foggy'
          ? 'You arrived foggy today. Pick the smallest thing and let it clear the mist.'
          : mood === 'Steady'
            ? 'You arrived steady today — a good day for quiet, solid progress.'
            : mood === 'Determined'
              ? 'You arrived determined today. Ride it — and keep the reps small enough to finish.'
              : null;
  const wins = [
    { icon: CheckCircle2, label: 'tasks completed today', value: done.length },
    { icon: Flame, label: 'resistance reps logged', value: reps },
    { icon: Hourglass, label: 'focus minutes today', value: focusMin },
    {
      icon: Trophy,
      label: 'milestones reached',
      value: `${milestoneDone}/${milestoneTotal}`,
    },
  ];

  return (
    <Modal
      open={open}
      onClose={close}
      title="Your daily brief"
      subtitle="Progress first — here is what you have already done."
      wide
    >
      <div className="space-y-5">
        {moodLine && (
          <p className="rounded-xl border border-sage-200 bg-card px-4 py-3 text-sm text-ink">
            {moodLine}
          </p>
        )}

        <p className="rounded-xl bg-sage-50 px-4 py-3 text-sm font-medium text-sage-800">
          {movedToday
            ? 'Well done — you have already moved today. Every one of these counts, however small it felt.'
            : 'You showed up today, and that is where all progress starts. Let us find one small win together.'}
        </p>

        <div>
          <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            <Trophy size={13} className="text-sage-600" /> Already achieved
          </h4>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {wins.map((w) => (
              <div
                key={w.label}
                className="rounded-xl border border-sage-100 bg-sage-50 px-3 py-4 text-center"
              >
                <w.icon size={18} className="mx-auto mb-1.5 text-sage-600" />
                <div className="font-serif text-2xl font-semibold text-sage-800">
                  {w.value}
                </div>
                <div className="mt-0.5 text-xs text-sage-700">{w.label}</div>
              </div>
            ))}
          </div>
        </div>

        {spiritual && (
          <div className="rounded-xl border border-sage-200 bg-card px-4 py-4">
            <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
              <Sparkles size={13} className="text-sage-600" /> Your spiritual progress
            </h4>
            <ul className="space-y-1.5">
              {spiritual.commendations.map((c) => (
                <li key={c} className="flex gap-2 text-sm text-ink">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-sage-600" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            {(() => {
              const fruit = state.fruitOfTheMonth;
              const reflection = fruit
                ? (state.fruitReflections[fruit] ?? '').trim()
                : '';
              if (!fruit || !reflection) return null;
              const excerpt =
                reflection.length > 140
                  ? `${reflection.slice(0, 140).trimEnd()}\u2026`
                  : reflection;
              return (
                <blockquote className="mt-3 border-l-2 border-sage-300 pl-3 font-serif text-sm italic text-ink-soft">
                  “{excerpt}”
                  <span className="mt-1 block text-xs not-italic text-ink-faint">
                    — your reflection on {fruit.toLowerCase()} this month
                  </span>
                </blockquote>
              );
            })()}
            <p className="mt-3 text-sm text-ink-soft">{spiritual.encouragement}</p>
            {spiritual.scripture && (
              <p className="mt-2 font-serif text-sm text-sage-800">
                “{spiritual.scripture.line}” — {spiritual.scripture.ref}
              </p>
            )}
          </div>
        )}

        <div className="rounded-xl bg-canvas px-4 py-3 text-sm text-ink">
          <span className="font-medium">Coaching tone:</span>{' '}
          {tone ? `${tone} — ${coaching.headline}` : 'Set your tone in the journal card below.'}
        </div>

        <div>
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            <BatteryCharging size={13} className="text-sage-600" /> Battery check
          </h4>
          <p className="text-sm text-ink-soft">
            Current level: <span className="font-medium text-ink">{plan.batteryLevel}/10</span> —{' '}
            {zoneInfo.title}. {zoneInfo.detail}
          </p>
        </div>

        <div>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            What's ahead
          </h4>
          {openTasks(state).length === 0 ? (
            <p className="text-sm text-ink-soft">
              Your Master List is clear. Add the next thing whenever it comes to mind.
            </p>
          ) : (
            <p className="text-sm text-ink-soft">
              {openTasks(state).length} open items on your Master List. Choose 3
              Must-Dos and crown The ONE Thing below.
            </p>
          )}
        </div>

        <Button onClick={close} className="w-full">
          Start my day
        </Button>
      </div>
    </Modal>
  );
}
