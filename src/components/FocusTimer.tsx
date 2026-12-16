import { useEffect, useRef, useState } from 'react';
import { Check, Play, RotateCcw, Timer } from 'lucide-react';
import { Button } from './ui';
import { useApp } from '../context/AppContext';

const INTERVALS = [5, 10, 15, 20, 30, 40, 60];

type Phase = 'idle' | 'running' | 'paused' | 'finished';

export function FocusTimer({ autoStart }: { autoStart?: { minutes: number; nonce: number } | null }) {
  const { logFocusSession } = useApp();
  const [minutes, setMinutes] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [phase, setPhase] = useState<Phase>('idle');
  const [showCompletion, setShowCompletion] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!autoStart) return;
    setMinutes(autoStart.minutes);
    setSecondsLeft(autoStart.minutes * 60);
    setPhase('running');
    setShowCompletion(false);
  }, [autoStart?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase !== 'running') return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setPhase('finished');
          setShowCompletion(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [phase]);

  // Log the rep exactly once when the timer completes.
  const loggedRef = useRef(false);
  useEffect(() => {
    if (phase === 'finished' && !loggedRef.current) {
      loggedRef.current = true;
      logFocusSession(minutes);
    }
    if (phase !== 'finished') loggedRef.current = false;
  }, [phase, minutes, logFocusSession]);

  const start = () => {
    if (phase === 'idle') setSecondsLeft(minutes * 60);
    setPhase('running');
  };
  const pause = () => setPhase('paused');
  const reset = () => {
    setPhase('idle');
    setSecondsLeft(minutes * 60);
    setShowCompletion(false);
  };
  const pick = (m: number) => {
    setMinutes(m);
    setSecondsLeft(m * 60);
    setPhase('idle');
    setShowCompletion(false);
  };

  const total = minutes * 60;
  const progress = phase === 'idle' ? 0 : 1 - secondsLeft / total;
  const mm = Math.floor(secondsLeft / 60);
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const running = phase === 'running';

  return (
    <div className="relative flex items-center gap-2">
      {running ? (
        /* Ultra-minimal running state: quiet digits + thin progress bar */
        <button
          onClick={pause}
          title="Pause timer"
          className="flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1.5 text-xs tabular-nums text-ink-soft hover:border-sage-200"
        >
          <span>{mm}:{ss}</span>
          <span className="h-1 w-16 overflow-hidden rounded-full bg-line">
            <span
              className="block h-full rounded-full bg-sage-400"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </span>
        </button>
      ) : phase === 'paused' ? (
        <>
          <span className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs tabular-nums text-ink-soft">
            {mm}:{ss}
          </span>
          <button
            onClick={start}
            title="Resume"
            className="rounded-full p-1.5 text-ink-soft hover:bg-sage-50 hover:text-sage-700"
          >
            <Play size={15} />
          </button>
          <button
            onClick={reset}
            title="Reset"
            className="rounded-full p-1.5 text-ink-faint hover:bg-sage-50 hover:text-ink"
          >
            <RotateCcw size={15} />
          </button>
        </>
      ) : phase === 'finished' ? (
        <div className="flex items-center gap-2">
          {showCompletion && (
            <span className="flex items-center gap-1.5 rounded-full border border-sage-100 bg-sage-50 px-3 py-1.5 text-xs font-medium text-sage-700">
              <Check size={13} /> {minutes} min focused · +1 rep
              <button
                onClick={() => setShowCompletion(false)}
                className="ml-1 text-sage-500 hover:text-sage-700"
                aria-label="Dismiss"
              >
                ×
              </button>
            </span>
          )}
          <button
            onClick={reset}
            title="Start again"
            className="rounded-full p-1.5 text-ink-faint hover:bg-sage-50 hover:text-ink"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      ) : (
        /* Idle: compact selector + start */
        <div className="flex items-center gap-1.5">
          <select
            value={minutes}
            onChange={(e) => pick(Number(e.target.value))}
            aria-label="Focus length"
            className="rounded-full border border-line bg-card px-2.5 py-1.5 text-xs text-ink-soft focus:border-sage-300 focus:outline-none"
          >
            {INTERVALS.map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
          <Button size="sm" variant="quiet" onClick={start}>
            <Timer size={13} /> Focus
          </Button>
        </div>
      )}
    </div>
  );
}
