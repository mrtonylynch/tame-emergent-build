export type GuidanceMode = 'jw' | 'bible' | 'jw_tips' | 'secular';

export type ToneState =
  | 'Overwhelmed'
  | 'Exhausted'
  | 'Anxious'
  | 'Scattered'
  | 'Determined'
  | 'Hopeful'
  | 'Neutral';

export type BatteryZone = 'survival' | 'steady' | 'momentum';

export type StallReason =
  | 'exhaustion'
  | 'task_too_big'
  | 'visual_overwhelm'
  | 'perfectionism';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  tone: ToneState;
  createdAt: string;
}

export interface Task {
  id: string;
  text: string;
  createdAt: string;
  completed: boolean;
  completedAt: string | null;
  area: string; // problem area from onboarding or "General"
  microTask: string; // 2-5 minute version
  minutes: number; // suggested block size
}

export type MilestoneType = 'outcome' | 'resistance';

export interface Milestone {
  id: string;
  goal: string;
  type: MilestoneType;
  label: string;
  target: number;
  progress: number;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  date: string;
  minutes: number;
  completedAt: string;
}

export interface StallLog {
  id: string;
  date: string;
  reason: StallReason;
  note: string;
  createdAt: string;
}

export interface ReadingProgress {
  date: string;
  versesRead: number;
  completed: boolean;
}

export interface BookRecommendation {
  title: string;
  author: string;
  why: string;
  blinkistUrl?: string;
}

export interface DailyPlan {
  date: string;
  batteryLevel: number;
  mustDoIds: string[];
  oneThingId: string | null;
  versesRead: boolean;
  spotlightId: string | null; // Focusing Question pick for the day
}

export interface DoneWin {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  createdAt: string;
}

export interface OnboardingAnswers {
  whereInLife: string;
  whyApp: string;
  jwAnswer: 'yes' | 'no' | null;
  bibleAnswer: 'yes' | 'no' | null;
  jwTipsAnswer: 'yes' | 'no' | null;
  stuck: string;
  selfView: string;
  habits: string;
  fires: string;
  goals: string;
}

export interface BookShelf {
  weekKey: string; // ISO week key, e.g. 2026-W51
  books: BookRecommendation[];
  generatedAt: string;
  basedOnEntryId: string | null; // journal entry the diagnosis was run on
  themes: string[]; // diagnosed themes the picks were based on
}

export interface BookShelfHistoryEntry {
  books: BookRecommendation[];
  weekKey: string;
  generatedAt: string;
  archivedAt: string; // when they were replaced by a new set
  themes: string[];
  tone: string;
}

export interface SpiritualGoal {
  id: string;
  text: string;
  target: number;
  progress: number;
  createdAt: string;
}

export interface DailyBrief {
  date: string;
  shownAt: string;
}

export type DashboardLayout = 'scoreboard' | 'calm';

export type PaletteId = 'sand' | 'moss' | 'eucalyptus' | 'navy' | 'forest' | 'charcoal';

export type AppearanceMode = 'light' | 'dark' | 'system';

export type MorningMood = 'Heavy' | 'Anxious' | 'Foggy' | 'Steady' | 'Determined';

export interface MoodCheckIn {
  mood: MorningMood;
  at: string; // ISO timestamp
}

export interface HabitCheck {
  overate: boolean | null;
  overdrank: boolean | null;
  exercised: boolean | null;
}

export type VerseSourceMode = 'today' | 'workbook' | 'portion';

export interface WeekReading {
  weekStart: string; // Monday of the workbook week, YYYY-MM-DD
  label: string; // e.g. 'Ezekiel 5–6'
  refs: string[]; // the ten verse references (may include empty strings)
  origin: 'builtin' | 'upload' | 'manual';
  savedAt: string;
}

export interface PersonalPortion {
  book: string;
  fromChapter: number;
  toChapter: number;
  refs: string[]; // the ten verse references (may include empty strings)
  savedAt: string;
}

export type ResetFrequency = 'weekly' | 'monthly' | 'yearly' | 'never' | 'custom';

export interface ResetRhythm {
  frequency: ResetFrequency;
  dayOfWeek: number; // 0 = Sunday … 6 = Saturday (weekly)
  dayOfMonth: number; // 1–31 clamped to month length; 0 = last day of the month (monthly)
  monthOfYear: number; // 1–12 (yearly)
  dayOfYear: number; // day-of-month used with monthOfYear, 1–31 (yearly)
  customDays: number; // repeat every N days (custom)
  paused: boolean;
  lastCompleted: string | null; // YYYY-MM-DD of the last saved review
}

export interface TameState {
  version: number;
  onboardingComplete: boolean;
  demoProfile: boolean;
  guidanceMode: GuidanceMode;
  layout: DashboardLayout;
  palette: PaletteId;
  appearance: AppearanceMode;
  onboarding: OnboardingAnswers;
  journal: JournalEntry[];
  tasks: Task[];
  milestones: Milestone[];
  focusSessions: FocusSession[];
  stalls: StallLog[];
  reading: ReadingProgress[];
  plans: Record<string, DailyPlan>; // by date
  bookShelf: BookShelf | null;
  bookShelfHistory: BookShelfHistoryEntry[];
  briefShown: Record<string, boolean>; // by date
  dayReviews: Record<string, boolean>; // by date
  resetRhythm: ResetRhythm;
  resetReviews: Record<string, string>; // by date
  moodCheckIns: Record<string, MoodCheckIn>; // by date
  habitChecks: Record<string, HabitCheck>; // by date
  verseSource: VerseSourceMode;
  weekReadings: Record<string, WeekReading>; // by week-start Monday
  personalPortion: PersonalPortion | null;
  streak: {
    lastActiveDate: string | null;
    current: number;
    best: number;
    totalDays: number; // every distinct day shown up — misses never reduce it
  };
  doneWins: DoneWin[];
  personalAnchor: { text: string; pinned: boolean } | null;
  scriptureStreak: number;
  scriptureStreakLastDate: string | null;
  studyLinks: { id: string; label: string; url: string }[];
  spiritualGoals: SpiritualGoal[];
  fruitOfTheMonth: string | null; // one of FRUITS_OF_THE_SPIRIT names
  fruitReflections: Record<string, string>; // by fruit name
}

export interface ResistanceRepEvent {
  type: 'resistance_rep';
  source: 'recovery' | 'focus' | 'task' | 'triage';
  note: string;
}
