import { Check, Crown, Gem } from 'lucide-react';
import { Button, Modal } from './ui';

const starterFeatures = [
  '3 Must-Dos + The ONE Thing',
  '10-Verse Daily Anchor Tracker',
  'Basic Resistance Recovery Engine',
];

const proFeatures = [
  'Automated 8:00 AM daily brief',
  'Unlimited coaching plans and milestones',
  'Full Resistance Pattern analytics',
  'Cloud sync across mobile and desktop',
];

export function PricingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Tame SaaS plans" subtitle="Core daily clarity, with room to grow." wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <PlanCard
          name="Starter"
          price="$0"
          detail="Core daily clarity and guilt-free focus."
          features={starterFeatures}
          action="Current free tier"
          onAction={onClose}
        />
        <PlanCard
          name="Forward Motion Pro"
          price="$4.99"
          suffix="/ month"
          detail="Full coaching, briefs, and pattern diagnostics."
          features={proFeatures}
          action="Upgrade to Pro"
          onAction={onClose}
          popular
        />
      </div>
    </Modal>
  );
}

function PlanCard({
  name,
  price,
  suffix = '/ forever',
  detail,
  features,
  action,
  onAction,
  popular = false,
}: {
  name: string;
  price: string;
  suffix?: string;
  detail: string;
  features: string[];
  action: string;
  onAction: () => void;
  popular?: boolean;
}) {
  return (
    <div className={`relative flex flex-col justify-between rounded-xl border p-5 ${popular ? 'border-sage-600 bg-sage-50/30' : 'border-line bg-card'}`}>
      {popular && <span className="absolute -top-3 right-4 rounded-full bg-sage-600 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">Most popular</span>}
      <div>
        <span className={`text-xs font-bold uppercase tracking-wider ${popular ? 'text-sage-700' : 'text-ink-soft'}`}>{name}</span>
        <div className="mt-1 text-3xl font-extrabold text-ink">{price} <span className="text-xs font-normal text-ink-soft">{suffix}</span></div>
        <p className="mt-2 text-xs text-ink-soft">{detail}</p>
        <ul className="mt-4 space-y-2">
          {features.map((feature) => <li key={feature} className="flex gap-2 text-xs text-ink"><Check size={14} className="shrink-0 text-sage-600" /> {feature}</li>)}
        </ul>
      </div>
      <Button variant={popular ? 'primary' : 'secondary'} className="mt-5 w-full" onClick={onAction}>
        {popular ? <Crown size={14} /> : <Gem size={14} />} {action}
      </Button>
    </div>
  );
}
