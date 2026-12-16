import { useState, useEffect, type ComponentType } from 'react';
import {
  ArrowRight,
  Brush,
  ChevronDown,
  Compass,
  Gem,
  HelpCircle,
  Settings,
  UserPlus,
  Lightbulb,
} from 'lucide-react';
import { IdeaModal } from './components/IdeaModal';
import { JwSearchCard } from './components/JwSearchCard';
import { ReferModal } from './components/ReferModal';
import type { LucideProps } from 'lucide-react';
import { useApp } from './context/AppContext';
import { Onboarding } from './components/Onboarding';
import { FocusTimer } from './components/FocusTimer';
import { JournalCard, VerseAnchor } from './components/JournalCard';
import { MasterListCard } from './components/MasterListCard';
import { AnchorStrip } from './components/AnchorStrip';
import { ResetReviewCard } from './components/ResetReviewCard';
import { MorningCheckIn } from './components/MorningCheckIn';
import { HabitKillerCard } from './components/HabitKillerCard';
import { DoneListCard } from './components/DoneListCard';
import { RecoveryModal, ClutterModal } from './components/RecoveryModals';
import { ReadingShelf } from './components/ReadingShelf';
import { MeetingWorkbookCard, DailyTextBanner } from './components/MeetingWorkbookCard';
import { SpiritualGoalsCard } from './components/SpiritualGoalsCard';
import { FruitReminder } from './components/FruitReminder';
import { SettingsModal } from './components/SettingsModal';
import { DailyBriefModal } from './components/DailyBriefModal';
import { EveningReviewModal } from './components/EveningReviewModal';
import { StreakInsuranceBanner } from './components/StreakInsuranceBanner';
import { Scoreboard } from './components/Scoreboard';
import { PricingModal, UPGRADE_INTENT_KEY } from './components/PricingModal';
import { AccountMenu } from './components/AccountMenu';
import { MilestonesCard } from './components/MilestonesCard';
import { PatternDataCard } from './components/PatternDataCard';
import { SafeSection } from './components/SafeSection';
import { coachingFor } from './lib/coaching';
import { todaysJournal } from './services/storage';

export default function App() {
  const { state, today } = useApp();
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [clutterOpen, setClutterOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(() => {
    const intent = localStorage.getItem(UPGRADE_INTENT_KEY) === '1';
    if (intent) localStorage.removeItem(UPGRADE_INTENT_KEY);
    return intent;
  });
  const [referOpen, setReferOpen] = useState(false);
  const [ideaOpen, setIdeaOpen] = useState(false);
  const [autoStart, setAutoStart] = useState<{ minutes: number; nonce: number } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);

  // Live theme: the saved palette drives CSS variables on the document root.
  // Runs before the onboarding early-return so hooks stay unconditional.
  useEffect(() => {
    document.documentElement.dataset.palette = state.palette;
  }, [state.palette]);

  // Appearance: Light, Dark, or System. System tracks the device setting
  // live, so flipping the phone/Mac theme switches the app instantly.
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const darkActive =
    state.appearance === 'dark' || (state.appearance === 'system' && systemDark);
  useEffect(() => {
    document.documentElement.dataset.appearance = darkActive ? 'dark' : 'light';
  }, [darkActive]);

  if (!state.onboardingComplete) return <Onboarding />;

  const journal = todaysJournal(state, today);
  const coaching = coachingFor(journal?.tone ?? 'Neutral');
  const showScripture = state.guidanceMode === 'jw' || state.guidanceMode === 'bible';
  const layout = state.layout === 'calm' ? 'calm' : 'scoreboard';

  return (
    <div className="min-h-screen bg-canvas pb-16">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white shadow-sm shadow-sage-200">
              <ArrowRight size={19} strokeWidth={2.4} />
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden text-lg font-extrabold tracking-tight text-ink sm:inline">Tame</span>
              <span className="hidden rounded-full border border-sage-200 bg-sage-50 px-2 py-0.5 text-[11px] font-semibold text-sage-700 sm:inline-flex">SaaS Preview</span>
            </div>
          </div>

          <div className="ml-auto flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] sm:gap-2 [&>*]:shrink-0">
            <HeaderAction icon={Compass} label="Onboarding Wizard" shortLabel="Setup" onClick={() => setSettingsOpen(true)} />
            <HeaderAction icon={Brush} label="Clutter Triage" shortLabel="Triage" onClick={() => setClutterOpen(true)} />
            <HeaderAction icon={Gem} label="SaaS Pricing" shortLabel="Plans" emphasized onClick={() => setPricingOpen(true)} />
            <HeaderAction icon={UserPlus} label="Refer a friend" shortLabel="Refer" testId="refer-friend-btn" onClick={() => setReferOpen(true)} />
            <button
              onClick={() => setRecoveryOpen(true)}
              className="ml-1 inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border border-clay-200 bg-clay-50 px-3.5 py-2 text-xs font-bold text-clay-700 shadow-sm hover:bg-clay-100 sm:text-sm"
            >
              <HelpCircle size={15} /> <span className="hidden sm:inline">I Failed - Help</span><span className="sm:hidden">Help</span>
            </button>
            <FocusTimer autoStart={autoStart} />
          </div>
          <AccountMenu />
          <button onClick={() => setSettingsOpen(true)} aria-label="Settings" className="shrink-0 rounded-xl p-2 text-ink-soft hover:bg-canvas hover:text-ink">
            <Settings size={18} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {layout === 'scoreboard' ? (
          <>
            <SafeSection name="DailyTextBanner"><DailyTextBanner /></SafeSection>
            <SafeSection name="MorningCheckIn"><MorningCheckIn date={today} /></SafeSection>
            <SafeSection name="FruitReminder"><FruitReminder /></SafeSection>
            <SafeSection name="Scoreboard"><Scoreboard date={today} /></SafeSection>
            <SafeSection name="AnchorStrip"><AnchorStrip date={today} /></SafeSection>
            <SafeSection name="ResetReviewCard"><ResetReviewCard today={today} /></SafeSection>
            <SafeSection name="StreakInsuranceBanner"><StreakInsuranceBanner date={today} /></SafeSection>
            {showScripture && <SafeSection name="VerseAnchor"><VerseAnchor date={today} /></SafeSection>}
            <SafeSection name="JournalCard"><JournalCard date={today} /></SafeSection>
            <SafeSection name="MasterListCard"><MasterListCard date={today} tone={coaching} onStartRecovery={() => setRecoveryOpen(true)} /></SafeSection>
            <SafeSection name="DoneListCard"><DoneListCard date={today} /></SafeSection>
            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink-soft">
                Books, milestones & patterns
              </h3>
              <div className="grid items-start gap-6 lg:grid-cols-12">
                <div className="min-w-0 space-y-6 lg:col-span-8">
                  <SafeSection name="ReadingShelf"><ReadingShelf /></SafeSection>
                  <SafeSection name="MilestonesCard"><MilestonesCard /></SafeSection>
                </div>
                <div className="min-w-0 space-y-6 lg:col-span-4">
                  <SafeSection name="PatternDataCard"><PatternDataCard onOpenRecovery={() => setRecoveryOpen(true)} /></SafeSection>
                </div>
              </div>
            </section>
          </>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6">
            <SafeSection name="DailyTextBanner"><DailyTextBanner /></SafeSection>
            <SafeSection name="MorningCheckIn"><MorningCheckIn date={today} /></SafeSection>
            <SafeSection name="FruitReminder"><FruitReminder /></SafeSection>
            <SafeSection name="CalmGreeting"><CalmGreeting date={today} /></SafeSection>
            <SafeSection name="AnchorStrip"><AnchorStrip date={today} /></SafeSection>
            <SafeSection name="ResetReviewCard"><ResetReviewCard today={today} /></SafeSection>
            <SafeSection name="StreakInsuranceBanner"><StreakInsuranceBanner date={today} /></SafeSection>
            {showScripture && <SafeSection name="VerseAnchor"><VerseAnchor date={today} /></SafeSection>}
            <SafeSection name="JournalCard"><JournalCard date={today} /></SafeSection>
            <SafeSection name="MasterListCard"><MasterListCard date={today} tone={coaching} onStartRecovery={() => setRecoveryOpen(true)} /></SafeSection>
            <SafeSection name="DoneListCard"><DoneListCard date={today} /></SafeSection>
            <SafeSection name="ReadingShelf"><ReadingShelf /></SafeSection>
            <SafeSection name="MilestonesCard"><MilestonesCard /></SafeSection>
            <SafeSection name="PatternDataCard"><PatternDataCard onOpenRecovery={() => setRecoveryOpen(true)} /></SafeSection>
          </div>
        )}

        {state.guidanceMode === 'jw' && (
          <div className={layout === 'calm' ? 'mx-auto max-w-3xl' : undefined}>
            {!moreOpen ? (
              <div className="text-center">
                <button
                  onClick={() => setMoreOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-5 py-2 text-xs font-semibold text-ink-soft shadow-sm transition-colors hover:border-sage-300 hover:text-ink"
                >
                  <ChevronDown size={14} /> Jehovah's Witnesses — goals, meetings & study
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <section>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-sage-700">
                    Jehovah's Witnesses — goals, meetings &amp; study
                  </h3>
                  <div className="space-y-6">
                    <SafeSection name="SpiritualGoalsCard"><SpiritualGoalsCard /></SafeSection>
                    <SafeSection name="HabitKillerCard"><HabitKillerCard today={today} /></SafeSection>
                    <SafeSection name="MeetingWorkbookCard"><MeetingWorkbookCard /></SafeSection>
                    <SafeSection name="JwSearchCard"><JwSearchCard /></SafeSection>
                  </div>
                </section>
                <div className="text-center">
                  <button
                    onClick={() => setMoreOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-5 py-2 text-xs font-semibold text-ink-soft shadow-sm transition-colors hover:border-sage-300 hover:text-ink"
                  >
                    <ChevronDown size={14} className="rotate-180" /> Show less
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-8 text-center text-xs text-ink-faint sm:px-6 lg:px-8">
        Tame — quiet the Resistance. Everything stays on this device.
        <span className="mx-2">·</span>
        <button data-testid="footer-share-idea-btn" onClick={() => setIdeaOpen(true)} className="inline-flex items-center gap-1 font-semibold text-sage-700 underline-offset-2 hover:text-sage-900 hover:underline">
          <Lightbulb size={12} /> Share an idea
        </button>
      </footer>
      <IdeaModal open={ideaOpen} onClose={() => setIdeaOpen(false)} />

      <DailyBriefModal date={today} />
      <EveningReviewModal date={today} />
      <RecoveryModal
        open={recoveryOpen}
        onClose={() => setRecoveryOpen(false)}
        onStartTimer={() => {
          setRecoveryOpen(false);
          setAutoStart({ minutes: 5, nonce: Date.now() });
        }}
      />
      <ClutterModal open={clutterOpen} onClose={() => setClutterOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <PricingModal open={pricingOpen} onClose={() => setPricingOpen(false)} />
      <ReferModal open={referOpen} onClose={() => setReferOpen(false)} />
    </div>
  );
}

function CalmGreeting({ date }: { date: string }) {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">
        Good Morning — forward motion, one gentle step at a time.
      </h1>
      <p className="mt-1 text-sm text-ink-soft">
        {new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} · Your calm, single-column workspace.
      </p>
    </div>
  );
}

function HeaderAction({
  icon: Icon,
  label,
  shortLabel,
  emphasized = false,
  testId,
  onClick,
}: {
  testId?: string;
  icon: ComponentType<LucideProps>;
  label: string;
  shortLabel: string;
  emphasized?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      data-testid={testId}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl border px-2 py-2 text-xs lg:px-3 font-medium sm:text-sm ${
        emphasized
          ? 'border-sage-200 bg-sage-50 font-semibold text-sage-700 hover:bg-sage-100'
          : 'border-transparent text-ink-soft hover:border-line hover:bg-canvas hover:text-ink'
      }`}
    >
      <Icon size={14} />
      <span className="hidden 2xl:inline">{label}</span>
      <span className="hidden lg:inline 2xl:hidden">{shortLabel}</span>
    </button>
  );
}
