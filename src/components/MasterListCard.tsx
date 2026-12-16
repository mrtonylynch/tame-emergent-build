import { useState } from 'react';
import { ChevronDown, Crown, Gift, ListChecks, Minimize2, Plus, ScanEye, Sparkles, Trash2 } from 'lucide-react';
import { Badge, Button, Card, SectionTitle } from './ui';
import { useApp } from '../context/AppContext';
import { useToast } from './Toast';
import { openTasks, planFor } from '../services/storage';
import { batteryZone, coachingFor } from '../lib/coaching';
import type { Task } from '../lib/types';

export const TASK_CATEGORIES = [
  'Home',
  'Work',
  'Fitness',
  'Spiritual/Personal',
  'General',
] as const;

export function MasterListCard({
  date,
  tone,
  onStartRecovery,
}: {
  date: string;
  tone: ReturnType<typeof coachingFor> | null;
  onStartRecovery: () => void;
}) {
  const {
    state,
    addTask,
    toggleTask,
    deleteTask,
    setMustDos,
    setOneThing,
    setSpotlight,
    scaleOneThingDown,
  } = useApp();
  const toast = useToast();
  const [draft, setDraft] = useState('');
  const [category, setCategory] = useState<string>('Home');
  const [filter, setFilter] = useState<string>('All');
  const [listOpen, setListOpen] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const plan = planFor(state, date);
  const open = openTasks(state);
  const zone = batteryZone(plan.batteryLevel);
  const blockScale = zone === 'survival' ? 3 : zone === 'momentum' ? 30 : 17;

  const mustDos = plan.mustDoIds
    .map((id) => state.tasks.find((t) => t.id === id))
    .filter((t): t is Task => t !== undefined && !t.completed);
  const oneThing = plan.oneThingId
    ? state.tasks.find((t) => t.id === plan.oneThingId && !t.completed)
    : undefined;
  const bonus = open.filter(
    (t) => !plan.mustDoIds.includes(t.id) && (filter === 'All' || t.area === filter),
  );
  const parkedCount = open.filter((t) => !plan.mustDoIds.includes(t.id)).length;

  // Gentle nudge: everything planned is done, there's energy to spare,
  // no bonus win earned yet today, and something is parked to pick from.
  const bonusWinEarnedToday = state.tasks.some(
    (t) => t.completed && t.completedAt === date && !plan.mustDoIds.includes(t.id),
  );
  const showNudge =
    !listOpen &&
    !nudgeDismissed &&
    plan.mustDoIds.length > 0 &&
    mustDos.length === 0 &&
    zone !== 'survival' &&
    !bonusWinEarnedToday &&
    parkedCount > 0;

  const spotlightTask = plan.spotlightId
    ? state.tasks.find((t) => t.id === plan.spotlightId && !t.completed) ?? null
    : null;
  const isDimmed = (id: string) => spotlightTask !== null && spotlightTask.id !== id;

  const intensityNote = tone
    ? tone.taskIntensity === 'micro'
      ? 'Your tone today suggests micro-steps — tasks are shown at their smallest useful size.'
      : tone.taskIntensity === 'gentle'
        ? 'Gentle pacing today: pick one concrete step, nothing vague.'
        : 'Standard pacing. Pick your three and start the domino.'
    : 'Pick three honest priorities. Everything else can stay Bonus.';

  const pinTask = (id: string) => {
    if (plan.mustDoIds.length >= 3) {
      toast('You already have 3 Must-Dos. Move one back to Bonus first.', 'amber');
      return;
    }
    setMustDos([...plan.mustDoIds, id]);
    toast('Added to today’s Must-Dos.', 'indigo');
  };

  const dropTask = (task: Task) => {
    deleteTask(task.id);
    toast('One less thing to carry.', 'emerald');
  };

  const crownTask = (id: string) => {
    const ids = plan.mustDoIds.includes(id)
      ? plan.mustDoIds
      : [...plan.mustDoIds, id].slice(-3);
    setMustDos(ids);
    setOneThing(id);
    toast('Lead Domino updated — focus here first.', 'amber');
  };

  return (
    <div className="space-y-6">
      <Card className="rounded-xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-ink">Today’s 3 Must-Dos</h2>
              <Badge tone="sage">{mustDos.length} / 3 selected</Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
              Pick up to 3 from your Master List below. Crown 1 as your Lead Domino.
              Why only 3? Three small wins a day, repeated daily, is how a habit takes root.
            </p>
          </div>
          <Button variant="quiet" size="sm" onClick={onStartRecovery} className="self-start">
            Start 5-Min Resistance Rep
          </Button>
        </div>

        <p className="mt-3 text-xs text-ink-soft">{intensityNote}</p>

        {oneThing && (
          <div className="mt-4 rounded-xl border-2 border-clay-300 bg-clay-50/60 p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <Badge tone="clay"><Crown size={11} /> The ONE Thing · Lead Domino</Badge>
              <span className="hidden text-[11px] font-medium text-clay-900 sm:inline">If this falls, everything else gets easier</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">{oneThing.text}</p>
                <p className="mt-1 text-xs text-clay-800">Micro-win: {oneThing.microTask}</p>
              </div>
              <Button size="sm" variant="primary" onClick={() => toggleTask(oneThing.id)}>Done</Button>
            </div>
          </div>
        )}

        {spotlightTask && (
          <div className="mt-4 flex flex-col gap-2 rounded-xl border border-sage-300 bg-sage-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-sage-700">
                <ScanEye size={12} /> Today's spotlight
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-ink">{spotlightTask.text}</p>
              <p className="text-xs text-sage-700">If you only do this today, you still won.</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button size="sm" onClick={() => toggleTask(spotlightTask.id)}>Done</Button>
              <Button size="sm" variant="secondary" onClick={() => setSpotlight(null)}>Clear</Button>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-2.5">
          {spotlightTask && (
            <p className="text-xs italic text-ink-soft">
              Spotlight on “{spotlightTask.text}” — everything else is gently dimmed until it's done.
            </p>
          )}
          {mustDos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-clay-300 p-5 text-center text-sm text-ink-soft">
              No Must-Dos selected yet. Pick up to <strong>3 tasks</strong> from your Master List below.
            </div>
          ) : (
            mustDos.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                blockScale={blockScale}
                isMustDo
                isOneThing={task.id === plan.oneThingId}
                dimmed={isDimmed(task.id)}
                isSpotlight={spotlightTask?.id === task.id}
                onSpotlight={() => setSpotlight(task.id)}
                onClearSpotlight={() => setSpotlight(null)}
                onToggle={() => toggleTask(task.id)}
                onDelete={() => dropTask(task)}
                onCrown={() => crownTask(task.id)}
                onUnpin={() => setMustDos(plan.mustDoIds.filter((id) => id !== task.id))}
                onShrink={() => {
                  scaleOneThingDown(`Do the smallest 2-minute piece of "${task.text}"`);
                  toast('Shrunk to a 2-minute micro-win — that counts as a real start.');
                }}
              />
            ))
          )}
        </div>
      </Card>

      <Card className="rounded-xl p-5 sm:p-6">
        <button
          onClick={() => setListOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 text-left"
          aria-expanded={listOpen}
        >
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-ink">
              Master To-Do List <span className="font-semibold text-ink-soft">(Bonus Zone)</span>
              <Badge tone="neutral">{parkedCount} parked</Badge>
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              {parkedCount === 0
                ? 'Nothing parked — your mind is clear. Stray thoughts land here so they stop circling.'
                : `${parkedCount} thought${parkedCount === 1 ? '' : 's'} resting here — out of your head, out of your sight. Zero guilt if untouched today.`}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink-soft hover:border-sage-300 hover:text-ink">
            {listOpen ? 'Hide list' : 'Show list'}
            <ChevronDown size={14} className={`transition-transform ${listOpen ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {showNudge && (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-sage-200 bg-sage-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-sm font-medium text-sage-800">
              <Sparkles size={15} className="shrink-0 text-sage-600" />
              All Must-Dos done and you've got energy to spare — fancy earning a bonus win?
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Button size="sm" variant="secondary" onClick={() => setNudgeDismissed(true)}>
                Not now
              </Button>
              <Button size="sm" onClick={() => setListOpen(true)}>
                Show me
              </Button>
            </div>
          </div>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!draft.trim()) return;
            addTask(draft, category);
            setDraft('');
            toast('Parked in the guilt-free Bonus Zone — mind cleared!');
          }}
          className="mt-4 flex flex-col gap-2.5 rounded-xl border border-line bg-canvas p-3 sm:flex-row"
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Got a stray thought or task? Dump it here so your mind stays clear…"
            className="min-w-0 flex-1 rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
          />
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Task category"
              className="rounded-xl border border-line bg-card px-3 py-2.5 text-xs font-medium text-ink-soft focus:border-sage-500 focus:outline-none"
            >
              {TASK_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <Button type="submit" size="sm" disabled={!draft.trim()}>+ Park Task</Button>
          </div>
        </form>

        {listOpen && (
          <>
            <div className="mb-3 mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold">
              {['All', ...TASK_CATEGORIES.filter((item) => item !== 'General')].map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 ${filter === item ? 'bg-sage-600 text-white' : 'bg-canvas text-ink-soft hover:bg-clay-50'}`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {bonus.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line p-5 text-center text-xs text-ink-faint">No bonus tasks in this view. Your mind is clear.</div>
              ) : bonus.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  blockScale={blockScale}
                  isMustDo={false}
                  isOneThing={false}
                  dimmed={isDimmed(task.id)}
                  isSpotlight={spotlightTask?.id === task.id}
                  onSpotlight={() => setSpotlight(task.id)}
                  onClearSpotlight={() => setSpotlight(null)}
                  onToggle={() => toggleTask(task.id)}
                  onDelete={() => dropTask(task)}
                  onPin={() => pinTask(task.id)}
                  onCrown={() => crownTask(task.id)}
                  onShrink={() => {
                    scaleOneThingDown(`Do the smallest 2-minute piece of "${task.text}"`);
                    toast('Shrunk to a 2-minute micro-win — that counts as a real start.');
                  }}
                />
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function TaskRow({
  task,
  blockScale,
  isMustDo,
  isOneThing,
  dimmed,
  isSpotlight,
  onToggle,
  onDelete,
  onPin,
  onCrown,
  onUnpin,
  onShrink,
  onSpotlight,
  onClearSpotlight,
}: {
  task: Task;
  blockScale: number;
  isMustDo: boolean;
  isOneThing: boolean;
  dimmed: boolean;
  isSpotlight: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onPin?: () => void;
  onCrown?: () => void;
  onUnpin?: () => void;
  onShrink?: () => void;
  onSpotlight?: () => void;
  onClearSpotlight?: () => void;
}) {
  return (
    <div className={`group rounded-xl border p-3.5 transition ${
      isSpotlight
        ? 'border-sage-400 bg-sage-50 shadow-sm'
        : isOneThing
          ? 'border-clay-300 bg-clay-50/60'
          : isMustDo
            ? 'border-line bg-canvas/70'
            : 'border-line/90 bg-card hover:border-clay-200'
    } ${dimmed ? 'opacity-40' : 'opacity-100'}`}>
      <div className="flex items-start justify-between gap-3">
        <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
          <input type="checkbox" checked={task.completed} onChange={onToggle} className="mt-1 h-4 w-4 rounded border-clay-300 accent-sage-600" />
          <span className="min-w-0">
            <span className={`block text-sm font-bold ${task.completed ? 'text-ink-faint line-through' : 'text-ink'}`}>{task.text}</span>
            <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-ink-soft">
              <span className="rounded-md border border-line bg-card px-2 py-0.5 font-semibold">{task.area}</span>
              <span>~{Math.min(blockScale, Math.max(2, task.minutes))} min</span>
            </span>
          </span>
        </label>
        <div className="flex shrink-0 items-center gap-1.5">
          {onSpotlight && (
            <button
              onClick={isSpotlight ? onClearSpotlight : onSpotlight}
              title={isSpotlight ? 'Clear spotlight' : 'Spotlight: make this the one that makes the rest of the day feel lighter'}
              aria-label={isSpotlight ? 'Clear spotlight' : 'Spotlight this task'}
              className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold ${
                isSpotlight
                  ? 'border-sage-400 bg-sage-100 text-sage-800'
                  : 'border-line bg-card text-ink-soft hover:border-sage-300 hover:text-sage-700'
              }`}
            >
              <ScanEye size={13} /> <span className="hidden md:inline">{isSpotlight ? 'Clear' : 'Spotlight'}</span>
            </button>
          )}
          {onPin && <button onClick={onPin} title="Make Must-Do" className="rounded-lg border border-sage-200 bg-sage-50 px-2 py-1.5 text-[11px] font-bold text-sage-700 hover:bg-sage-100"><ListChecks size={13} /> <span className="hidden md:inline">Must-Do</span></button>}
          {onCrown && !isOneThing && <button onClick={onCrown} title="Make ONE Thing" className="rounded-lg border border-clay-200 bg-clay-50 px-2 py-1.5 text-[11px] font-bold text-clay-800"><Crown size={13} /> <span className="hidden md:inline">ONE Thing</span></button>}
          {onUnpin && <button onClick={onUnpin} title="Move back to Bonus" className="rounded-lg border border-line bg-card px-2 py-1.5 text-[11px] font-semibold text-ink-soft hover:bg-canvas"><Gift size={13} /> <span className="hidden md:inline">To Bonus</span></button>}
          {onShrink && !task.completed && <button onClick={onShrink} title="Make it smaller — shrink this to a 2-minute micro-win" className="rounded-lg border border-line bg-card px-2 py-1.5 text-[11px] font-semibold text-ink-soft hover:bg-sage-50 hover:text-sage-700"><Minimize2 size={13} /> <span className="hidden md:inline">Smaller</span></button>}
          <button onClick={onDelete} title="Drop it — one less thing to carry" className="rounded-lg p-1.5 text-ink-faint hover:bg-clay-50 hover:text-clay-700" aria-label="Drop task"><Trash2 size={14} /></button>
        </div>
      </div>
    </div>
  );
}
