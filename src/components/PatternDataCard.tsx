import { BarChart3 } from 'lucide-react';
import { Badge, Button, Card, SectionTitle } from './ui';
import { useApp } from '../context/AppContext';
import { stallReasonCopy } from '../lib/coaching';
import type { StallReason } from '../lib/types';

const REASONS: StallReason[] = [
  'exhaustion',
  'task_too_big',
  'visual_overwhelm',
  'perfectionism',
];

export function PatternDataCard({ onOpenRecovery }: { onOpenRecovery: () => void }) {
  const { state } = useApp();

  const total = state.stalls.length;
  const rows = REASONS.map((r) => ({
    reason: r,
    label: stallReasonCopy(r).label,
    count: state.stalls.filter((s) => s.reason === r).length,
  }));

  return (
    <Card className="rounded-xl p-5">
      <SectionTitle
        icon={BarChart3}
        title="Resistance Pattern Data"
        subtitle="Every 'I Failed - Help' logs what triggered Resistance, so you can spot patterns without shame."
        right={<Badge tone="clay">Data, Not Verdict</Badge>}
      />
        <div className="mt-4 space-y-2.5">
        {rows.map((r) => {
          const pct = total > 0 ? Math.round((r.count / total) * 100) : 0;
          return (
            <div key={r.reason} className="rounded-xl border border-line bg-canvas p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
                <span>{r.label}</span>
                <span>
                  {r.count}x · {pct}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-clay-400 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <Button variant="warm" size="sm" className="mt-4 w-full" onClick={onOpenRecovery}>
        Stuck right now? Open the Recovery Engine
      </Button>
    </Card>
  );
}
