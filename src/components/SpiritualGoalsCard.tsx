import { useState } from 'react';
import { BookOpen, Check, ChevronDown, ExternalLink, Plus, Sprout, Trash2 } from 'lucide-react';
import { Badge, Button, Card, SectionTitle } from './ui';
import { useApp } from '../context/AppContext';
import { FRUITS_OF_THE_SPIRIT, fruitStudyFor } from '../lib/scripture';

export function SpiritualGoalsCard() {
  const { state, addSpiritualGoal, bumpSpiritualGoal, deleteSpiritualGoal, setFruitOfTheMonth, setFruitReflection } = useApp();
  const [text, setText] = useState('');
  const [target, setTarget] = useState(7);
  const [adding, setAdding] = useState(false);

  const fruit = state.fruitOfTheMonth;
  const study = fruit ? fruitStudyFor(fruit) : null;

  return (
    <Card className="animate-fade-up p-6">
      <SectionTitle
        icon={Sprout}
        title="Spiritual Goals"
        subtitle={`“The fruitage of the spirit is love, joy, peace, long-suffering, kindness, goodness, faith, mildness, self-control.” — Gal. 5:22, 23`}
        right={
          !adding ? (
            <Button size="sm" variant="secondary" onClick={() => setAdding(true)}>
              <Plus size={13} /> Add goal
            </Button>
          ) : undefined
        }
      />

      {/* Fruit of the month picker */}
      <div className="mt-4 rounded-xl border border-sage-100 bg-sage-50 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">
          Fruit I'm working on this month
        </p>
        <div className="mt-2 flex items-center gap-2">
          <div className="relative flex-1 max-w-xs">
            <select
              value={fruit ?? ''}
              onChange={(e) => setFruitOfTheMonth(e.target.value || null)}
              className="w-full appearance-none rounded-xl border border-line bg-card px-3 py-2 pr-8 text-sm text-ink focus:border-sage-300 focus:outline-none"
            >
              <option value="">— Pick one —</option>
              {FRUITS_OF_THE_SPIRIT.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          </div>
          {fruit && (
            <Button size="sm" variant="quiet" onClick={() => setFruitOfTheMonth(null)}>
              Clear
            </Button>
          )}
        </div>
        {study && <p className="mt-2 text-xs leading-relaxed text-ink-soft">{study.blurb}</p>}
      </div>

      {/* Personal study links for the chosen fruit */}
      {fruit && study && study.links.length > 0 && (
        <div className="mt-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <BookOpen size={12} /> Personal study on {fruit}
          </p>
          <div className="mt-2 space-y-2">
            {study.links.map((l) => (
              <div key={l.url} className="rounded-xl border border-line bg-canvas px-4 py-3">
                <p className="text-sm font-medium text-ink">{l.title}</p>
                <p className="text-xs text-ink-faint">{l.source}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{l.description}</p>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
                >
                  Read on jw.org <ExternalLink size={11} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Personal reflections on this month's fruit */}
      {fruit && (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
            My reflections on {fruit.toLowerCase()} this month
          </p>
          <textarea
            value={state.fruitReflections[fruit] ?? ''}
            onChange={(e) => setFruitReflection(fruit, e.target.value)}
            rows={3}
            placeholder={`How am I displaying ${fruit.toLowerCase()} — at home, in the ministry, with myself? Small honest notes are enough.`}
            className="mt-2 w-full resize-none rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none"
          />
          <p className="mt-1 text-xs text-ink-faint">Saved as you type — only you can see this. Each fruit keeps its own notes.</p>
        </div>
      )}

      {/* Goals list */}
      <div className="mt-5 space-y-2">
        {state.spiritualGoals.length === 0 && !adding && (
          <p className="text-sm text-ink-soft">
            Set a small, checkable goal — e.g. "personal reading 5 times this week" or "comment at the meeting".
          </p>
        )}
        {state.spiritualGoals.map((g) => {
          const done = g.progress >= g.target;
          return (
            <div
              key={g.id}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${done ? 'border-sage-200 bg-sage-50' : 'border-line bg-canvas'}`}
            >
              <button
                onClick={() => !done && bumpSpiritualGoal(g.id)}
                disabled={done}
                aria-label="Log one step"
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  done ? 'bg-sage-600 text-white' : 'border border-sage-300 text-sage-700 hover:bg-sage-100'
                }`}
              >
                {done ? <Check size={14} /> : g.progress}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm ${done ? 'text-ink' : 'text-ink'} ${done ? 'font-medium' : ''}`}>{g.text}</p>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-clay-100">
                  <div
                    className="h-full rounded-full bg-sage-500 transition-all"
                    style={{ width: `${Math.min(100, (g.progress / g.target) * 100)}%` }}
                  />
                </div>
              </div>
              <Badge tone={done ? 'sage' : 'neutral'}>
                {g.progress}/{g.target}
              </Badge>
              <button
                onClick={() => deleteSpiritualGoal(g.id)}
                aria-label="Delete goal"
                className="rounded-lg p-1.5 text-ink-faint hover:bg-clay-50 hover:text-clay-700"
              >
                <Trash2 size={14} />
              </button>
            </div>
          );
        })}
      </div>

      {adding && (
        <div className="mt-3 rounded-xl border border-line bg-canvas p-4">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Daily Bible reading — 7 days this week"
            className="w-full rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-3">
            <label className="text-xs text-ink-soft" htmlFor="sg-target">Times to check off:</label>
            <input
              id="sg-target"
              type="number"
              min={1}
              max={31}
              value={target}
              onChange={(e) => setTarget(Math.max(1, Math.min(31, Number(e.target.value) || 1)))}
              className="w-16 rounded-lg border border-line bg-card px-2 py-1.5 text-sm text-ink focus:border-sage-300 focus:outline-none"
            />
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="quiet" onClick={() => { setAdding(false); setText(''); }}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  if (!text.trim()) return;
                  addSpiritualGoal(text.trim(), target);
                  setText('');
                  setTarget(7);
                  setAdding(false);
                }}
                disabled={!text.trim()}
              >
                Add goal
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
