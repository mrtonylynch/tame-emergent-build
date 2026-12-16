import { useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { Button, Card } from './ui';
import { useApp } from '../context/AppContext';
import { useToast } from './Toast';

/**
 * The "Done" List — an anti-to-do list. Wins you never planned still count;
 * writing one down makes it visible proof of forward motion.
 */
export function DoneListCard({ date }: { date: string }) {
  const { state, addDoneWin, deleteDoneWin } = useApp();
  const toast = useToast();
  const [draft, setDraft] = useState('');

  const todays = state.doneWins.filter((w) => w.date === date);
  const earlier = state.doneWins.filter((w) => w.date !== date).slice(0, 5);

  return (
    <Card className="rounded-xl p-5 sm:p-6">
      <div className="mb-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <Sparkles size={18} className="text-sage-600" /> Your "Done" List
        </h2>
        <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
          Anything good you did today that wasn't on a list — note it here. Why?
          Planned wins get checked off; these would otherwise vanish. Writing
          them down is how you see you're moving forward even on messy days.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          addDoneWin(draft);
          setDraft('');
          toast('Recorded — that counted, even if nobody saw it.');
        }}
        className="mb-4 flex gap-2"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="e.g. Answered that email I'd been avoiding…"
          className="min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
        />
        <Button type="submit" size="sm" disabled={!draft.trim()}>
          + Add win
        </Button>
      </form>

      {todays.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line p-4 text-center text-xs text-ink-faint">
          Nothing logged yet today. Unplanned wins count double — they happened
          with zero pressure.
        </div>
      ) : (
        <ul className="space-y-2">
          {todays.map((w) => (
            <li
              key={w.id}
              className="group flex items-start justify-between gap-3 rounded-xl border border-line bg-canvas/70 px-3.5 py-2.5"
            >
              <span className="flex items-start gap-2 text-sm text-ink">
                <span className="mt-0.5 text-sage-600">
                  <Sparkles size={13} />
                </span>
                {w.text}
              </span>
              <button
                onClick={() => deleteDoneWin(w.id)}
                aria-label="Remove win"
                className="rounded-lg p-1 text-ink-faint opacity-0 transition group-hover:opacity-100 hover:bg-clay-50 hover:text-clay-700"
              >
                <Trash2 size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {earlier.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-semibold text-ink-faint hover:text-ink-soft">
            Earlier wins ({state.doneWins.length - todays.length})
          </summary>
          <ul className="mt-2 space-y-1.5">
            {earlier.map((w) => (
              <li key={w.id} className="flex items-start justify-between gap-3 text-xs text-ink-soft">
                <span>
                  {w.text}
                  <span className="ml-2 text-ink-faint">{w.date}</span>
                </span>
                <button
                  onClick={() => deleteDoneWin(w.id)}
                  aria-label="Remove win"
                  className="rounded p-0.5 text-ink-faint hover:text-clay-700"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Card>
  );
}
