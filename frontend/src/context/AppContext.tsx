import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  BookRecommendation,
  DashboardLayout,
  DoneWin,
  FocusSession,
  GuidanceMode,
  JournalEntry,
  TameState,
  OnboardingAnswers,
  AppearanceMode,
  PaletteId,
  ResetRhythm,
  MorningMood,
  HabitCheck,
  StallReason,
  Task,
  VerseSourceMode,
  WeekReading,
  PersonalPortion,
} from '../lib/types';
import {
  clearState,
  emptyState,
  isoWeekKey,
  loadState,
  saveState,
  todayKey,
  uid,
} from '../services/storage';
import { generateInitialPlan, pickWeeklyBooks } from '../lib/plan';
import { diagnoseThemes } from '../lib/scripture';
import { analyzeTone, MOOD_TONE } from '../lib/coaching';

type ToneState = JournalEntry['tone'];

export interface LogStallOpts {
  reason: StallReason;
  note?: string;
}

interface AppContextValue {
  state: TameState;
  today: string;
  // onboarding / settings
  completeOnboarding: (answers: OnboardingAnswers, mode: GuidanceMode, demo?: boolean) => void;
  setGuidanceMode: (mode: GuidanceMode) => void;
  setLayout: (layout: DashboardLayout) => void;
  setPalette: (palette: PaletteId) => void;
  setAppearance: (mode: AppearanceMode) => void;
  setResetRhythm: (patch: Partial<ResetRhythm>) => void;
  saveResetReview: (date: string, text: string) => void;
  setMoodCheckIn: (date: string, mood: MorningMood) => void;
  setHabitCheck: (date: string, patch: Partial<HabitCheck>) => void;
  setVerseSource: (mode: VerseSourceMode) => void;
  saveWeekReading: (reading: WeekReading) => void;
  savePersonalPortion: (portion: PersonalPortion | null) => void;
  updateOnboardingAnswers: (patch: Partial<OnboardingAnswers>) => void;
  resetAll: () => void;
  // journal
  saveJournal: (text: string) => void;
  updateJournal: (fn: (entries: JournalEntry[]) => JournalEntry[]) => void;
  // tasks
  addTask: (text: string, area?: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setMustDos: (ids: string[]) => void;
  setOneThing: (id: string | null) => void;
  // battery
  setBatteryLevel: (level: number) => void;
  // focus
  logFocusSession: (minutes: number) => void;
  // resistance reps + stalls
  logResistanceRep: (source: string, note: string) => void;
  logStall: (opts: LogStallOpts) => void;
  scaleOneThingDown: (microWin: string) => void;
  // reading
  markVersesRead: () => void;
  // books
  getWeeklyBooks: () => BookRecommendation[];
  previewNextWeekBooks: () => BookRecommendation[];
  // brief
  markBriefShown: (date: string) => void;
  // day review
  markDayReviewed: (date: string) => void;
  rollOverMustDos: (fromDate: string) => void;
  // done list (anti-to-do)
  addDoneWin: (text: string) => void;
  deleteDoneWin: (id: string) => void;
  // personal anchor
  setPersonalAnchor: (text: string | null) => void;
  togglePersonalAnchorPin: () => void;
  // focusing question spotlight
  setSpotlight: (taskId: string | null) => void;
  // study links
  addStudyLink: (label: string, url: string) => void;
  removeStudyLink: (id: string) => void;
  // spiritual goals (jw mode)
  addSpiritualGoal: (text: string, target: number) => void;
  bumpSpiritualGoal: (id: string) => void;
  deleteSpiritualGoal: (id: string) => void;
  setFruitOfTheMonth: (fruit: string | null) => void;
  setFruitReflection: (fruit: string, text: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function bumpStreak(state: TameState): TameState['streak'] {
  const today = todayKey();
  if (state.streak.lastActiveDate === today) return state.streak;
  const yesterday = todayKey(new Date(Date.now() - 86400000));
  const current = state.streak.lastActiveDate === yesterday ? state.streak.current + 1 : 1;
  return {
    lastActiveDate: today,
    current,
    best: Math.max(current, state.streak.best),
    totalDays: state.streak.totalDays + 1,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TameState>(() => loadState());
  const today = todayKey();
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  const patch = useCallback((fn: (s: TameState) => TameState) => {
    setState((s) => fn(s));
  }, []);

  const completeOnboarding = useCallback(
    (answers: OnboardingAnswers, mode: GuidanceMode, demo = false) => {
      setState((s) => {
        const { tasks, milestones } = generateInitialPlan(answers, mode);
        const date = todayKey();
        const initialMustDoIds = tasks.slice(0, 3).map((task) => task.id);
        return {
          ...s,
          onboardingComplete: true,
          demoProfile: demo,
          guidanceMode: mode,
          onboarding: { ...answers, jwAnswer: answers.jwAnswer },
          tasks: [...s.tasks, ...tasks],
          milestones: [...s.milestones, ...milestones],
          plans: {
            ...s.plans,
            [date]: {
              date,
              batteryLevel: 6,
              mustDoIds: initialMustDoIds,
              oneThingId: initialMustDoIds[0] ?? null,
              versesRead: false,
              spotlightId: null,
            },
          },
        };
      });
    },
    [],
  );

  const setGuidanceMode = useCallback(
    (mode: GuidanceMode) => patch((s) => ({ ...s, guidanceMode: mode })),
    [patch],
  );

  const setLayout = useCallback(
    (layout: DashboardLayout) => patch((s) => ({ ...s, layout })),
    [patch],
  );

  const setPalette = useCallback(
    (palette: PaletteId) => patch((s) => ({ ...s, palette })),
    [patch],
  );

  const setAppearance = useCallback(
    (mode: AppearanceMode) => patch((s) => ({ ...s, appearance: mode })),
    [patch],
  );

  const setResetRhythm = useCallback(
    (p: Partial<ResetRhythm>) =>
      patch((s) => ({ ...s, resetRhythm: { ...s.resetRhythm, ...p } })),
    [patch],
  );

  const saveResetReview = useCallback(
    (date: string, text: string) =>
      patch((s) => ({
        ...s,
        resetReviews: { ...s.resetReviews, [date]: text },
        resetRhythm: { ...s.resetRhythm, lastCompleted: date },
      })),
    [patch],
  );

  const setMoodCheckIn = useCallback(
    (date: string, mood: MorningMood) =>
      patch((s) => {
        // Seed the journal entry with the mood so the diagnosis engine
        // (verses, books, coaching tone) picks it up immediately.
        const existing = s.journal.find((j) => j.date === date);
        const tone = MOOD_TONE[mood];
        let journal;
        if (existing) {
          journal = s.journal.map((j) =>
            j.id === existing.id
              ? { ...j, tone, text: j.text }
              : j,
          );
        } else {
          journal = [
            {
              id: uid(),
              date,
              text: '',
              tone,
              createdAt: new Date().toISOString(),
            },
            ...s.journal,
          ];
        }
        return {
          ...s,
          journal,
          moodCheckIns: { ...s.moodCheckIns, [date]: { mood, at: new Date().toISOString() } },
        };
      }),
    [patch],
  );

  const setHabitCheck = useCallback(
    (date: string, p: Partial<HabitCheck>) =>
      patch((s) => ({
        ...s,
        habitChecks: {
          ...s.habitChecks,
          [date]: {
            overate: s.habitChecks[date]?.overate ?? null,
            overdrank: s.habitChecks[date]?.overdrank ?? null,
            exercised: s.habitChecks[date]?.exercised ?? null,
            ...p,
          },
        },
      })),
    [patch],
  );

  const updateOnboardingAnswers = useCallback(
    (p: Partial<OnboardingAnswers>) =>
      patch((s) => ({ ...s, onboarding: { ...s.onboarding, ...p } })),
    [patch],
  );

  const setVerseSource = useCallback(
    (mode: VerseSourceMode) => patch((s) => ({ ...s, verseSource: mode })),
    [patch],
  );

  const saveWeekReading = useCallback(
    (reading: WeekReading) =>
      patch((s) => ({
        ...s,
        weekReadings: { ...s.weekReadings, [reading.weekStart]: reading },
      })),
    [patch],
  );

  const savePersonalPortion = useCallback(
    (portion: PersonalPortion | null) =>
      patch((s) => ({ ...s, personalPortion: portion })),
    [patch],
  );

  const resetAll = useCallback(() => {
    clearState();
    setState(emptyState());
  }, []);

  const saveJournal = useCallback(
    (text: string) => {
      const tone = analyzeTone(text);
      setState((s) => {
        const date = todayKey();
        const existing = s.journal.find((j) => j.date === date);
        let journal: JournalEntry[];
        let entryId: string;
        if (existing) {
          entryId = existing.id;
          journal = s.journal.map((j) =>
            j.id === existing.id ? { ...j, text, tone } : j,
          );
        } else {
          entryId = uid();
          journal = [
            { id: entryId, date, text, tone, createdAt: new Date().toISOString() },
            ...s.journal,
          ];
        }

        // Re-tune the reading shelf the moment an entry is saved, so new
        // recommendations track the diagnosis instead of waiting for the
        // shelf to be opened.
        const weekKey = isoWeekKey();
        const themes = diagnoseThemes(text, tone);
        const themeKey = [...themes].sort().join('|');
        const shelf = s.bookShelf;
        const hasBlinkist = shelf?.books.every((b) => !!b.blinkistUrl) ?? false;
        const unchanged =
          shelf &&
          shelf.weekKey === weekKey &&
          shelf.basedOnEntryId === entryId &&
          hasBlinkist &&
          [...(shelf.themes ?? [])].sort().join('|') === themeKey;
        if (unchanged) return { ...s, journal, streak: bumpStreak(s) };

        const weekIndex = Math.floor(Date.now() / (7 * 86400000));
        const stallReasons = s.stalls.slice(0, 10).map((st) => st.reason);
        const books = pickWeeklyBooks({
          mode: s.guidanceMode,
          tone,
          themes,
          stallReasons,
          weekIndex,
        });
        const prevTone: ToneState = s.journal[0]?.tone ?? 'Neutral';
        const history = shelf
          ? [
              {
                books: shelf.books,
                weekKey: shelf.weekKey,
                generatedAt: shelf.generatedAt,
                archivedAt: new Date().toISOString(),
                themes: shelf.themes ?? [],
                tone: prevTone,
              },
              ...s.bookShelfHistory,
            ].slice(0, 12)
          : s.bookShelfHistory;
        return {
          ...s,
          journal,
          streak: bumpStreak(s),
          bookShelf: {
            weekKey,
            books,
            generatedAt: new Date().toISOString(),
            basedOnEntryId: entryId,
            themes,
          },
          bookShelfHistory: history,
        };
      });
    },
    [],
  );

  const addTask = useCallback(
    (text: string, area = 'General') => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((s) => ({
        ...s,
        tasks: [
          ...s.tasks,
          {
            id: uid(),
            text: trimmed,
            createdAt: new Date().toISOString(),
            completed: false,
            completedAt: null,
            area,
            microTask: `Start "${trimmed}" for just 2 minutes`,
            minutes: 15,
          },
        ],
      }));
    },
    [],
  );

  const toggleTask = useCallback((id: string) => {
    setState((s) => {
      const now = todayKey();
      let becameComplete = false;
      const tasks = s.tasks.map((t) => {
        if (t.id !== id) return t;
        becameComplete = !t.completed;
        return {
          ...t,
          completed: !t.completed,
          completedAt: !t.completed ? now : null,
        };
      });
      const milestones = s.milestones.map((m) =>
        becameComplete && m.type === 'outcome'
          ? { ...m, progress: Math.min(m.target, m.progress + 1) }
          : m,
      );
      return {
        ...s,
        tasks,
        milestones,
        streak: becameComplete ? bumpStreak(s) : s.streak,
      };
    });
  }, []);

  const deleteTask = useCallback(
    (id: string) =>
      patch((s) => ({
        ...s,
        tasks: s.tasks.filter((t) => t.id !== id),
        plans: Object.fromEntries(
          Object.entries(s.plans).map(([d, p]) => [
            d,
            {
              ...p,
              mustDoIds: p.mustDoIds.filter((x) => x !== id),
              oneThingId: p.oneThingId === id ? null : p.oneThingId,
            },
          ]),
        ),
      })),
    [patch],
  );

  const setMustDos = useCallback(
    (ids: string[]) =>
      patch((s) => {
        const date = todayKey();
        const prev = s.plans[date];
        const oneThingId =
          prev?.oneThingId && ids.includes(prev.oneThingId) ? prev.oneThingId : null;
        return {
          ...s,
          plans: {
            ...s.plans,
            [date]: { ...(prev ?? { date, batteryLevel: 5, mustDoIds: [], oneThingId: null, versesRead: false, spotlightId: null }), mustDoIds: ids, oneThingId },
          },
        };
      }),
    [patch],
  );

  const setOneThing = useCallback(
    (id: string | null) =>
      patch((s) => {
        const date = todayKey();
        const prev = s.plans[date];
        return {
          ...s,
          plans: {
            ...s.plans,
            [date]: { ...(prev ?? { date, batteryLevel: 5, mustDoIds: [], oneThingId: null, versesRead: false, spotlightId: null }), oneThingId: id },
          },
        };
      }),
    [patch],
  );

  const setBatteryLevel = useCallback(
    (level: number) =>
      patch((s) => {
        const date = todayKey();
        const prev = s.plans[date];
        return {
          ...s,
          plans: {
            ...s.plans,
            [date]: {
              ...(prev ?? { date, batteryLevel: 5, mustDoIds: [], oneThingId: null, versesRead: false, spotlightId: null }),
              batteryLevel: level,
            },
          },
        };
      }),
    [patch],
  );

  const logFocusSession = useCallback((minutes: number) => {
    setState((s) => {
      const date = todayKey();
      const session: FocusSession = {
        id: uid(),
        date,
        minutes,
        completedAt: new Date().toISOString(),
      };
      // Focus sessions count as resistance reps against procrastination.
      const milestones = s.milestones.map((m) =>
        m.type === 'resistance' && m.progress < m.target
          ? { ...m, progress: m.progress + 1 }
          : m,
      );
      return {
        ...s,
        focusSessions: [...s.focusSessions, session],
        milestones,
        streak: bumpStreak(s),
      };
    });
  }, []);

  const logResistanceRep = useCallback((_source: string, _note = '') => {
    setState((s) => {
      const milestones = s.milestones.map((m) =>
        m.type === 'resistance' && m.progress < m.target
          ? { ...m, progress: m.progress + 1 }
          : m,
      );
      return { ...s, milestones, streak: bumpStreak(s) };
    });
  }, []);

  const logStall = useCallback(({ reason, note = '' }: LogStallOpts) => {
    setState((s) => ({
      ...s,
      stalls: [
        {
          id: uid(),
          date: todayKey(),
          reason,
          note,
          createdAt: new Date().toISOString(),
        },
        ...s.stalls,
      ].slice(0, 200),
    }));
  }, []);

  const scaleOneThingDown = useCallback((microWin: string) => {
    setState((s) => {
      const date = todayKey();
      const plan = s.plans[date];
      if (!plan?.oneThingId) return s;
      const tasks = s.tasks.map((t) =>
        t.id === plan.oneThingId
          ? { ...t, microTask: microWin, minutes: 2 }
          : t,
      );
      return { ...s, tasks };
    });
  }, []);

  const markVersesRead = useCallback(() => {
    setState((s) => {
      const date = todayKey();
      const prev = s.plans[date];
      if (prev?.versesRead) return s;
      const yesterday = todayKey(new Date(Date.now() - 86400000));
      const streakNext =
        s.scriptureStreakLastDate === yesterday ? s.scriptureStreak + 1 : 1;
      return {
        ...s,
        reading: [...s.reading, { date, versesRead: 10, completed: true }],
        scriptureStreak: streakNext,
        scriptureStreakLastDate: date,
        plans: {
          ...s.plans,
          [date]: {
            ...(prev ?? { date, batteryLevel: 5, mustDoIds: [], oneThingId: null, versesRead: false, spotlightId: null }),
            versesRead: true,
          },
        },
        streak: bumpStreak(s),
      };
    });
  }, []);

  const getWeeklyBooks = useCallback((): BookRecommendation[] => {
    const s = stateRef.current;
    const weekKey = isoWeekKey();
    const entry = s.journal[0];
    const recentTone: ToneState = entry?.tone ?? 'Neutral';
    const themes = diagnoseThemes(entry?.text ?? '', recentTone);
    const themeKey = [...themes].sort().join('|');
    const savedThemeKey = [...(s.bookShelf?.themes ?? [])].sort().join('|');
    const hasBlinkist = s.bookShelf?.books.every((b) => !!b.blinkistUrl) ?? false;
    if (s.bookShelf && s.bookShelf.weekKey === weekKey && s.bookShelf.basedOnEntryId === (entry?.id ?? null) && hasBlinkist && savedThemeKey === themeKey) {
      return s.bookShelf.books;
    }
    const weekIndex = Math.floor(Date.now() / (7 * 86400000));
    const stallReasons = s.stalls.slice(0, 10).map((st) => st.reason);
    const books = pickWeeklyBooks({
      mode: s.guidanceMode,
      tone: recentTone,
      themes,
      stallReasons,
      weekIndex,
    });
    setState((prev) => {
      const prevTone: ToneState = prev.journal[0]?.tone ?? 'Neutral';
      const prevThemeKey = [...diagnoseThemes(prev.journal[0]?.text ?? '', prevTone)].sort().join('|');
      const prevHasBlinkist = prev.bookShelf?.books.every((b) => !!b.blinkistUrl) ?? false;
      if (
        prev.bookShelf?.weekKey === weekKey &&
        prev.bookShelf.basedOnEntryId === (prev.journal[0]?.id ?? null) &&
        prevHasBlinkist &&
        [...(prev.bookShelf.themes ?? [])].sort().join('|') === prevThemeKey
      ) {
        return prev;
      }
      // The diagnosis changed or a new week started: archive the outgoing
      // set into history, then present the new picks.
      const history = prev.bookShelf
        ? [
            {
              books: prev.bookShelf.books,
              weekKey: prev.bookShelf.weekKey,
              generatedAt: prev.bookShelf.generatedAt,
              archivedAt: new Date().toISOString(),
              themes: prev.bookShelf.themes ?? [],
              tone: prevTone,
            },
            ...prev.bookShelfHistory,
          ].slice(0, 12)
        : prev.bookShelfHistory;
      return {
        ...prev,
        bookShelf: { weekKey, books, generatedAt: new Date().toISOString(), basedOnEntryId: entry?.id ?? null, themes },
        bookShelfHistory: history,
      };
    });
    return books;
  }, []);

  const previewNextWeekBooks = useCallback((): BookRecommendation[] => {
    const s = stateRef.current;
    const weekIndex = Math.floor(Date.now() / (7 * 86400000)) + 1;
    const entry = s.journal[0];
    const recentTone: ToneState = entry?.tone ?? 'Neutral';
    const themes = diagnoseThemes(entry?.text ?? '', recentTone);
    const stallReasons = s.stalls.slice(0, 10).map((st) => st.reason);
    return pickWeeklyBooks({
      mode: s.guidanceMode,
      tone: recentTone,
      themes,
      stallReasons,
      weekIndex,
    });
  }, []);

  const markBriefShown = useCallback(
    (date: string) =>
      patch((s) => ({ ...s, briefShown: { ...s.briefShown, [date]: true } })),
    [patch],
  );

  const markDayReviewed = useCallback(
    (date: string) =>
      patch((s) => ({
        ...s,
        dayReviews: { ...s.dayReviews, [date]: true },
        streak: bumpStreak(s),
      })),
    [patch],
  );

  const rollOverMustDos = useCallback(
    (fromDate: string) =>
      patch((s) => {
        const prev = s.plans[fromDate];
        if (!prev) return s;
        const remaining = prev.mustDoIds
          .map((id) => s.tasks.find((t) => t.id === id))
          .filter((t) => t !== undefined && !t.completed)
          .map((t) => t!.id);
        if (remaining.length === 0) return s;
        const nextDate = todayKey(new Date(new Date(`${fromDate}T12:00:00`).getTime() + 86400000));
        const next = s.plans[nextDate] ?? { date: nextDate, batteryLevel: 5, mustDoIds: [], oneThingId: null, versesRead: false, spotlightId: null };
        const merged = [...new Set([...remaining, ...next.mustDoIds])].slice(0, 3);
        return {
          ...s,
          plans: {
            ...s.plans,
            [nextDate]: { ...next, mustDoIds: merged, oneThingId: next.oneThingId ?? merged[0] ?? null },
          },
        };
      }),
    [patch],
  );

  const addStudyLink = useCallback(
    (label: string, url: string) =>
      patch((s) => ({
        ...s,
        studyLinks: [...s.studyLinks, { id: uid(), label, url }],
      })),
    [patch],
  );

  const removeStudyLink = useCallback(
    (id: string) =>
      patch((s) => ({ ...s, studyLinks: s.studyLinks.filter((l) => l.id !== id) })),
    [patch],
  );

  const addSpiritualGoal = useCallback(
    (text: string, target: number) =>
      patch((s) => ({
        ...s,
        spiritualGoals: [
          ...s.spiritualGoals,
          { id: uid(), text, target: Math.max(1, target), progress: 0, createdAt: new Date().toISOString() },
        ],
      })),
    [patch],
  );

  const bumpSpiritualGoal = useCallback(
    (id: string) =>
      patch((s) => ({
        ...s,
        spiritualGoals: s.spiritualGoals.map((g) =>
          g.id === id ? { ...g, progress: Math.min(g.target, g.progress + 1) } : g,
        ),
        streak: bumpStreak(s),
      })),
    [patch],
  );

  const deleteSpiritualGoal = useCallback(
    (id: string) =>
      patch((s) => ({ ...s, spiritualGoals: s.spiritualGoals.filter((g) => g.id !== id) })),
    [patch],
  );

  const setFruitOfTheMonth = useCallback(
    (fruit: string | null) => patch((s) => ({ ...s, fruitOfTheMonth: fruit })),
    [patch],
  );

  const setFruitReflection = useCallback(
    (fruit: string, text: string) =>
      patch((s) => ({ ...s, fruitReflections: { ...s.fruitReflections, [fruit]: text } })),
    [patch],
  );

  const addDoneWin = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      patch((s) => {
        const win: DoneWin = {
          id: uid(),
          date: todayKey(),
          text: trimmed,
          createdAt: new Date().toISOString(),
        };
        return { ...s, doneWins: [win, ...s.doneWins].slice(0, 200), streak: bumpStreak(s) };
      });
    },
    [patch],
  );

  const deleteDoneWin = useCallback(
    (id: string) =>
      patch((s) => ({ ...s, doneWins: s.doneWins.filter((w) => w.id !== id) })),
    [patch],
  );

  const setPersonalAnchor = useCallback(
    (text: string | null) => {
      const trimmed = text?.trim();
      patch((s) => ({
        ...s,
        personalAnchor: trimmed ? { text: trimmed, pinned: s.personalAnchor?.pinned ?? true } : null,
      }));
    },
    [patch],
  );

  const togglePersonalAnchorPin = useCallback(
    () => patch((s) => ({ ...s, personalAnchor: s.personalAnchor ? { ...s.personalAnchor, pinned: !s.personalAnchor.pinned } : null })),
    [patch],
  );

  const setSpotlight = useCallback(
    (taskId: string | null) =>
      patch((s) => {
        const date = todayKey();
        const prev = s.plans[date];
        return {
          ...s,
          plans: {
            ...s.plans,
            [date]: {
              ...(prev ?? { date, batteryLevel: 5, mustDoIds: [], oneThingId: null, versesRead: false, spotlightId: null }),
              spotlightId: taskId,
            },
          },
        };
      }),
    [patch],
  );

  const updateJournal = useCallback(
    (fn: (entries: JournalEntry[]) => JournalEntry[]) => patch((s) => ({ ...s, journal: fn(s.journal) })),
    [patch],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      today,
      updateJournal,
      completeOnboarding,
      setGuidanceMode,
      setLayout,
      setPalette,
      setAppearance,
      setResetRhythm,
      saveResetReview,
      setMoodCheckIn,
      setHabitCheck,
      setVerseSource,
      saveWeekReading,
      savePersonalPortion,
      updateOnboardingAnswers,
      resetAll,
      saveJournal,
      addTask,
      toggleTask,
      deleteTask,
      setMustDos,
      setOneThing,
      setBatteryLevel,
      logFocusSession,
      logResistanceRep,
      logStall,
      scaleOneThingDown,
      markVersesRead,
      getWeeklyBooks,
      previewNextWeekBooks,
      markBriefShown,
      markDayReviewed,
      rollOverMustDos,
      addDoneWin,
      deleteDoneWin,
      setPersonalAnchor,
      togglePersonalAnchorPin,
      setSpotlight,
      addStudyLink,
      removeStudyLink,
      addSpiritualGoal,
      bumpSpiritualGoal,
      deleteSpiritualGoal,
      setFruitOfTheMonth,
      setFruitReflection,
    }),
    [
      state,
      today,
      updateJournal,
      completeOnboarding,
      setGuidanceMode,
      setLayout,
      setPalette,
      setAppearance,
      setResetRhythm,
      saveResetReview,
      setMoodCheckIn,
      setHabitCheck,
      setVerseSource,
      saveWeekReading,
      savePersonalPortion,
      updateOnboardingAnswers,
      resetAll,
      saveJournal,
      addTask,
      toggleTask,
      deleteTask,
      setMustDos,
      setOneThing,
      setBatteryLevel,
      logFocusSession,
      logResistanceRep,
      logStall,
      scaleOneThingDown,
      markVersesRead,
      getWeeklyBooks,
      previewNextWeekBooks,
      markBriefShown,
      markDayReviewed,
      rollOverMustDos,
      addDoneWin,
      deleteDoneWin,
      setPersonalAnchor,
      togglePersonalAnchorPin,
      setSpotlight,
      addStudyLink,
      removeStudyLink,
      addSpiritualGoal,
      bumpSpiritualGoal,
      deleteSpiritualGoal,
      setFruitOfTheMonth,
      setFruitReflection,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
