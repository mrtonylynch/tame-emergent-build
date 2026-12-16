import { Link } from 'react-router-dom';
import { LogIn, TicketPercent } from 'lucide-react';
import { Show, UserButton } from '@clerk/react';
import { useAccount } from '../context/AccountContext';

export function AccountMenu() {
  const { me, billing } = useAccount();
  return (
    <>
      <Show when="signed-out">
        <Link to="/sign-in" data-testid="header-sign-in-btn" aria-label="Sign in" title="Sign in"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-transparent px-2 py-2 text-xs font-medium text-ink-soft hover:border-line hover:bg-canvas hover:text-ink sm:text-sm">
          <LogIn size={14} /> <span className="hidden xl:inline">Sign in</span>
        </Link>
      </Show>
      <Show when="signed-in">
        {me?.is_owner && (
          <Link to="/owner/coupons" data-testid="header-owner-coupons-link" aria-label="Coupons" title="Coupons"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-transparent px-2 py-2 text-xs font-medium text-ink-soft hover:border-line hover:bg-canvas hover:text-ink sm:text-sm">
            <TicketPercent size={14} /> <span className="hidden xl:inline">Coupons</span>
          </Link>
        )}
        {billing?.is_pro && (
          <span data-testid="header-pro-badge" className="hidden rounded-full border border-sage-200 bg-sage-50 px-2 py-0.5 text-[11px] font-semibold text-sage-700 sm:inline-flex">Pro</span>
        )}
        <span className="flex shrink-0 items-center" data-testid="header-user-button"><UserButton /></span>
      </Show>
    </>
  );
}
