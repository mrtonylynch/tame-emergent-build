import { useState } from 'react';
import { Anchor, BookOpen, Pin, PinOff, CheckCircle2 } from 'lucide-react';
import { Button, Card } from './ui';
import { useApp } from '../context/AppContext';
import { useToast } from './Toast';
import { planFor } from '../services/storage';

/**
 * "Today's Anchor" — one calm strip above the task list. If only this gets
 * done today, the day still counts.
 * JW mode: the 10-verse daily Bible reading is the anchor.
 * Other modes: the ONE Thing, plus an optional pinnable personal anchor
 * (a 10-minute walk, read 5 pages…).
 */
export function AnchorStrip({ date }: { date: string }) {
  const { state, markVersesRead, setPersonalAnchor, togglePersonalAnchorPin, setOneThing } = useApp();
  const toast = useToast();
  const [anchorDraft, setAnchorDraft] = useState('');
  const [editing, setEditing] = useState(false);

  const isJw = state.guidanceMode === 'jw';
  const plan = planFor(state, date);
  const oneThing = plan.oneThingId
    ? state.tasks.find((t) => t.id === plan.oneThingId && !t.completed)
    : undefined;
  const anchor = state.personalAnchor;

  return (
    <Card className="rounded-xl border-2 border-sage-200 bg-sage-50/50 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-600 text-white shadow-sm">
          <Anchor size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-sage-700">
            Today's Anchor
          </p>
          <p className="text-sm font-semibold text-ink">
            If you only do this today, you still won.
          </p>

          {isJw ? (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-sm text-ink">
                <BookOpen size={15} className="shrink-0 text-sage-600" />
                Read your 10 Bible verses for the day — your spiritual anchor.
              </p>
              {plan.versesRead ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-card px-3 py-1.5 text-xs font-bold text-sage-700">
                  <CheckCircle2 size={13} /> Anchored — verses read today
                </span>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    markVersesRead();
                    toast('Anchor set — 10 verses read. Day won, whatever else happens.');
                  }}
                >
                  Mark verses read
                </Button>
              )}
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              {oneThing ? (
                <p className="text-sm text-ink">
                  Your ONE Thing: <span className="font-bold">{oneThing.text}</span>{' '}
                  <button
                    onClick={() => {
                      setOneThing(null);
                      toast('Anchor cleared — pick another ONE Thing whenever you like.');
                    }}
                    className="ml-1 text-xs font-medium text-ink-faint underline hover:text-ink-soft"
                  >
                    clear
                  </button>
                </p>
              ) : (
                <p className="text-sm text-ink-soft">
                  No ONE Thing crowned yet — crown one below and it becomes today's anchor.
                </p>
              )}

              {editing ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!anchorDraft.trim()) return;
                    setPersonalAnchor(anchorDraft);
                    setAnchorDraft('');
                    setEditing(false);
                    toast('Personal anchor saved — small and repeatable wins.');
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={anchorDraft}
                    onChange={(e) => setAnchorDraft(e.target.value)}
                    placeholder="e.g. 10-minute walk, or read 5 pages…"
                    className="min-w-0 flex-1 rounded-xl border border-line bg-card px-3.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
                  />
                  <Button type="submit" size="sm" disabled={!anchorDraft.trim()}>
                    Save
                  </Button>
                </form>
              ) : anchor ? (
                <div className="flex flex-col gap-2 rounded-xl border border-line bg-card px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-sm text-ink">
                    {anchor.pinned ? (
                      <Pin size={13} className="shrink-0 rotate-45 text-sage-600" />
                    ) : (
                      <PinOff size={13} className="shrink-0 text-ink-faint" />
                    )}
                    <span>
                      {anchor.text}
                      {!anchor.pinned && (
                        <span className="ml-2 text-xs text-ink-faint">unpinned — just there if you want it</span>
                      )}
                    </span>
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={togglePersonalAnchorPin}>
                      {anchor.pinned ? 'Unpin' : 'Pin'}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                      Edit
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="text-xs font-semibold text-sage-700 underline hover:text-sage-800"
                >
                  + Add a personal anchor (a 10-minute walk, read 5 pages…)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
