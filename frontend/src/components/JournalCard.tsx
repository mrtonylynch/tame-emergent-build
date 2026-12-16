import { useRef, useState } from 'react';
import { BookOpen, Check, History, PenLine, Sparkles, Wind, Library, Upload, CalendarDays, BookMarked, Feather, Lock, Search, ShieldCheck } from 'lucide-react';
import { useJournalVault } from '../context/JournalVault';
import { JournalIntro } from './journal/JournalIntro';
import { JournalHistory } from './journal/JournalHistory';
import { JournalPrivacy } from './journal/JournalPrivacy';
import { LockSuggestion, UnlockForm } from './journal/JournalLock';
import { Badge, Button, Card, Modal, SectionTitle } from './ui';
import { useApp } from '../context/AppContext';
import { coachingFor } from '../lib/coaching';
import { usesScripture, verseForMoment, prescribeVerses, diagnoseThemes, jwOrgUrl, jwSearchUrl, jwFurtherReadingFor, verseByRef } from '../lib/scripture';
import { planFor, todaysJournal } from '../services/storage';
import type { ToneState, VerseSourceMode, WeekReading, PersonalPortion } from '../lib/types';
import { ExternalLink } from 'lucide-react';
import { parseWorkbookPdf, builtinReadingFor, weekKeyOf, weekLabelOf, refsFromLabel, emptyWeekReading } from '../lib/workbook';

export function JournalCard({ date }: { date: string }) {
  const { state } = useApp();
  const vault = useJournalVault();
  const existing = todaysJournal(state, date);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const locked = vault.enabled && !vault.unlocked;
  const tone: ToneState | null = existing?.tone ?? null;
  const coaching = coachingFor(tone ?? 'Neutral');

  return (
    <Card className="animate-fade-up p-6" data-testid="journal-card">
      <SectionTitle
        icon={Wind}
        title="What's on my mind today?"
        subtitle="A quick brain-dump. No structure needed — just pour it out. Checking in daily, even for one line, is the habit that tunes everything else."
        right={
          tone ? (
            <Badge tone={tone === 'Determined' || tone === 'Hopeful' ? 'sage' : 'clay'}>
              <Sparkles size={11} /> {tone}
            </Badge>
          ) : undefined
        }
      />
      <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-soft" data-testid="journal-privacy-note">
        <ShieldCheck size={13} className="text-sage-600" /> Only you can read this. It stays on this device. Not even Tame can see it.
      </p>
      <JournalIntro />
      {locked ? <UnlockForm /> : (
        <>
          <LockSuggestion />
          <JournalEditor key={`${date}-${vault.unlocked}`} date={date} initial={existing?.text ?? ''} />
        </>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        {vault.enabled && vault.unlocked && (
          <Button size="sm" variant="ghost" data-testid="journal-lock-now" onClick={vault.lock}><Lock size={14} /> Lock</Button>
        )}
        <Button size="sm" variant="ghost" data-testid="journal-privacy-btn" onClick={() => setPrivacyOpen(true)}>
          <ShieldCheck size={14} /> Privacy &amp; backup
        </Button>
        {!locked && state.journal.length > 0 && (
          <Button size="sm" variant="quiet" data-testid="journal-history-btn" onClick={() => setHistoryOpen(true)}>
            <History size={14} /> History ({state.journal.length})
          </Button>
        )}
      </div>
      <JournalHistory open={historyOpen} onClose={() => setHistoryOpen(false)} today={date} />
      <JournalPrivacy open={privacyOpen} onClose={() => setPrivacyOpen(false)} />

      {tone && (
        <div className="mt-4 animate-fade-up rounded-xl border border-sage-100 bg-sage-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">
            Today's Coaching Tone — {tone}
          </p>
          <p className="mt-1 text-sm text-sage-800">
            {coaching.headline} {coaching.encouragement}
          </p>
          <p className="mt-1 text-xs text-sage-600">{coaching.reps}</p>
        </div>
      )}
    </Card>
  );
}

function JournalEditor({ date, initial }: { date: string; initial: string }) {
  const { saveJournal } = useApp();
  const [text, setText] = useState(initial);
  const [saved, setSaved] = useState(false);
  const wroteToday = !!initial.trim() || saved;
  return (
    <>
      {!wroteToday && (
        <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-sage-50 px-3 py-2 text-sm text-sage-800" data-testid="journal-nudge">
          <Feather size={14} /> You haven't written today. Two lines is enough.
        </p>
      )}
      <textarea
        data-testid="journal-textarea"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
        rows={4}
        placeholder="Everything circling in your head — worries, ideas, to-dos, feelings…"
        className="mt-4 w-full resize-none rounded-xl border border-line bg-canvas px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none"
      />
      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs text-ink-faint">{saved ? 'Saved — your coaching tone is set for today.' : `Today · ${date}`}</p>
        <Button
          size="sm"
          data-testid="journal-save-btn"
          onClick={() => {
            saveJournal(text);
            setSaved(true);
          }}
          disabled={!text.trim()}
        >
          <PenLine size={14} /> Set Today's Tone
        </Button>
      </div>
    </>
  );
}

function VerseLinks({ verseRef, className = 'mt-1.5' }: { verseRef: string; className?: string }) {
  const link = 'inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800';
  return (
    <span className={`${className} inline-flex flex-wrap items-center gap-3`}>
      <a href={jwOrgUrl(verseRef)} target="_blank" rel="noreferrer" className={link}>
        Read on jw.org <ExternalLink size={11} />
      </a>
      <a href={jwSearchUrl(verseRef)} target="_blank" rel="noopener noreferrer" className={link} data-testid="verse-search-link">
        Search on jw.org <Search size={11} />
      </a>
    </span>
  );
}

export function VerseAnchor({ date }: { date: string }) {
  const { state, markVersesRead, setVerseSource, saveWeekReading, savePersonalPortion } = useApp();
  const [expanded, setExpanded] = useState(false);
  const plan = planFor(state, date);
  const dayIndex = Math.floor(new Date(date).getTime() / 86400000) || 0;
  const entry = todaysJournal(state, date);
  const themes = diagnoseThemes(entry?.text ?? '', entry?.tone ?? 'Neutral');
  const verses = prescribeVerses(entry?.text ?? '', entry?.tone ?? 'Neutral', state.guidanceMode + date, dayIndex);
  const momentVerse = verseForMoment(state.guidanceMode, dayIndex);
  const reading = state.guidanceMode === 'jw'
    ? jwFurtherReadingFor(entry?.text ?? '', entry?.tone ?? 'Neutral')
    : null;
  const source: VerseSourceMode = state.verseSource ?? 'today';

  // Resolve the active set of ten references for the chosen source.
  const weekKey = weekKeyOf(new Date(`${date}T12:00:00`));
  const savedWeek = state.weekReadings?.[weekKey] ?? null;
  const builtinLabel = builtinReadingFor(weekKey);
  const portion = state.personalPortion ?? null;
  const weekReading: WeekReading | null =
    source === 'workbook'
      ? savedWeek ??
        (builtinLabel
          ? { ...emptyWeekReading(weekKey, 'builtin', builtinLabel), refs: refsFromLabel(builtinLabel) }
          : null)
      : null;
  const portionRefs: string[] =
    source === 'portion' && portion
      ? portion.refs.length === 10 ? portion.refs : refsFromLabel(`${portion.book} ${portion.fromChapter}–${portion.toChapter}`)
      : [];
  const weekVerseList = (weekReading?.refs ?? []).filter(Boolean);
  const portionVerseList = portionRefs.filter(Boolean);

  const sourceOptions: { id: VerseSourceMode; title: string; note: string }[] = [
    { id: 'today', title: 'Matched to me today', note: 'Ten verses picked from your mood and journal.' },
    { id: 'workbook', title: 'This week’s Bible reading', note: weekReading ? weekReading.label : 'Follow the workbook’s weekly Bible reading.' },
    { id: 'portion', title: 'My own portion', note: portion ? `${portion.book} ${portion.fromChapter}–${portion.toChapter}` : 'Choose your own book and chapters.' },
  ];

  return (
    <Card className="animate-fade-up p-6">
      <SectionTitle
        icon={BookOpen}
        title="Today's Prescription — 10 Verses"
        subtitle={`Picked for how you're doing today: ${themes.join(', ').toLowerCase()}. Streak: ${state.scriptureStreak} day${state.scriptureStreak === 1 ? '' : 's'}. Reading these daily — is The ONE Thing that leads to spiritual growth and anchors your faith — it is how Bible reading becomes a daily habit: one small, same-time practice that anchors the day.`}
        right={
          <Button
            size="sm"
            variant={plan.versesRead ? 'quiet' : 'primary'}
            onClick={() => {
              if (!plan.versesRead) markVersesRead();
              setExpanded((e) => !e);
            }}
          >
            {plan.versesRead ? <Check size={14} /> : null}
            {plan.versesRead ? 'Done today' : 'Mark as read'}
          </Button>
        }
      />
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {sourceOptions.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setVerseSource(opt.id)}
            className={`rounded-xl border px-4 py-3 text-left transition-colors ${
              source === opt.id
                ? 'border-sage-400 bg-sage-50'
                : 'border-line bg-canvas hover:border-sage-200'
            }`}
          >
            <p className={`text-sm font-semibold ${source === opt.id ? 'text-sage-800' : 'text-ink'}`}>{opt.title}</p>
            <p className="mt-0.5 text-xs leading-snug text-ink-soft">{opt.note}</p>
          </button>
        ))}
      </div>

      {source === 'workbook' && !weekReading && (
        <div className="mt-4 rounded-xl border border-line bg-canvas px-4 py-4">
          <p className="text-sm font-semibold text-ink">No saved reading for the week of {weekLabelOf(new Date(`${date}T12:00:00`))}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            Open the week's workbook page on jw.org to see the Bible reading, then enter it below — or upload the workbook PDF you downloaded, and this app reads only the citation (book and chapters) on this device. The file never leaves your device and no workbook wording is copied.
          </p>
          <WorkbookControls />
        </div>
      )}

      {source === 'portion' && !portion && <PortionPicker />}

      {source === 'workbook' && weekReading && (
        <ol className="mt-4 animate-fade-up space-y-2">
          {weekVerseList.length > 0 ? weekVerseList.map((r, i) => <VerseRow key={r + i} ref_={r} index={i} />) : (
            <li className="rounded-lg bg-canvas px-3 py-2 text-sm text-ink-soft">
              Ten spots are waiting — add the verse references you want to focus on this week.
            </li>
          )}
        </ol>
      )}
      {source === 'portion' && portion && (
        <ol className="mt-4 animate-fade-up space-y-2">
          {portionVerseList.length > 0 ? portionVerseList.map((r, i) => <VerseRow key={r + i} ref_={r} index={i} />) : (
            <li className="rounded-lg bg-canvas px-3 py-2 text-sm text-ink-soft">
              Ten spots are waiting — add the verse references from your portion.
            </li>
          )}
        </ol>
      )}

      {(['Joshua 1:8', 'Deuteronomy 11:18'] as const).map((ref) => {
        const v = verseByRef(ref);
        if (!v) return null;
        return (
          <div key={ref} className="mt-3 rounded-xl border border-sage-100 bg-sage-50 px-4 py-3">
            <p className="text-sm font-semibold text-ink">{v.ref}</p>
            <p className="mt-1 font-serif text-sm italic leading-relaxed text-ink-soft">
              “{v.text}”
            </p>
            <VerseLinks verseRef={v.ref} />
          </div>
        );
      })}
      {source === 'today' && (
        <>
          <button
            onClick={() => setExpanded((e) => !e)}
            className="mt-4 w-full rounded-xl bg-canvas px-4 py-3 text-left text-sm text-ink hover:bg-sage-50"
          >
            <span className="font-medium">Verse of the moment — {momentVerse.ref}:</span>{' '}
            <span className="text-ink-soft italic">"{momentVerse.text}"</span>
            <span className="mt-1 block text-xs text-sage-600">
              {expanded ? 'Hide today\'s 10 verses' : "Show today's 10 verses (linked to the full text on jw.org)"}
            </span>
          </button>
          {expanded && (
            <ol className="mt-3 animate-fade-up space-y-2">
              {verses.map((v, i) => (
                <li key={v.ref + i} className="flex gap-3 rounded-lg bg-canvas px-3 py-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700">
                    {i + 1}
                  </span>
                  <div className="text-sm">
                    <span className="font-medium text-ink">{v.ref}</span>
                    <span className="text-ink-soft"> — {v.text}</span>
                    <VerseLinks verseRef={v.ref} className="mt-1 flex" />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
      {reading && (
        <div className="mt-4 rounded-xl border border-sage-100 bg-sage-50 px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sage-600">
            <Library size={12} /> Further reading on jw.org
          </p>
          <p className="mt-1 text-sm font-medium text-ink">{reading.title}</p>
          <p className="text-xs text-ink-faint">{reading.source}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{reading.description}</p>
          <a
            href={reading.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
          >
            Open the article <ExternalLink size={11} />
          </a>
        </div>
      )}
    </Card>
  );
}

function VerseRow({ ref_, index }: { ref_: string; index: number }) {
  return (
    <li className="flex gap-3 rounded-lg bg-canvas px-3 py-2">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700">
        {index + 1}
      </span>
      <div className="text-sm">
        <span className="font-medium text-ink">{ref_}</span>
        <VerseLinks verseRef={ref_} className="ml-2" />
      </div>
    </li>
  );
}

function WorkbookControls() {
  const { saveWeekReading } = useApp();
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const weekKey = weekKeyOf();

  const handleFile = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const parsed = await parseWorkbookPdf(file);
      saveWeekReading({
        weekStart: parsed.weekStart,
        label: parsed.label,
        refs: refsFromLabel(parsed.label),
        origin: 'upload',
        savedAt: new Date().toISOString(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 space-y-3">
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="e.g. Ezekiel 5–6"
        className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={!label.trim()}
          onClick={() => {
            saveWeekReading({ ...emptyWeekReading(weekKey, 'manual', label.trim()), refs: refsFromLabel(label.trim()) });
            setLabel('');
          }}
        >
          <BookMarked size={14} /> Save this reading
        </Button>
        <Button size="sm" variant="quiet" disabled={busy} onClick={() => fileRef.current?.click()}>
          <Upload size={14} /> {busy ? 'Reading the PDF…' : 'Upload a workbook PDF (stays on this device)'}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = '';
          }}
        />
      </div>
      {error && <p className="text-xs font-medium text-clay-700">{error}</p>}
    </div>
  );
}

const BIBLE_BOOKS = [
  'Genesis', 'Exodus', 'Leviticus', 'Numbers', 'Deuteronomy', 'Joshua', 'Judges', 'Ruth',
  '1 Samuel', '2 Samuel', '1 Kings', '2 Kings', 'Ezra', 'Nehemiah', 'Esther', 'Job',
  'Psalms', 'Proverbs', 'Ecclesiastes', 'Song of Solomon', 'Isaiah', 'Jeremiah',
  'Lamentations', 'Ezekiel', 'Daniel', 'Hosea', 'Joel', 'Amos', 'Obadiah', 'Jonah',
  'Micah', 'Nahum', 'Habakkuk', 'Zephaniah', 'Haggai', 'Zechariah', 'Malachi',
  'Matthew', 'Mark', 'Luke', 'John', 'Acts', 'Romans', '1 Corinthians', '2 Corinthians',
  'Galatians', 'Ephesians', 'Philippians', 'Colossians', '1 Thessalonians',
  '2 Thessalonians', '1 Timothy', '2 Timothy', 'Titus', 'Philemon', 'Hebrews', 'James',
  '1 Peter', '2 Peter', '1 John', '2 John', '3 John', 'Jude', 'Revelation',
];

function PortionPicker() {
  const { savePersonalPortion } = useApp();
  const [book, setBook] = useState('Matthew');
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(3);

  const save = () => {
    const lo = Math.min(from, to);
    const hi = Math.max(from, to);
    const portion: PersonalPortion = {
      book,
      fromChapter: lo,
      toChapter: hi,
      refs: refsFromLabel(`${book} ${lo}–${hi}`),
      savedAt: new Date().toISOString(),
    };
    savePersonalPortion(portion);
  };

  return (
    <div className="mt-4 rounded-xl border border-line bg-canvas px-4 py-4">
      <p className="text-sm font-semibold text-ink">Choose your portion</p>
      <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
        Pick a Bible book and chapter range. You can fine-tune the ten verse references after it is saved.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select
          value={book}
          onChange={(e) => setBook(e.target.value)}
          className="rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink focus:border-sage-300 focus:outline-none"
        >
          {BIBLE_BOOKS.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <input
          type="number"
          min={1}
          value={from}
          onChange={(e) => setFrom(Number(e.target.value))}
          className="w-16 rounded-lg border border-line bg-card px-2 py-2 text-sm text-ink focus:border-sage-300 focus:outline-none"
          aria-label="From chapter"
        />
        <span className="text-sm text-ink-soft">–</span>
        <input
          type="number"
          min={1}
          value={to}
          onChange={(e) => setTo(Number(e.target.value))}
          className="w-16 rounded-lg border border-line bg-card px-2 py-2 text-sm text-ink focus:border-sage-300 focus:outline-none"
          aria-label="To chapter"
        />
        <Button size="sm" onClick={save}>
          <CalendarDays size={14} /> Use this portion
        </Button>
      </div>
    </div>
  );
}
