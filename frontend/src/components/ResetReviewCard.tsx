import { useEffect, useRef, useState } from 'react';
import { CalendarClock, ChevronDown } from 'lucide-react';
import { Button } from './ui';
import { useApp } from '../context/AppContext';
import { describeRhythm, nextResetDate, rhythmDue } from '../lib/rhythm';

const FREQUENCY_COPY: Record<string, string> = {
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
  custom: 'stretch',
};

export function ResetReviewCard({ today }: { today: string }) {
  const { state, saveResetReview, setResetRhythm } = useApp();
  const rhythm = state.resetRhythm;
  const due = rhythmDue(rhythm, today);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const savedForToday = state.resetReviews[today];
  const nextAfter = nextResetDate({ ...rhythm, lastCompleted: today });

  useEffect(() => {
    if (open) areaRef.current?.focus();
  }, [open]);

  // Never due, or already written today: stay completely quiet.
  if (!due && !savedForToday) return null;

  const save = () => {
    saveResetReview(today, text.trim());
    setOpen(false);
    setText('');
  };

  return (
    <section
      className="rounded-2xl border border-sage-200 bg-sage-50/60 p-5"
      aria-label="Reset review"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-600 text-white">
          <CalendarClock size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg font-semibold text-ink">
            {savedForToday
              ? `Your ${FREQUENCY_COPY[rhythm.frequency] ?? 'reset'} review is saved`
              : `A quiet ${FREQUENCY_COPY[rhythm.frequency] ?? 'reset'} review, whenever you are ready`}
          </h3>
          <p className="mt-0.5 text-sm text-ink-soft">
            {savedForToday
              ? `Next one arrives ${
                  nextAfter
                    ? nextAfter.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'on your next reset day'
                }. Nothing is overdue — this is not a deadline.`
              : `Here is what this stretch taught you. No score, no judgment — just notice what worked, release what no longer matters, and pick what deserves attention next. Your rhythm: ${describeRhythm(rhythm).toLowerCase()}.`}
          </p>

          {!open && !savedForToday && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => setOpen(true)}>
                Open my review
              </Button>
              <button
                onClick={() => setResetRhythm({ paused: true })}
                className="rounded-lg px-3 py-2 text-xs font-medium text-ink-faint transition-colors hover:text-ink"
              >
                Not now — pause reviews
              </button>
            </div>
          )}

          {open && (
            <div className="mt-3 animate-fade-up space-y-3">
              <textarea
                ref={areaRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={5}
                placeholder="What worked? What dragged? What is the one thing worth focusing on next?"
                className="w-full resize-none rounded-xl border border-line bg-card px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={save} disabled={!text.trim()}>
                  Save this review
                </Button>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-ink-faint transition-colors hover:text-ink"
                >
                  Keep it open for later
                </button>
              </div>
            </div>
          )}

          {savedForToday && (
            <details className="mt-3">
              <summary className="flex cursor-pointer items-center gap-1 text-xs font-medium text-ink-soft">
                <ChevronDown size={13} /> What you wrote
              </summary>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-card px-4 py-3 text-sm leading-relaxed text-ink">
                {savedForToday}
              </p>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
