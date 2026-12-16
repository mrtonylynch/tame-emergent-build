import type { ReactNode } from 'react';
import { CalendarCheck, Clock, Flame, RotateCcw, Shield } from 'lucide-react';
import { Card } from './ui';
import { useApp } from '../context/AppContext';
import { batteryZone, batteryZoneCopy } from '../lib/coaching';
import { completedToday, focusMinutesOn, planFor, resistanceRepsAll } from '../services/storage';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function lastSevenDays(today: string): { key: string; label: string; isToday: boolean }[] {
  const base = new Date(`${today}T12:00:00`);
  const out: { key: string; label: string; isToday: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base.getTime() - i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({ key, label: DAY_LABELS[d.getDay()], isToday: i === 0 });
  }
  return out;
}

export function Scoreboard({ date }: { date: string }) {
  const { state, setBatteryLevel } = useApp();
  const plan = planFor(state, date);
  const zone = batteryZone(plan.batteryLevel);
  const zoneCopy = batteryZoneCopy(zone);
  const completed = completedToday(state, date).length;  const reps = resistanceRepsAll(state);
  const focusMinutes = focusMinutesOn(state, date);
  const resets = state.stalls.length;

  return (
    <Card className="rounded-xl p-5 sm:p-6">
      <div className="flex flex-col gap-5 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-lg border border-clay-200 bg-clay-50 px-3 py-1 text-xs font-semibold text-clay-800">
            <span>8:00 AM Daily Brief</span>
            <span className="text-clay-400">•</span>
            <span>{new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            Good Morning — here is your proof of forward motion.
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-soft">
            Look at what you have already built before touching today’s list. Setbacks are just data; consistency builds character.
          </p>
        </div>

        <div className="w-full shrink-0 rounded-xl border border-line bg-canvas p-4 lg:w-80">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">Today’s battery level</span>
            <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-xs font-bold text-sage-800">
              {plan.batteryLevel}/10 · {zoneCopy.title}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={plan.batteryLevel}
            onChange={(e) => setBatteryLevel(Number(e.target.value))}
            className="my-1 w-full"
            aria-label="Today's battery level"
          />
          <div className="mt-0.5 flex justify-between text-[11px] font-medium text-ink-faint">
            <span>1 (Survival)</span>
            <span>5 (Steady)</span>
            <span>10 (Momentum)</span>
          </div>
          <p className="mt-2.5 rounded-lg border border-line/70 bg-card px-3 py-2 text-xs font-medium text-ink-soft">
            {zoneCopy.detail}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-5 lg:grid-cols-5">        <MetricCard
          label="Total Days Shown Up"
          value={`${state.streak.totalDays} Days`}
          detail="Every day you showed up, ever — misses never erase a single one"
          icon={<CalendarCheck size={14} />}
          className="border-sage-200 bg-sage-50/60 text-sage-950"
          labelClassName="text-sage-700"
        />
        <MetricCard
          label="Best Unbroken Run"
          value={`${Math.max(state.streak.best, state.streak.current)} Days`}
          detail={
            state.streak.current > 1
              ? `Current run: ${state.streak.current} days and going`
              : 'Your record so far — it only ever grows'
          }
          icon={<Flame size={14} />}
          className="border-sage-200 bg-sage-50/60 text-sage-950"
          labelClassName="text-sage-700"
        />
        <MetricCard
          label="Resistance Reps Won"
          value={`${reps} Reps`}
          detail="Pushed past initial friction"
          icon={<Shield size={14} />}
          className="border-sage-200 bg-sage-50/60 text-sage-950"
          labelClassName="text-sage-700"
        />
        <MetricCard
          label="Focus Minutes Today"
          value={`${focusMinutes} Min`}
          detail={`${completed} task${completed === 1 ? '' : 's'} completed today`}
          icon={<Clock size={14} />}
          className="border-clay-200 bg-clay-50/60 text-clay-950"
          labelClassName="text-clay-800"
        />
        <MetricCard
          label="Resets Instead of Quitting"
          value={`${resets} Resets`}
          detail="Treated stalls as neutral data"
          icon={<RotateCcw size={14} />}
          className="border-clay-200 bg-clay-50/60 text-clay-950"
          labelClassName="text-clay-700"
        />
      </div>

      <WeekStrip date={date} />
    </Card>
  );
}

function WeekStrip({ date }: { date: string }) {
  const { state } = useApp();
  const days = lastSevenDays(date);
  return (
    <div className="mt-5 border-t border-line pt-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
          Last 7 days — momentum
        </span>
        <span className="text-[11px] text-ink-faint">tasks done each day</span>
      </div>
      <div className="flex items-end justify-between gap-1.5">
        {days.map((d) => {
          const count = state.tasks.filter((t) => t.completed && t.completedAt === d.key).length;
          const height = count === 0 ? 6 : Math.min(28, 6 + count * 5);
          return (
            <div key={d.key} className="flex flex-1 flex-col items-center gap-1">
              <div
                title={`${count} task${count === 1 ? '' : 's'} on ${d.key}`}
                className={`w-full rounded-t-md transition-all ${count > 0 ? 'bg-sage-500' : 'bg-clay-100'} ${d.isToday ? 'ring-2 ring-sage-300' : ''}`}
                style={{ height }}
              />
              <span className={`text-[10px] font-semibold ${d.isToday ? 'text-sage-700' : 'text-ink-faint'}`}>
                {d.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
  className,
  labelClassName,
}: {
  label: string;
  value: string;
  detail: string;
  icon: ReactNode;
  className: string;
  labelClassName: string;
}) {
  return (
    <div className={`rounded-xl border p-4 ${className}`}>
      <div className={`mb-1 flex items-center justify-between text-xs font-semibold ${labelClassName}`}>
        <span>{label}</span>
        {icon}
      </div>
      <div className="text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</div>
      <p className={`mt-1 text-[11px] opacity-80 ${labelClassName}`}>{detail}</p>
    </div>
  );
}
