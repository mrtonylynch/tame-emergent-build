import { Copy, Mail, MessageCircle, MessageSquare, Share2, type LucideIcon } from 'lucide-react';
import { Modal } from './ui';
import { useToast } from './Toast';

const link = () => window.location.origin;
const message = () =>
  `I've been using Tame to stop putting things off, one small step at a time. Try it: ${link()}`;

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

export function ReferModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const text = message();
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const share = () => navigator.share({ title: 'Tame', text, url: link() }).catch(() => {});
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
      <p data-testid="refer-message" className="mb-4 rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink-soft">{text}</p>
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
