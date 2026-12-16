import type { ReactNode } from 'react';
import { Flag, Shield } from 'lucide-react';
import { Card, SectionTitle } from './ui';
import { useApp } from '../context/AppContext';

export function MilestonesCard() {
  const { state } = useApp();
  if (state.milestones.length === 0) return null;

  const outcomes = state.milestones.filter((m) => m.type === 'outcome');
  const reps = state.milestones.filter((m) => m.type === 'resistance');

  return (
    <Card className="rounded-xl p-5">
      <SectionTitle
        icon={Flag}
        title="Forward-Motion Milestones"
        subtitle="Tracking both results and internal wiring"
      />
      <div className="mt-4">
        <MilestoneGroup title="Character & Resistance Reps" icon={<Shield size={12} />} tone="indigo" milestones={reps} />        <div className="my-4 border-t border-line" />
        <MilestoneGroup title="Tangible Outcome Milestones" icon={<Flag size={12} />} tone="emerald" milestones={outcomes} />
      </div>
    </Card>
  );
}

function MilestoneGroup({
  title,
  icon,
  tone,
  milestones,
}: {
  title: string;
  icon: ReactNode;
  tone: 'indigo' | 'emerald';
  milestones: ReturnType<typeof useApp>['state']['milestones'];
}) {
  const titleClass = 'text-sage-700';
  const barClass = 'bg-sage-600';
  return (
    <div>
      <div className={`mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${titleClass}`}>
        {icon} {title}
      </div>
      <div className="space-y-3.5">
        {milestones.map((m) => {
          const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
          return (
            <div key={m.id}>
              <div className="mb-1 flex justify-between gap-2 text-xs font-semibold">
                <span className="min-w-0 truncate text-ink">{m.label}</span>
                <span className="shrink-0 text-ink-soft">{m.progress}/{m.target} ({pct}%)</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-clay-100">
                <div className={`h-full rounded-full transition-all ${barClass}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
