import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { BACKEND } from '../lib/api';
import { useAccount } from '../context/AccountContext';
import { PageShell } from './AuthPages';

type PayState = 'checking' | 'paid' | 'pending' | 'failed' | 'expired';

function StatusCard({ icon, title, body, testId }: { icon: React.ReactNode; title: string; body: string; testId: string }) {
  return (
    <div className="w-full max-w-md rounded-2xl border border-line bg-card px-6 py-8 text-center shadow-card" data-testid={testId}>
      <div className="mx-auto flex justify-center text-sage-600">{icon}</div>
      <h1 className="mt-3 text-xl font-extrabold text-ink">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
      <Link to="/" data-testid="payment-back-btn"
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-sage-600 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-sage-700">
        Back to my day
      </Link>
    </div>
  );
}

export function PaymentSuccess() {
  const [params] = useSearchParams();
  const { refresh } = useAccount();
  const [state, setState] = useState<PayState>('checking');

  useEffect(() => {
    const id = params.get('session_id');
    let tries = 0;
    let timer: number;
    const poll = async () => {
      let data: { payment_status: string };
      try {
        const res = await fetch(`${BACKEND}/api/payments/status/${id}`);
        if (!res.ok) throw new Error();
        data = await res.json();
      } catch {
        setState('failed');
        return;
      }
      if (data.payment_status === 'paid') {
        setState('paid');
        void refresh();
        return;
      }
      if (data.payment_status === 'failed' || data.payment_status === 'expired') {
        setState(data.payment_status);
        return;
      }
      if (++tries < 10) timer = window.setTimeout(poll, 2000);
      else setState('pending');
    };
    if (id) void poll();
    else setState('failed');
    return () => window.clearTimeout(timer);
  }, [params, refresh]);

  return (
    <PageShell testId="payment-success-page">
      {state === 'checking' && <StatusCard testId="payment-status-checking" icon={<Loader2 size={32} className="animate-spin" />} title="Confirming your payment…" body="This takes a few seconds." />}
      {state === 'paid' && <StatusCard testId="payment-status-paid" icon={<CheckCircle2 size={32} />} title="Welcome to Forward Motion Pro" body="Your subscription is active. Thank you for supporting Tame." />}
      {state === 'pending' && <StatusCard testId="payment-status-pending" icon={<Clock size={32} />} title="Still processing" body="Your payment is still being confirmed. Refresh this page in a minute." />}
      {(state === 'failed' || state === 'expired') && <StatusCard testId="payment-status-failed" icon={<XCircle size={32} />} title="Payment not completed" body="Nothing was charged. You can try again from SaaS Pricing." />}
    </PageShell>
  );
}

export function PaymentCancel() {
  return (
    <PageShell testId="payment-cancel-page">
      <StatusCard testId="payment-status-cancelled" icon={<XCircle size={32} />} title="Checkout cancelled" body="Nothing was charged. You can upgrade any time from SaaS Pricing." />
    </PageShell>
  );
}
