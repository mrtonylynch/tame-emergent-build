import { useEffect, useState } from 'react';
import { Moon, Plus, Sparkles } from 'lucide-react';
import { Button, Modal } from './ui';
import { useApp } from '../context/AppContext';
import { planFor } from '../services/storage';
import type { Task } from '../lib/types';

export function EveningReviewModal({ date }: { date: string }) {
  const {
    state,
    markDayReviewed,
    rollOverMustDos,
    toggleTask,
    addDoneWin,
  } = useApp();
  const [open, setOpen] = useState(false);
  const [winDraft, setWinDraft] = useState('');

  const shouldShow =
    state.onboardingComplete &&
    !state.dayReviews[date] &&
    !!state.briefShown[date];

  useEffect(() => {
    if (!shouldShow) return;
    const hour = new Date().getHours();
    if (hour >= 18) setOpen(true);
  }, [shouldShow]);

  const plan = planFor(state, date);
  const mustDoTasks = plan.mustDoIds
    .map((id) => state.tasks.find((t) => t.id === id))
    .filter((t): t is Task => t !== undefined && !t.completed);
  const openBonus = state.tasks.filter(
    (t) => !t.completed && !plan.mustDoIds.includes(t.id),
  );
  const doneWins = state.doneWins.filter((w) => w.date === date);

  const close = () => {
    markDayReviewed(date);
    setOpen(false);
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Review your day"
      subtitle="Two minutes of honest reflection — then rest, guilt-free."
      wide
    >
      <div className="space-y-5">
        <div>
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            <Moon size={13} className="text-sage-600" /> What got done today?
          </h4>
          {mustDoTasks.length === 0 ? (
            <p className="text-sm text-ink-soft">
              Every Must-Do is already checked off — nothing pending. Well done.
            </p>
          ) : (
            <div className="space-y-2">
              {mustDoTasks.map((t) => (
                <label
                  key={t.id}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-canvas px-3.5 py-2.5"
                >
                  <input
                    type="checkbox"
                    onChange={() => toggleTask(t.id)}
                    className="mt-1 h-4 w-4 rounded border-clay-300 accent-sage-600"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{t.text}</span>
                    <span className="text-xs text-ink-faint">
                      Did you actually do this one? Only tick it if it's true — honesty keeps the data useful.
                    </span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {openBonus.length > 0 && (
          <p className="rounded-xl bg-canvas px-4 py-3 text-xs text-ink-soft">
            {openBonus.length} Bonus task{openBonus.length === 1 ? '' : 's'} remain
            untouched — that was always their job. Zero guilt; they exist so your
            mind could let go.
          </p>
        )}

        <div>
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            <Sparkles size={13} className="text-sage-600" /> Unplanned wins — the "Done" List
          </h4>
          {doneWins.length > 0 ? (
            <ul className="mb-2 space-y-1.5">
              {doneWins.map((w) => (
                <li
                  key={w.id}
                  className="flex items-start gap-2 rounded-xl border border-sage-100 bg-sage-50/60 px-3.5 py-2 text-sm text-ink"
                >
                  <Sparkles size={13} className="mt-1 shrink-0 text-sage-600" />
                  {w.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-2 text-xs text-ink-soft">
              Did anything good today that wasn't on a list? It counts — write it down
              so the day gets credit for it.
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!winDraft.trim()) return;
              addDoneWin(winDraft);
              setWinDraft('');
            }}
            className="flex gap-2"
          >
            <input
              value={winDraft}
              onChange={(e) => setWinDraft(e.target.value)}
              placeholder="Something good that wasn't on any list…"
              className="min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
            />
            <Button type="submit" size="sm" variant="secondary" disabled={!winDraft.trim()}>
              <Plus size={13} /> Add
            </Button>
          </form>
        </div>

        {mustDoTasks.length > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-clay-100 bg-clay-50 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-clay-800">
                Carry {mustDoTasks.length} unfinished Must-Do{mustDoTasks.length === 1 ? '' : 's'} into tomorrow?
              </p>
              <p className="text-xs text-clay-700">
                Tomorrow starts with them already on your short list — no re-deciding.
              </p>
            </div>
            <Button
              size="sm"
              variant="warm"
              onClick={() => {
                rollOverMustDos(date);
                close();
              }}
            >
              Carry over
            </Button>
          </div>
        )}

        <Button onClick={close} className="w-full">
          Close my day
        </Button>
      </div>
    </Modal>
  );
}
