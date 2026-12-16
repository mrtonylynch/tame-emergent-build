import { Fragment, useMemo, useState } from 'react';
import { Search, Sparkles, Trash2 } from 'lucide-react';
import { Badge, Modal } from '../ui';
import { useApp } from '../../context/AppContext';
import type { ToneState } from '../../lib/types';

const TONES: ToneState[] = ['Overwhelmed', 'Exhausted', 'Anxious', 'Scattered', 'Determined', 'Hopeful', 'Neutral'];
const field = 'rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-sage-300 focus:outline-none';

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return (
    <>
      {parts.map((p, i) =>
        p.toLowerCase() === q.toLowerCase()
          ? <mark key={i} className="rounded bg-sage-100 px-0.5 text-sage-900">{p}</mark>
          : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}

export function JournalHistory({ open, onClose, today }: { open: boolean; onClose: () => void; today: string }) {
  const { state, updateJournal } = useApp();
  const [q, setQ] = useState('');
  const [tone, setTone] = useState<'all' | ToneState>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const query = q.trim();

  const entries = useMemo(
    () => [...state.journal]
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt.localeCompare(a.createdAt)))
      .filter((e) => (!query || e.text.toLowerCase().includes(query.toLowerCase()))
        && (tone === 'all' || e.tone === tone)
        && (!from || e.date >= from)
        && (!to || e.date <= to)),
    [state.journal, query, tone, from, to],
  );

  return (
    <Modal open={open} onClose={onClose} title="Your journal" subtitle="Every entry, newest first. Only you can read this." wide>
      <div className="mb-4 space-y-2">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input data-testid="journal-search-input" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search your entries" className={`${field} w-full pl-9`} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select data-testid="journal-tone-filter" value={tone} onChange={(e) => setTone(e.target.value as typeof tone)} className={field}>
            <option value="all">All tones</option>
            {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <label className="flex items-center gap-1.5 text-xs text-ink-soft">From
            <input data-testid="journal-date-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={field} />
          </label>
          <label className="flex items-center gap-1.5 text-xs text-ink-soft">To
            <input data-testid="journal-date-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={field} />
          </label>
        </div>
      </div>
      <p className="mb-2 text-xs text-ink-faint" data-testid="journal-history-count">
        {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
      </p>
      <div className="space-y-3">
        {entries.length === 0 && <p className="text-sm text-ink-soft">No entries match.</p>}
        {entries.map((entry) => (
          <div key={entry.id} data-testid="journal-history-entry"
            className={`rounded-xl border px-4 py-3 ${entry.date === today ? 'border-sage-300 bg-sage-50' : 'border-line bg-canvas'}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink-soft">
                {new Date(`${entry.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                {entry.date === today ? ' · today' : ''}
              </span>
              <div className="flex items-center gap-2">
                <Badge tone={entry.tone === 'Determined' || entry.tone === 'Hopeful' ? 'sage' : entry.tone === 'Neutral' ? 'neutral' : 'clay'}>
                  <Sparkles size={11} /> {entry.tone}
                </Badge>
                {confirmId === entry.id ? (
                  <span className="flex items-center gap-1 text-xs">
                    <button data-testid="journal-entry-delete-confirm" onClick={() => { updateJournal((all) => all.filter((x) => x.id !== entry.id)); setConfirmId(null); }}
                      className="rounded-full border border-line px-2 py-0.5 font-semibold text-ink hover:bg-card">Delete</button>
                    <button onClick={() => setConfirmId(null)} className="px-1 text-ink-faint hover:text-ink">Keep</button>
                  </span>
                ) : (
                  <button data-testid="journal-entry-delete" aria-label="Delete entry" onClick={() => setConfirmId(entry.id)}
                    className="rounded-full p-1 text-ink-faint hover:bg-card hover:text-ink"><Trash2 size={13} /></button>
                )}
              </div>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
              {entry.text ? <Highlight text={entry.text} q={query} /> : <span className="italic text-ink-faint">Mood check-in only</span>}
            </p>
          </div>
        ))}
      </div>
    </Modal>
  );
}
