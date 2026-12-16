import { Modal } from './ui';
import { ShareOptions, useShareLink } from './ReferModal';
import { DAILY_TEXT_URL } from '../lib/scripture';

export function ShareDayTextModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const tameLink = useShareLink();
  const text = [
    '🌻 I thought of you today and wanted to share this with you.',
    '',
    "Here's today's Bible text. It only takes a couple of minutes to read, and a few minutes with the Bible each day can bring real calm and strength to the whole day. It's a small habit that grows into something beautiful.",
    '',
    `Today's text: ${DAILY_TEXT_URL}`,
    '',
    `I use Tame to help me keep up daily reading. Have a look if you like: ${tameLink}`,
  ].join('\n');

  return (
    <Modal open={open} onClose={onClose} title="Share with a student" subtitle="Send today's text to one or several people.">
      <p data-testid="daytext-message" className="mb-3 whitespace-pre-wrap break-words rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink-soft">{text}</p>
      <p className="mb-4 text-xs text-ink-faint">
        To send to several students, pick more than one person in the share menu or WhatsApp — or copy the message once and paste it to each.
      </p>
      <ShareOptions text={text} url={DAILY_TEXT_URL} subject="Today's Bible text" copyLabel="Copy message" copiedMessage="Message copied" testPrefix="daytext" />
    </Modal>
  );
}
