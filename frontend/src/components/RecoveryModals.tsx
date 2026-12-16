import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Home,
  LifeBuoy,
  ShowerHead,
  Trash2,
} from 'lucide-react';
import { Button, Modal } from './ui';
import { useApp } from '../context/AppContext';
import { useToast } from './Toast';
import { recoveryResetCopy, stallReasonCopy } from '../lib/coaching';
import { jwTipForMoment, usesScripture, verseForMoment } from '../lib/scripture';
import { todayKey } from '../services/storage';
import type { StallReason } from '../lib/types';

const STALL_REASONS: StallReason[] = [
  'exhaustion',
  'task_too_big',
  'visual_overwhelm',
  'perfectionism',
];

export function RecoveryModal({
  open,
  onClose,
  onStartTimer,
}: {
  open: boolean;
  onClose: () => void;
  onStartTimer: () => void;
}) {
  const { state, logStall, logResistanceRep, scaleOneThingDown } = useApp();
  const [step, setStep] = useState(0);
  const [gaveFiveMinutes, setGaveFiveMinutes] = useState<boolean | null>(null);

  const dayIndex = new Date().getDate();
  const mode = state.guidanceMode;
  const todayPlan = state.plans[todayKey()];
  const oneThingTask =
    state.tasks.find((t) => t.id === todayPlan?.oneThingId) ??
    state.tasks.find((t) => !t.completed) ??
    null;

  const resetCopy = recoveryResetCopy(
    mode,
    dayIndex,
    oneThingTask ? `open "${oneThingTask.text}" and do only ${oneThingTask.microTask.toLowerCase()}` : 'write one sentence about the task on paper',
  );

  const close = () => {
    setStep(0);
    setGaveFiveMinutes(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="I Failed — Help"
      subtitle="This is a pit stop, not a verdict. Let's find the smallest next move."
      wide
    >
      {step === 0 && (
        <div className="space-y-5">
          <div className="rounded-xl bg-clay-50 px-4 py-3 text-sm text-clay-800">
            Procrastination is not a character flaw — it's Resistance, an
            external force. It loses the moment you give the task 5 honest
            minutes.
          </div>
          <p className="text-sm text-ink">
            <span className="font-medium">Step 1 — The 5-Minute Resistance Filter:</span>{' '}
            have you given the smallest piece of this task just 5 minutes yet?
          </p>
          <div className="flex gap-3">
            <Button
              className="flex-1"
              onClick={() => {
                setGaveFiveMinutes(false);
                onStartTimer();
                setStep(1);
              }}
            >
              Not yet — start my 5-min timer
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setGaveFiveMinutes(true);
                setStep(1);
              }}
            >
              Yes, I tried
            </Button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div className="rounded-xl bg-sage-50 px-4 py-3 text-sm text-sage-800">
            You pressed "I Failed - Help" instead of walking away. That is
            exactly how resistance reps are built — this button <em>is</em> the
            win.
          </div>
          <p className="text-sm text-ink">
            <span className="font-medium">Step 2 — Data, not verdict.</span> What
            actually stalled you? This becomes neutral diagnostic data, nothing
            more.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {STALL_REASONS.map((r) => {
              const info = stallReasonCopy(r);
              return (
                <button
                  key={r}
                  onClick={() => {
                    logStall({ reason: r, note: gaveFiveMinutes ? 'tried first' : 'fresh stall' });
                    logResistanceRep('recovery', `Stall logged: ${info.label}`);
                    setStep(2);
                  }}
                  className="rounded-xl border border-line bg-card px-4 py-3 text-left text-sm font-medium text-ink hover:border-sage-300 hover:bg-sage-50"
                >
                  {info.label}
                  {info.quote && (
                    <span className="mt-1.5 block text-[11px] font-normal italic leading-snug text-ink-faint">
                      {info.quote}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <p className="text-sm text-ink">
            <span className="font-medium">Step 3 — Minimum Viable Reset.</span>{' '}
            Today's ONE Thing shrinks to an effortless 2-minute micro-win.
          </p>
          <div className="rounded-xl bg-canvas px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
              {resetCopy.label}
            </p>
            <p className="mt-1 text-sm text-ink">{resetCopy.body}</p>
          </div>
          {usesScripture(mode) && (
            <p className="text-xs text-ink-faint italic">
              "{verseForMoment(mode, dayIndex).text}" — {verseForMoment(mode, dayIndex).ref}
            </p>
          )}
          {mode === 'jw_tips' && (
            <p className="text-xs text-ink-faint">{jwTipForMoment(dayIndex)}</p>
          )}
          <Button
            className="w-full"
            onClick={() => {
              scaleOneThingDown(
                oneThingTask ? oneThingTask.microTask : 'Two-minute version',
              );
              close();
            }}
          >
            Accept my 2-minute win <ArrowRight size={15} />
          </Button>
        </div>
      )}
    </Modal>
  );
}

export function ClutterModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { addTask, logResistanceRep } = useApp();
  const toast = useToast();
  const [tab, setTab] = useState<'mind' | 'room'>('mind');
  const [dump, setDump] = useState('');

  const roomSteps = ['Trash', 'Dishes', 'Laundry', 'Surfaces'];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Clutter Triage"
      subtitle="Clear a little space so the work has somewhere to land."
      wide
    >
      <div className="mb-5 flex gap-2">
        <button
          onClick={() => setTab('mind')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${
            tab === 'mind'
              ? 'border-sage-400 bg-sage-50 text-sage-700'
              : 'border-line text-ink-soft hover:bg-sage-50'
          }`}
        >
          <Brain size={15} /> Mind Clutter
        </button>
        <button
          onClick={() => setTab('room')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${
            tab === 'room'
              ? 'border-sage-400 bg-sage-50 text-sage-700'
              : 'border-line text-ink-soft hover:bg-sage-50'
          }`}
        >
          <Home size={15} /> Room Clutter
        </button>
      </div>

      {tab === 'mind' ? (
        <div className="space-y-4">
          <p className="text-sm text-ink-soft">
            Dump the mental tabs onto your Master List, then pick just{' '}
            <span className="font-medium text-ink">1 action</span> to take on any
            single item.
          </p>
          <textarea
            value={dump}
            onChange={(e) => setDump(e.target.value)}
            rows={4}
            placeholder="Everything swirling in your head — one item per line…"
            className="w-full resize-none rounded-xl border border-line bg-canvas px-4 py-3 text-sm focus:border-sage-300 focus:outline-none"
          />
          <Button
            className="w-full"
            disabled={!dump.trim()}
            onClick={() => {
              dump
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean)
                .forEach((l) => addTask(l, 'Mind clutter'));
              logResistanceRep('triage', 'Mind clutter dumped to Master List');
              toast(`Parked ${dump.split('\n').filter((l) => l.trim()).length} thoughts into your Bonus Zone!`);
              setDump('');
              onClose();
            }}
          >
            <LifeBuoy size={15} /> Dump to Master List
          </Button>
        </div>
      ) : (
        <RoomTriage
          onRep={(label) => {
            logResistanceRep('triage', `Room clutter round: ${label}`);
            toast(`3-minute ${label.toLowerCase()} sprint done — +1 rep!`);
          }}
        />
      )}
    </Modal>
  );
}

function RoomTriage({ onRep }: { onRep: (label: string) => void }) {
  const roomSteps = ['Trash', 'Dishes', 'Laundry', 'Surfaces'];
  const [active, setActive] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          if (active !== null) onRep(roomSteps[active]);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [running, active, onRep]);

  const pickRound = (i: number) => {
    setActive(i);
    setSecondsLeft(180);
    setRunning(false);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        Don't clean the whole room. One category at a time, 3 minutes each —
        the timer below runs the sprint for you.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {roomSteps.map((s, i) => (
          <button
            key={s}
            onClick={() => pickRound(i)}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
              active === i
                ? 'border-sage-400 bg-sage-50'
                : 'border-line bg-card hover:border-sage-300 hover:bg-sage-50'
            }`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-50 text-sage-600">
              {i === 0 ? <Trash2 size={15} /> : i === 1 ? <ShowerHead size={15} /> : <Home size={15} />}
            </span>
            <span>
              <span className="block text-sm font-medium text-ink">{s}</span>
              <span className="block text-xs text-ink-faint">3-minute round</span>
            </span>
          </button>
        ))}
      </div>

      {active !== null && (
        <div className="animate-fade-up rounded-2xl bg-ink px-4 py-4 text-center text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-sage-300">
            Round: {roomSteps[active]}
          </p>
          <p className="my-1 font-mono text-3xl font-bold tabular-nums">{mm}:{ss}</p>
          <div className="mt-2 flex justify-center gap-2">
            <Button
              size="sm"
              onClick={() => setRunning((r) => !r)}
              disabled={secondsLeft === 0}
            >
              {running ? 'Pause' : secondsLeft === 180 ? 'Start 3-Minute Sprint' : 'Resume'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setRunning(false);
                if (secondsLeft > 0) onRep(roomSteps[active]);
                setSecondsLeft(0);
              }}
            >
              I pushed through!
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
