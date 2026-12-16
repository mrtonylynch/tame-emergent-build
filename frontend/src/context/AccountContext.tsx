import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '@clerk/react';
import { useApi } from '../lib/api';

export interface Me { user_id: string; email: string; first_name: string; role: string; referral_code: string; is_owner: boolean }
export interface BillingSummary {
  is_pro: boolean;
  subscription_status: string | null;
  cancel_at_period_end: boolean;
  current_period_end: number | null;
  base_cents: number;
  price_cents: number;
  friends_counted: number;
  friends: string[];
  friends_pending: number;
  max_friends: number;
  referral_code: string;
  coupon: { code: string; live: boolean; kind: 'amount' | 'percent'; value: number } | null;
}

interface AccountValue {
  signedIn: boolean;
  me: Me | null;
  billing: BillingSummary | null;
  refresh: () => Promise<void>;
}

const REF_KEY = 'tame:ref';
const AccountContext = createContext<AccountValue>({ signedIn: false, me: null, billing: null, refresh: async () => {} });

export function captureReferral() {
  const ref = new URLSearchParams(window.location.search).get('ref');
  if (ref && /^[\w-]{3,40}$/.test(ref)) localStorage.setItem(REF_KEY, ref);
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const { isSignedIn } = useAuth();
  const api = useApi();
  const [me, setMe] = useState<Me | null>(null);
  const [billing, setBilling] = useState<BillingSummary | null>(null);

  const refresh = useCallback(async () => {
    if (!isSignedIn) {
      setMe(null);
      setBilling(null);
      return;
    }
    try {
      const profile = await api<Me>('/me');
      setMe(profile);
      const ref = localStorage.getItem(REF_KEY);
      if (ref) {
        await api('/referrals/claim', { method: 'POST', body: JSON.stringify({ code: ref }) }).catch(() => {});
        localStorage.removeItem(REF_KEY);
      }
      setBilling(await api<BillingSummary>('/billing/summary'));
    } catch {
      // keep the previous values; the next refresh retries
    }
  }, [api, isSignedIn]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <AccountContext.Provider value={{ signedIn: !!isSignedIn, me, billing, refresh }}>
      {children}
    </AccountContext.Provider>
  );
}

export const useAccount = () => useContext(AccountContext);
