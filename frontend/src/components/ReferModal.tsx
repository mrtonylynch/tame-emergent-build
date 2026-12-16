import { Copy, Mail, MessageCircle, MessageSquare, Share2, UserCheck, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Modal } from './ui';
import { useToast } from './Toast';
import { useAccount } from '../context/AccountContext';
import { money } from '../lib/api';

function Option({ icon: Icon, label, testId, onClick, href }: {
  icon: LucideIcon; label: string; testId: string; onClick?: () => void; href?: string;
}) {
  const cls =
    'flex w-full items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-sage-200 hover:bg-sage-50';
  const inner = (<><Icon size={16} className="text-sage-600" /> {label}</>);
  return href ? (
    <a data-testid={testId} href={href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
  ) : (
    <button data-testid={testId} onClick={onClick} className={cls}>{inner}</button>
  );
}

function Progress() {
  const { billing } = useAccount();
  if (!billing) return null;
  const n = billing.friends_counted;
  return (
    <div className="mb-4 rounded-xl border border-sage-100 bg-sage-50/60 px-4 py-3" data-testid="referral-progress">
      <p className="text-sm font-semibold text-ink" data-testid="referral-progress-text">
        {n} of {billing.max_friends} friends joined. {billing.is_pro ? 'You pay' : 'Your Pro price'} {money(billing.price_cents)} / month
      </p>
      <div className="mt-2 flex gap-1.5">
        {Array.from({ length: billing.max_friends }, (_, i) => (
          <span key={i} data-testid={`referral-slot-${i}`} data-filled={i < n}
            className={`flex h-8 flex-1 items-center justify-center rounded-lg border text-[11px] font-medium transition-colors ${i < n ? 'border-sage-300 bg-sage-100 text-sage-800' : 'border-line bg-card text-ink-faint'}`}>
            {i < n ? (billing.friends[i] ?? <UserCheck size={13} />) : '$1 off'}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-soft">
        Each friend who pays for Pro takes $1 off your monthly bill — five makes it free.
        {billing.friends_pending > 0 && ` ${billing.friends_pending} more joined and will count once they pay.`}
      </p>
    </div>
  );
}

export function ReferModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const { signedIn, me } = useAccount();
  const link = me?.referral_code ? `${window.location.origin}/?ref=${me.referral_code}` : window.location.origin;
  const text = `I've been using Tame to stop putting things off, one small step at a time. Try it: ${link}`;
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const share = () => navigator.share({ title: 'Tame', text, url: link }).catch(() => {});
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast('Link copied');
    } catch {
      toast('Could not copy — select the message above instead', 'amber');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Refer a friend" subtitle="Share Tame with someone who could use a gentler push.">
      {signedIn ? <Progress /> : (
        <p className="mb-4 rounded-xl border border-line bg-canvas px-4 py-3 text-xs leading-relaxed text-ink-soft" data-testid="referral-signin-hint">
          <Link to="/sign-in" onClick={onClose} className="font-semibold text-sage-700 hover:text-sage-900">Sign in</Link> to get your own link — each friend who pays for Pro takes $1 off your bill.
        </p>
      )}
      <p data-testid="refer-message" className="mb-4 break-words rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink-soft">{text}</p>
      <div className="space-y-2">
        {canShare && <Option icon={Share2} label="Share…" testId="refer-share-native" onClick={share} />}
        <Option icon={MessageCircle} label="WhatsApp" testId="refer-share-whatsapp" href={`https://wa.me/?text=${encodeURIComponent(text)}`} />
        <Option icon={MessageSquare} label="Text message" testId="refer-share-sms" href={`sms:?&body=${encodeURIComponent(text)}`} />
        <Option icon={Mail} label="Email" testId="refer-share-email" href={`mailto:?subject=${encodeURIComponent('Try Tame')}&body=${encodeURIComponent(text)}`} />
        <Option icon={Copy} label="Copy link" testId="refer-copy-link" onClick={copy} />
      </div>
    </Modal>
  );
}
