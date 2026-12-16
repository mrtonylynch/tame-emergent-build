import { useEffect, useState, type FormEvent } from 'react';
import { Heart, Send } from 'lucide-react';
import { Button, Modal } from './ui';
import { useApp } from '../context/AppContext';
import { useAccount } from '../context/AccountContext';
import { useApi } from '../lib/api';

const MAX = 2000;
const field = 'w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none';

export function IdeaModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useApp();
  const { me } = useAccount();
  const api = useApi();
  const [idea, setIdea] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && me) {
      setEmail((e) => e || me.email || '');
      setName((n) => n || me.first_name || '');
    }
    if (open) setSent(false);
  }, [open, me]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/ideas', {
        method: 'POST',
        body: JSON.stringify({ idea: idea.trim(), name: name.trim() || null, email: email.trim() || null, mode: state.guidanceMode }),
      });
      setSent(true);
      setIdea('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your idea.');
    }
    setBusy(false);
  };

  return (
    <Modal open={open} onClose={onClose} title="Share an idea" subtitle="What would make Tame better for you? It goes straight to the person who builds it.">
      {sent ? (
        <div className="py-6 text-center" data-testid="idea-sent">
          <Heart size={22} className="mx-auto text-sage-600" />
          <p className="mt-2 text-sm font-semibold text-ink">Thank you — your idea is on its way.</p>
          <Button size="sm" variant="quiet" className="mt-4" onClick={onClose} data-testid="idea-done-btn">Close</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div>
            <textarea data-testid="idea-text-input" value={idea} onChange={(e) => { setIdea(e.target.value.slice(0, MAX)); setError(''); }}
              rows={5} required placeholder="Your idea…" className={`${field} resize-none leading-relaxed`} />
            <p className="mt-1 text-right text-[11px] text-ink-faint" data-testid="idea-char-count">{idea.length} / {MAX}</p>
          </div>
          <input data-testid="idea-name-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Your name (optional)" className={field} />
          <input data-testid="idea-email-input" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} maxLength={200} placeholder="Your email (optional, so we can reply)" className={field} />
          <p className="text-xs text-ink-faint">Nothing from your journal is ever included.</p>
          {error && <p className="text-xs font-medium text-clay-700" data-testid="idea-error">{error}</p>}
          <Button type="submit" size="sm" disabled={!idea.trim() || busy} data-testid="idea-send-btn">
            <Send size={14} /> {busy ? 'Sending…' : 'Send'}
          </Button>
        </form>
      )}
    </Modal>
  );
}
