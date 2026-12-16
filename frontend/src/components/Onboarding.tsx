import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  Compass,
  Sparkles,
} from 'lucide-react';
import { Button, Card } from './ui';
import { useApp } from '../context/AppContext';
import type {
  GuidanceMode,
  OnboardingAnswers,
  ResetFrequency,
} from '../lib/types';
import { DAY_NAMES } from '../lib/rhythm';
import { generateInitialPlan } from '../lib/plan';
import { SAMPLE_PROFILES } from '../lib/samples';

const INTERVIEW_STEPS = [
  {
    key: 'whereInLife' as const,
    label: 'Where are you in life?',
    hint: 'Describe your situation honestly — work, home, spirit, health. This is your starting point, not a verdict.',
  },
  {
    key: 'whyApp' as const,
    label: 'Why do you believe this app might be of assistance?',
    hint: 'What are you hoping will change? The more honest you are, the better Tame can help.',
  },
];

const QUESTIONS = [
  {
    key: 'stuck' as const,
    hint: 'Be honest and specific — this shapes your whole plan.',
  },
  {
    key: 'selfView' as const,
    label: 'How do you honestly feel about yourself today?',
    hint: 'There are no wrong answers here.',
  },
  {
    key: 'habits' as const,
    label: 'What specific habits or areas of life feel like they need to change?',
    hint: 'List as many as you like, separated by commas.',
  },
  {
    key: 'fires' as const,
    label: 'What immediate fires or practical problems are you facing?',
    hint: 'Bills, messes, deadlines, repairs — name them.',
  },
  {
    key: 'goals' as const,
    label: 'How do you want things to eventually end up (your core goals)?',
    hint: 'Describe the picture of "eventually".',
  },
];

export function Onboarding() {
  const { completeOnboarding, setResetRhythm } = useApp();
  const [step, setStep] = useState(0);
  const [loadedSample, setLoadedSample] = useState<string | null>(null);
  const [jwAnswer, setJwAnswer] = useState<'yes' | 'no' | null>(null);
  const [bibleAnswer, setBibleAnswer] = useState<'yes' | 'no' | null>(null);
  const [jwTipsAnswer, setJwTipsAnswer] = useState<'yes' | 'no' | null>(null);
  const [rhythmFreq, setRhythmFreq] = useState<ResetFrequency | null>(null);
  const [rhythmDay, setRhythmDay] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    whereInLife: '',
    whyApp: '',
    jwAnswer: null,
    bibleAnswer: null,
    jwTipsAnswer: null,
    stuck: '',
    selfView: '',
    habits: '',
    fires: '',
    goals: '',
  });

  // Steps: 0 = interview intro, 1-2 = interview questions, 3 = guidance routing, 4 = reset rhythm, 5..9 = five diagnostic questions, 10 = plan preview
  const totalSteps = 11;
  const INTERVIEW_INTRO_STEP = 0;
  const INTERVIEW_Q_START = 1;
  const GUIDANCE_STEP = 3;
  const RHYTHM_STEP = 4;
  const DIAG_START = 5;
  const PLAN_STEP = 10;

  const resolvedMode: GuidanceMode =
    jwAnswer === 'yes'
      ? 'jw'
      : bibleAnswer === 'yes'
        ? 'bible'
        : jwTipsAnswer === 'yes'
          ? 'jw_tips'
          : 'secular';

  const guidanceAnswered =
    jwAnswer === 'yes' ||
    (jwAnswer === 'no' &&
      (bibleAnswer === 'yes' ||
        (bibleAnswer === 'no' &&
          (jwTipsAnswer === 'yes' || jwTipsAnswer === 'no'))));

  const setA = (patch: Partial<OnboardingAnswers>) =>
    setAnswers((a) => ({ ...a, ...patch }));

  const loadSample = (sampleId: string) => {
    const sample = SAMPLE_PROFILES.find((p) => p.id === sampleId);
    if (!sample) return;
    setLoadedSample(sample.id);
    setAnswers({ ...sample.answers });
    setJwAnswer(sample.answers.jwAnswer);
    setBibleAnswer(sample.answers.bibleAnswer);
    setJwTipsAnswer(sample.answers.jwTipsAnswer);
    setStep(PLAN_STEP);
  };

  const applyRhythm = () => {
    if (!rhythmFreq) return;
    setResetRhythm({
      frequency: rhythmFreq,
      dayOfWeek: rhythmDay,
      paused: false,
      lastCompleted: null,
    });
  };

  const finish = (demo: boolean) => {
    const sample = loadedSample ? SAMPLE_PROFILES.find((p) => p.id === loadedSample) : undefined;
    const finalAnswers: OnboardingAnswers = demo
      ? {
          ...answers,
          jwAnswer: 'no',
          bibleAnswer: 'no',
          jwTipsAnswer: 'no',
          whereInLife:
            answers.whereInLife ||
            'Juggling a busy job, a cluttered home, and feeling behind on everything that matters',
          whyApp:
            answers.whyApp ||
            'I keep putting off important things and want steady, guilt-free forward motion',
          stuck: answers.stuck || 'Putting off important work, clutter piling up, low momentum',
          selfView: answers.selfView || 'Capable but stuck in a rut',
          habits: answers.habits || 'Late nights, phone scrolling, avoiding hard tasks',
          fires: answers.fires || 'Unpaid bill, messy kitchen, overdue report',
          goals: answers.goals || 'Calm mornings, steady progress, a peaceful home',
        }
      : { ...answers, jwAnswer, bibleAnswer, jwTipsAnswer };
    completeOnboarding(finalAnswers, sample?.mode ?? resolvedMode, demo || !!sample);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-600 text-white shadow-card">
            <Sparkles size={22} />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-ink">Tame</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Quiet the Resistance — one small honest step at a time.
          </p>
        </div>

        <Card className="animate-fade-up p-7">
          {/* Progress dots */}
          <div className="mb-6 flex items-center gap-1.5">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i <= step ? 'bg-sage-400' : 'bg-line'
                }`}
              />
            ))}
          </div>

          {step === INTERVIEW_INTRO_STEP && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-sage-600" />
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Before we start — a short interview
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft">
                Over the next two questions, I'm going to interview you. Your
                answers are what drive everything: how the app coaches you,
                which tasks it picks, and which verses or encouragement it
                offers each day.
              </p>
              <div className="rounded-xl border border-sage-200 bg-sage-50 px-4 py-3 text-sm text-sage-800">
                <strong>The incentive is honesty.</strong> There is no audience
                here and nothing to perform. The more openly you can say how
                you actually feel — not how you think you should feel — the
                more precisely this app can meet you where you are.
              </div>
            </div>
          )}

          {step >= INTERVIEW_Q_START && step <= 2 && (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-faint">
                Interview · Question {step} of 2
              </p>
              <h2 className="font-serif text-xl font-semibold text-ink">
                {INTERVIEW_STEPS[step - INTERVIEW_Q_START].label}
              </h2>
              <p className="mb-4 mt-1 text-sm text-ink-soft">
                {INTERVIEW_STEPS[step - INTERVIEW_Q_START].hint}
              </p>
              <textarea
                value={answers[INTERVIEW_STEPS[step - INTERVIEW_Q_START].key]}
                onChange={(e) => setA({ [INTERVIEW_STEPS[step - INTERVIEW_Q_START].key]: e.target.value })}
                rows={5}
                className="w-full resize-none rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none"
                placeholder="Write as much or as little as you like…"
              />
            </div>
          )}

          {step === GUIDANCE_STEP && (
            <GuidanceStep
              jwAnswer={jwAnswer}
              bibleAnswer={bibleAnswer}
              jwTipsAnswer={jwTipsAnswer}
              setJw={setJwAnswer}
              setBible={setBibleAnswer}
              setTips={setJwTipsAnswer}
            />
          )}

          {step === RHYTHM_STEP && (
            <RhythmStep
              freq={rhythmFreq}
              day={rhythmDay}
              setFreq={setRhythmFreq}
              setDay={setRhythmDay}
            />
          )}

          {step >= DIAG_START && step <= 9 && (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-faint">
                Question {step - DIAG_START + 1} of 5
              </p>
              <h2 className="font-serif text-xl font-semibold text-ink">
                {QUESTIONS[step - DIAG_START].label}
              </h2>
              <p className="mb-4 mt-1 text-sm text-ink-soft">
                {QUESTIONS[step - DIAG_START].hint}
              </p>
              <textarea
                value={answers[QUESTIONS[step - DIAG_START].key]}
                onChange={(e) => setA({ [QUESTIONS[step - DIAG_START].key]: e.target.value })}
                rows={4}
                className="w-full resize-none rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none"
                placeholder="Write as much or as little as you like…"
              />
            </div>
          )}

          {step === PLAN_STEP && (
            <PlanPreview mode={resolvedMode} answers={{ ...answers, jwAnswer, bibleAnswer, jwTipsAnswer }} />
          )}

          <div className="mt-7 flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ArrowLeft size={14} /> Back
            </Button>
            <div className="flex items-center gap-2">
              <SampleMenu onLoad={loadSample} />
              {step < totalSteps - 1 ? (
                <Button
                  onClick={() => {
                    if (step === GUIDANCE_STEP && !guidanceAnswered) return;
                    if (step === RHYTHM_STEP) applyRhythm();
                    setStep((s) => s + 1);
                  }}
                  disabled={step === GUIDANCE_STEP && !guidanceAnswered}
                >
                  Continue <ArrowRight size={14} />
                </Button>
              ) : (
                <Button onClick={() => finish(false)}>
                  <Check size={15} /> Create my plan
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function YesNo({
  value,
  onChange,
}: {
  value: 'yes' | 'no' | null;
  onChange: (v: 'yes' | 'no') => void;
}) {
  return (
    <div className="flex gap-3">
      {(['yes', 'no'] as const).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium capitalize transition ${
            value === v
              ? 'border-sage-400 bg-sage-50 text-sage-700'
              : 'border-line bg-card text-ink-soft hover:border-sage-200 hover:bg-sage-50/50'
          }`}
        >
          {v === 'yes' ? 'Yes' : 'No'}
        </button>
      ))}
    </div>
  );
}

function GuidanceStep({
  jwAnswer,
  bibleAnswer,
  jwTipsAnswer,
  setJw,
  setBible,
  setTips,
}: {
  jwAnswer: 'yes' | 'no' | null;
  bibleAnswer: 'yes' | 'no' | null;
  jwTipsAnswer: 'yes' | 'no' | null;
  setJw: (v: 'yes' | 'no') => void;
  setBible: (v: 'yes' | 'no') => void;
  setTips: (v: 'yes' | 'no') => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Compass size={17} className="text-sage-600" />
          <h2 className="font-serif text-xl font-semibold text-ink">
            First, a little about guidance
          </h2>
        </div>
        <p className="mb-4 text-sm text-ink-soft">
          Are you one of Jehovah's Witnesses?
        </p>
        <YesNo value={jwAnswer} onChange={(v) => setJw(v)} />
      </div>

      {jwAnswer === 'no' && (
        <div className="animate-fade-up space-y-3 border-t border-line pt-5">
          <p className="text-sm text-ink-soft">
            Would you like to use Bible principles and guidance for assistance?
          </p>
          <YesNo value={bibleAnswer} onChange={setBible} />
        </div>
      )}

      {jwAnswer === 'no' && bibleAnswer === 'no' && (
        <div className="animate-fade-up space-y-3 border-t border-line pt-5">
          <p className="text-sm text-ink-soft">
            Would you like to see practical lifestyle and mindset tips that JWs
            follow — without any Scripture quotes?
          </p>
          <YesNo value={jwTipsAnswer} onChange={setTips} />
        </div>
      )}

      {resolvedPreview(jwAnswer, bibleAnswer, jwTipsAnswer) && (
        <div className="animate-fade-up flex items-start gap-2 rounded-xl bg-sage-50 px-4 py-3 text-sm text-sage-700">
          <BookOpen size={15} className="mt-0.5 shrink-0" />
          {resolvedPreview(jwAnswer, bibleAnswer, jwTipsAnswer)}
        </div>
      )}
    </div>
  );
}

function resolvedPreview(
  jw: 'yes' | 'no' | null,
  bible: 'yes' | 'no' | null,
  tips: 'yes' | 'no' | null,
): string | null {
  if (jw === 'yes')
    return 'Scripture anchors, a daily 10-verse reading tracker, and faith-aligned encouragement will be woven throughout.';
  if (bible === 'yes')
    return 'Bible principles, the daily 10-verse tracker, and faith-based encouragement will guide your coaching.';
  if (tips === 'yes')
    return 'You\'ll get practical lifestyle and mindset tips inspired by JW principles — with no religious framing or quotes.';
  if (tips === 'no' || (jw === 'no' && bible === 'no' && tips === 'no'))
    return 'A purely practical experience: behavioral science only — no Scripture, no religious framing.';
  return null;
}

function PlanPreview({
  mode,
  answers,
}: {
  mode: GuidanceMode;
  answers: OnboardingAnswers;
}) {
  const { tasks, milestones } = generateInitialPlan(answers, mode);
  const modeLabel: Record<GuidanceMode, string> = {
    jw: 'Scripture-anchored (JW)',
    bible: 'Bible-principled',
    jw_tips: 'Practical tips (JW-inspired, no quotes)',
    secular: 'Behavioral science only',
  };
  return (
    <div>
      <h2 className="font-serif text-xl font-semibold text-ink">
        Your starter plan is ready
      </h2>
      <p className="mb-4 mt-1 text-sm text-ink-soft">
        Built from your answers, in{' '}
        <span className="font-medium text-ink">{modeLabel[mode]}</span> mode. You
        can change this anytime in Settings.
      </p>
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            First micro-tasks
          </p>
          <ul className="space-y-1.5">
            {tasks.slice(0, 5).map((t) => (
              <li
                key={t.id}
                className="rounded-lg bg-canvas px-3 py-2 text-sm text-ink"
              >
                {t.text}
                <span className="ml-2 text-xs text-ink-faint">
                  · {t.minutes} min
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Your milestones
          </p>
          <ul className="space-y-1.5">
            {milestones.slice(0, 5).map((m) => (
              <li
                key={m.id}
                className={`rounded-lg px-3 py-2 text-sm ${
                  m.type === 'outcome'
                    ? 'bg-sage-50 text-sage-700'
                    : 'bg-clay-50 text-clay-700'
                }`}
              >
                {m.label}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink-faint">
            Green = outcome milestones (things completed). Amber = resistance
            reps (times you pushed through).
          </p>
        </div>
      </div>
    </div>
  );
}

const RHYTHM_CHOICES: { value: ResetFrequency; label: string; desc: string }[] = [
  {
    value: 'weekly',
    label: 'Weekly',
    desc: 'A short weekly reflection — what worked, what to release, one focus for next week.',
  },
  {
    value: 'monthly',
    label: 'Monthly',
    desc: 'One longer look back at the month, on a day you choose.',
  },
  {
    value: 'yearly',
    label: 'Yearly',
    desc: 'A single deep review each year. Quiet in between.',
  },
  {
    value: 'custom',
    label: 'Custom',
    desc: 'Every N days — you set the interval in Settings later.',
  },
  {
    value: 'never',
    label: 'Never',
    desc: 'No scheduled reviews at all. Everything else works exactly the same.',
  },
];

function RhythmStep({
  freq,
  day,
  setFreq,
  setDay,
}: {
  freq: ResetFrequency | null;
  day: number;
  setFreq: (v: ResetFrequency) => void;
  setDay: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <CalendarClock size={17} className="text-sage-600" />
        <h2 className="font-serif text-xl font-semibold text-ink">
          Your reset rhythm
        </h2>
      </div>
      <p className="mb-1 text-sm text-ink-soft">
        How often would you like Tame to offer a fresh review?
      </p>
      <p className="mb-4 text-sm text-ink-soft">
        A reset is not a score and not a judgment. It is simply a quiet moment
        to notice what worked, release what no longer matters, and choose what
        deserves attention next. You can change this anytime in Settings — or
        skip it entirely.
      </p>
      <div className="space-y-2">
        {RHYTHM_CHOICES.map((c) => (
          <button
            key={c.value}
            onClick={() => setFreq(c.value)}
            className={`block w-full rounded-xl border px-4 py-3 text-left transition ${
              freq === c.value
                ? 'border-sage-400 bg-sage-50'
                : 'border-line bg-card hover:border-sage-200'
            }`}
          >
            <span className="block text-sm font-medium text-ink">{c.label}</span>
            <span className="mt-0.5 block text-xs text-ink-soft">{c.desc}</span>
          </button>
        ))}
      </div>
      {freq === 'weekly' && (
        <div className="mt-4 animate-fade-up">
          <p className="mb-2 text-sm text-ink-soft">
            Which day feels like your natural reset point?
          </p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {DAY_NAMES.map((name, i) => (
              <button
                key={name}
                onClick={() => setDay(i)}
                className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                  day === i
                    ? 'border-sage-400 bg-sage-50 text-sage-700'
                    : 'border-line bg-card text-ink-soft hover:border-sage-200'
                }`}
              >
                {name.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
      )}
      {!freq && (
        <p className="mt-4 text-xs text-ink-faint">
          Prefer to decide later? Pick Weekly to continue — Sunday is the
          default and one tap in Settings changes it.
        </p>
      )}
    </div>
  );
}

function SampleMenu({ onLoad }: { onLoad: (sampleId: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <Button variant="secondary" size="sm" onClick={() => setOpen((o) => !o)}>
        Load sample profile
      </Button>
      {open && (
        <div className="absolute bottom-full right-0 z-10 mb-2 w-72 animate-fade-up rounded-xl border border-line bg-card p-2 shadow-lift">
          {SAMPLE_PROFILES.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setOpen(false);
                onLoad(p.id);
              }}
              className="block w-full rounded-lg px-3 py-2 text-left hover:bg-sage-50"
            >
              <span className="block text-sm font-medium text-ink">{p.label}</span>
              <span className="block text-xs text-ink-soft">{p.blurb}</span>
            </button>
          ))}
          <p className="px-3 pt-1.5 text-[11px] text-ink-faint">
            Loads the full interview with pre-filled answers and jumps straight to the plan preview.
          </p>
        </div>
      )}
    </div>
  );
}
