import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Gem, Loader2, Settings2, Tag } from 'lucide-react';
import { Button, Modal } from './ui';
import { useAccount } from '../context/AccountContext';
import { money, useApi } from '../lib/api';
import { useToast } from './Toast';

export const UPGRADE_INTENT_KEY = 'tame:intent-upgrade';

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

const field = 'w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-faint focus:border-sage-300 focus:outline-none';

export function PricingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { signedIn, billing } = useAccount();
  const navigate = useNavigate();
  const api = useApi();
  const [coupon, setCoupon] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [manage, setManage] = useState(false);
  const isPro = !!billing?.is_pro;
  const yourPrice = billing && billing.price_cents < billing.base_cents ? billing.price_cents : null;

  const upgrade = async () => {
    setError('');
    if (!signedIn) {
      localStorage.setItem(UPGRADE_INTENT_KEY, '1');
      navigate('/sign-in');
      return;
    }
    if (isPro) {
      setManage(true);
      return;
    }
    setBusy(true);
    try {
      const { checkout_url } = await api<{ checkout_url: string }>('/billing/checkout', {
        method: 'POST',
        body: JSON.stringify({ origin_url: window.location.origin, coupon_code: coupon.trim() || null }),
      });
      window.location.href = checkout_url;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start checkout.');
      setBusy(false);
    }
  };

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
          action={isPro ? 'Manage subscription' : signedIn ? (busy ? 'Opening secure checkout…' : 'Upgrade to Pro') : 'Sign in to upgrade'}
          onAction={upgrade}
          busy={busy}
          testId="pricing-upgrade-btn"
          popular
          extra={
            <>
              {yourPrice !== null && (
                <p className="mt-2 text-xs font-semibold text-sage-700" data-testid="pricing-your-price">
                  {isPro ? 'You pay' : 'Your price'}: {money(yourPrice)} / month
                </p>
              )}
              {signedIn && !isPro && (
                <div className="mt-4">
                  <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-ink-soft"><Tag size={12} /> Coupon code (optional)</label>
                  <input data-testid="pricing-coupon-input" value={coupon} onChange={(e) => { setCoupon(e.target.value); setError(''); }} placeholder="e.g. SPRING50" className={field} />
                </div>
              )}
              {error && <p className="mt-2 text-xs font-medium text-clay-700" data-testid="pricing-error">{error}</p>}
            </>
          }
        />
      </div>
      {isPro && manage && <ManageSubscription />}
      <p className="mt-4 text-center text-xs text-ink-faint">Payments are handled on a secure hosted checkout. Prices in US dollars.</p>
    </Modal>
  );
}

function ManageSubscription() {
  const { billing, refresh } = useAccount();
  const api = useApi();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!billing) return null;

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      await refresh();
      toast(ok);
      setCode('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
    setBusy(false);
  };
  const renew = billing.current_period_end ? new Date(billing.current_period_end * 1000).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : null;

  return (
    <div className="mt-4 rounded-xl border border-line bg-canvas px-5 py-4" data-testid="manage-subscription">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Settings2 size={15} /> Your subscription</p>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
        <div><dt className="text-xs text-ink-faint">Monthly price</dt><dd className="font-semibold text-ink" data-testid="manage-price">{money(billing.price_cents)}</dd></div>
        <div><dt className="text-xs text-ink-faint">Friends counted</dt><dd className="font-semibold text-ink">{billing.friends_counted} of {billing.max_friends}</dd></div>
        <div><dt className="text-xs text-ink-faint">{billing.cancel_at_period_end ? 'Ends on' : 'Renews'}</dt><dd className="font-semibold text-ink">{renew ?? 'Monthly'}</dd></div>
      </dl>
      <div className="mt-4">
        {billing.coupon ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full border border-sage-200 bg-sage-50 px-2.5 py-0.5 text-xs font-semibold text-sage-700" data-testid="manage-coupon-code">{billing.coupon.code}</span>
            <span className="text-xs text-ink-soft">
              {billing.coupon.kind === 'percent' ? `${billing.coupon.value}% off` : `${money(billing.coupon.value)} off`}
              {!billing.coupon.live && ' · switched off'}
            </span>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => api('/billing/coupon', { method: 'DELETE' }), 'Coupon removed')}>Remove</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input data-testid="manage-coupon-input" value={code} onChange={(e) => { setCode(e.target.value); setError(''); }} placeholder="Coupon code" className={`${field} max-w-[220px]`} />
            <Button size="sm" variant="secondary" data-testid="manage-coupon-apply" disabled={!code.trim() || busy}
              onClick={() => run(() => api('/billing/coupon', { method: 'POST', body: JSON.stringify({ code: code.trim() }) }), 'Coupon applied from your next bill')}>
              Apply
            </Button>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {billing.cancel_at_period_end ? (
          <Button size="sm" data-testid="manage-resume-btn" disabled={busy} onClick={() => run(() => api('/billing/resume', { method: 'POST' }), 'Pro will keep renewing')}>Keep Pro</Button>
        ) : (
          <Button size="sm" variant="ghost" data-testid="manage-cancel-btn" disabled={busy} onClick={() => run(() => api('/billing/cancel', { method: 'POST' }), 'Pro will end at the close of this period')}>Cancel subscription</Button>
        )}
        {billing.cancel_at_period_end && <span className="text-xs text-ink-soft">Pro stays on until the end of this billing period.</span>}
      </div>
      {error && <p className="mt-2 text-xs font-medium text-clay-700" data-testid="manage-error">{error}</p>}
    </div>
  );
}

function PlanCard({
  name, price, suffix = '/ forever', detail, features, action, onAction, popular = false, busy = false, extra, testId,
}: {
  name: string;
  price: string;
  suffix?: string;
  detail: string;
  features: string[];
  action: string;
  onAction: () => void;
  popular?: boolean;
  busy?: boolean;
  extra?: React.ReactNode;
  testId?: string;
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
        {extra}
      </div>
      <Button data-testid={testId} variant={popular ? 'primary' : 'secondary'} className="mt-5 w-full" onClick={onAction} disabled={busy}>
        {busy ? <Loader2 size={14} className="animate-spin" /> : popular ? <Crown size={14} /> : <Gem size={14} />} {action}
      </Button>
    </div>
  );
}
