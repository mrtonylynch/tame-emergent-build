import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, TicketPercent } from 'lucide-react';
import { Show } from '@clerk/react';
import { Button } from '../components/ui';
import { useAccount } from '../context/AccountContext';
import { money, useApi } from '../lib/api';
import { PageShell } from './AuthPages';

interface Coupon { code: string; kind: 'amount' | 'percent'; value: number; max_uses: number | null; ends_at: string | null; active: boolean; uses: number }
const field = 'rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-sage-300 focus:outline-none';

function NewCouponForm({ onCreated }: { onCreated: () => void }) {
  const api = useApi();
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<'percent' | 'amount'>('percent');
  const [value, setValue] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({ code, kind, value: Number(value), max_uses: maxUses ? Number(maxUses) : null, ends_at: endsAt || null }),
      });
      setCode(''); setValue(''); setMaxUses(''); setEndsAt('');
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the code.');
    }
  };
  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-card p-5 shadow-card" data-testid="coupon-create-form">
      <p className="text-sm font-semibold text-ink">New code</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <input data-testid="coupon-code-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Name, e.g. SPRING50" className={field} required />
        <div className="flex gap-2">
          <select data-testid="coupon-kind-select" value={kind} onChange={(e) => setKind(e.target.value as 'percent' | 'amount')} className={field}>
            <option value="percent">% off</option>
            <option value="amount">$ off</option>
          </select>
          <input data-testid="coupon-value-input" type="number" min="0.01" step="0.01" max={kind === 'percent' ? 100 : 4.99} value={value}
            onChange={(e) => setValue(e.target.value)} placeholder={kind === 'percent' ? 'e.g. 50' : 'e.g. 2.00'} className={`${field} w-full`} required />
        </div>
        <input data-testid="coupon-max-uses-input" type="number" min="1" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Max uses (optional)" className={field} />
        <label className="flex items-center gap-2 text-xs text-ink-soft">Ends
          <input data-testid="coupon-end-date-input" type="date" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={`${field} flex-1`} />
        </label>
      </div>
      {error && <p className="mt-2 text-xs font-medium text-clay-700" data-testid="coupon-create-error">{error}</p>}
      <Button type="submit" size="sm" className="mt-3" data-testid="coupon-create-btn"><Plus size={14} /> Create code</Button>
    </form>
  );
}

function Switch({ on, onChange, testId }: { on: boolean; onChange: () => void; testId: string }) {
  return (
    <button role="switch" aria-checked={on} onClick={onChange} data-testid={testId}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-sage-600' : 'bg-line'}`}>
      <span className={`absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}

function CouponList() {
  const api = useApi();
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const load = useCallback(async () => setCoupons(await api<Coupon[]>('/admin/coupons')), [api]);
  useEffect(() => { void load(); }, [load]);
  const toggle = async (c: Coupon) => {
    const updated = await api<Coupon>(`/admin/coupons/${c.code}`, { method: 'PATCH', body: JSON.stringify({ active: !c.active }) });
    setCoupons((all) => all?.map((x) => (x.code === c.code ? updated : x)) ?? null);
  };
  return (
    <div className="w-full space-y-4">
      <NewCouponForm onCreated={load} />
      <div className="rounded-2xl border border-line bg-card shadow-card" data-testid="coupon-list">
        {coupons === null && <p className="p-5 text-sm text-ink-soft">Loading…</p>}
        {coupons?.length === 0 && <p className="p-5 text-sm text-ink-soft">No codes yet.</p>}
        {coupons?.map((c) => (
          <div key={c.code} className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-0" data-testid={`coupon-row-${c.code}`}>
            <div>
              <p className="text-sm font-semibold text-ink">{c.code}</p>
              <p className="text-xs text-ink-soft">
                {c.kind === 'percent' ? `${c.value}% off` : `${money(c.value)} off`} ·
                {' '}<span data-testid={`coupon-uses-${c.code}`}>{c.uses}{c.max_uses ? ` / ${c.max_uses}` : ''} using</span>
                {c.ends_at ? ` · ends ${c.ends_at}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              {c.active ? 'On' : 'Off'}
              <Switch on={c.active} onChange={() => void toggle(c)} testId={`coupon-toggle-${c.code}`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OwnerCoupons() {
  const { me } = useAccount();
  return (
    <PageShell testId="owner-coupons-page">
      <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
      <Show when="signed-in">
        <div className="w-full">
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-ink"><TicketPercent size={20} /> Coupon codes</h1>
          <p className="mt-1 text-sm text-ink-soft">Codes apply every month while switched on. Switching one off stops it from the next bill.</p>
          <div className="mt-6">
            {me === null ? <p className="text-sm text-ink-soft">Loading…</p>
              : me.is_owner ? <CouponList />
              : <p className="text-sm text-ink-soft" data-testid="owner-only-message">This page is only for the Tame owner.</p>}
          </div>
        </div>
      </Show>
    </PageShell>
  );
}
