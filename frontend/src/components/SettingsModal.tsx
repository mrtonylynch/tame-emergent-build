import { useState } from 'react';
import {
  CalendarClock,
  Columns2,
  Download,
  ExternalLink,
  Palette,
  Pause,
  Play,
  Plus,
  Rows3,
  Trash2,
} from 'lucide-react';
import { Button, Modal } from './ui';
import { useApp } from '../context/AppContext';
import type {
  GuidanceMode,
  PaletteId,
  AppearanceMode,
  ResetFrequency,
} from '../lib/types';
import {
  DAY_NAMES,
  describeRhythm,
  nextResetDate,
} from '../lib/rhythm';

const PALETTES: { value: PaletteId; label: string; desc: string; swatch: string[] }[] = [
  {
    value: 'sand',
    label: 'Warm Sand & Sage',
    desc: 'Warm paper background, muted sage green, taupe accents. The calm-wellness look.',
    swatch: ['#FAF7F2', '#66795C', '#A9835F'],
  },
  {
    value: 'moss',
    label: 'Stone & Moss',
    desc: 'Nearly all-neutral: stone background, deep library-green, almost no accent.',
    swatch: ['#F5F4F2', '#4E6052', '#8A8F84'],
  },
  {
    value: 'eucalyptus',
    label: 'Blue-grey & Eucalyptus',
    desc: 'Cool background kept, bright indigo swapped for a dusty blue-green.',
    swatch: ['#F4F7F8', '#527D70', '#7A93A8'],
  },
  {
    value: 'navy',
    label: 'Midnight Navy & Teal',
    desc: 'Deep navy blues with a warm amber accent — steady and night-sky calm.',
    swatch: ['#EAEEF4', '#3A6280', '#B58A4A'],
  },
  {
    value: 'forest',
    label: 'Deep Forest & Copper',
    desc: 'Woodland greens paired with a copper glow. Grounded and sheltering.',
    swatch: ['#ECEEE9', '#3E6440', '#AA8558'],
  },
  {
    value: 'charcoal',
    label: 'Charcoal & Ocean Ochre',
    desc: 'Slate charcoal neutrals, ocean blue anchor, ochre warmth for contrast.',
    swatch: ['#EBEDEE', '#36637F', '#B08748'],
  },
];

const MODES: { value: GuidanceMode; label: string; desc: string }[] = [
  {
    value: 'jw',
    label: "Jehovah's Witness",
    desc: 'Scripture references, daily 10-verse tracker, faith-aligned coaching.',
  },
  {
    value: 'bible',
    label: 'Bible principles',
    desc: 'Same Scripture guidance and tracker, framed for any Bible reader.',
  },
  {
    value: 'jw_tips',
    label: 'Practical tips (JW-inspired)',
    desc: 'Lifestyle and mindset tips without religious framing or quotes.',
  },
  {
    value: 'secular',
    label: 'Behavioral science only',
    desc: 'No Scripture or religious framing — pure habit science and psychology.',
  },
];

export function SettingsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    state,
    setGuidanceMode,
    setLayout,
    setPalette,
    setAppearance,
    setResetRhythm,
    resetAll,
    addStudyLink,
    removeStudyLink,
  } = useApp();
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [exported, setExported] = useState(false);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tame-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 3000);
  };

  const usesScripture = state.guidanceMode === 'jw' || state.guidanceMode === 'bible';
  const rhythm = state.resetRhythm;
  const nextRhythm = nextResetDate(rhythm);

  const rhythmChoices: { value: ResetFrequency; label: string }[] = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
    { value: 'custom', label: 'Custom' },
    { value: 'never', label: 'Never' },
  ];

  return (
    <Modal open={open} onClose={onClose} title="Settings" subtitle="Change any preference — the app adapts instantly." wide>
      <div className="space-y-8">
        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Appearance
          </h4>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                { value: 'light', label: 'Light', desc: 'Bright and airy — the daytime look.' },
                { value: 'dark', label: 'Dark', desc: 'A true dark variant of your palette, easy on evening eyes.' },
                { value: 'system', label: 'System', desc: 'Follows your device automatically — flips with day and night.' },
              ] as { value: AppearanceMode; label: string; desc: string }[]
            ).map((m) => (
              <button
                key={m.value}
                onClick={() => setAppearance(m.value)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  state.appearance === m.value
                    ? 'border-sage-400 bg-sage-50'
                    : 'border-line bg-card hover:border-sage-200'
                }`}
              >
                <span className="block text-sm font-medium text-ink">{m.label}</span>
                <span className="mt-0.5 block text-xs text-ink-soft">{m.desc}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-faint">
            Works with every palette below — your colors, just darker.
          </p>
        </section>

        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Color palette
          </h4>
          <div className="grid gap-2 sm:grid-cols-3">
            {PALETTES.map((p) => (
              <button
                key={p.value}
                onClick={() => setPalette(p.value)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  state.palette === p.value
                    ? 'border-sage-400 bg-sage-50'
                    : 'border-line bg-card hover:border-sage-200'
                }`}
              >
                <span className="mb-2 flex gap-1">
                  {p.swatch.map((c) => (
                    <span
                      key={c}
                      className="h-5 w-5 rounded-full border border-line"
                      style={{ background: c }}
                    />
                  ))}
                </span>
                <span className="block text-sm font-medium text-ink">
                  <Palette size={11} className="mr-1 inline" />
                  {p.label}
                </span>
                <span className="mt-0.5 block text-xs text-ink-soft">{p.desc}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Dashboard layout
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              onClick={() => setLayout('scoreboard')}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
                state.layout !== 'calm'
                  ? 'border-sage-400 bg-sage-50'
                  : 'border-line bg-card hover:border-sage-200'
              }`}
            >
              <Columns2 size={18} className="mt-0.5 shrink-0 text-sage-600" />
              <span>
                <span className="block text-sm font-medium text-ink">Scoreboard Workspace</span>
                <span className="mt-0.5 block text-xs text-ink-soft">
                  Daily brief hero with battery panel and metric cards, two-column layout.
                </span>
              </span>
            </button>
            <button
              onClick={() => setLayout('calm')}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${
                state.layout === 'calm'
                  ? 'border-sage-400 bg-sage-50'
                  : 'border-line bg-card hover:border-sage-200'
              }`}
            >
              <Rows3 size={18} className="mt-0.5 shrink-0 text-sage-600" />
              <span>
                <span className="block text-sm font-medium text-ink">Calm Single Column</span>
                <span className="mt-0.5 block text-xs text-ink-soft">
                  One quiet feed, top to bottom — the original minimal flow.
                </span>
              </span>
            </button>
          </div>
        </section>

        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Guidance & worldview
          </h4>
          <div className="grid gap-2 sm:grid-cols-2">
            {MODES.map((m) => (
              <button
                key={m.value}
                onClick={() => setGuidanceMode(m.value)}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  state.guidanceMode === m.value
                    ? 'border-sage-400 bg-sage-50'
                    : 'border-line bg-card hover:border-sage-200'
                }`}
              >
                <span className="block text-sm font-medium text-ink">{m.label}</span>
                <span className="mt-0.5 block text-xs text-ink-soft">{m.desc}</span>
              </button>
            ))}
          </div>
        </section>

        {usesScripture && (
          <section>
            <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-faint">
              Personal study links
            </h4>
            <p className="mb-3 text-xs text-ink-soft">
              Save your own study links and notes sources. Tame never
              embeds external sites.
            </p>
            <div className="space-y-2">
              {state.studyLinks.map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between rounded-lg bg-canvas px-3 py-2 text-sm"
                >
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-ink hover:text-sage-700"
                  >
                    {l.label} <ExternalLink size={12} />
                  </a>
                  <button
                    onClick={() => removeStudyLink(l.id)}
                    className="text-ink-faint hover:text-clay-600"
                    aria-label={`Remove ${l.label}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  placeholder="Label (e.g. Watchtower Library)"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-canvas px-3 py-2 text-sm focus:border-sage-300 focus:outline-none"
                />
                <input
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://…"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-canvas px-3 py-2 text-sm focus:border-sage-300 focus:outline-none"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (!linkLabel.trim() || !linkUrl.trim()) return;
                    addStudyLink(linkLabel.trim(), linkUrl.trim());
                    setLinkLabel('');
                    setLinkUrl('');
                  }}
                >
                  <Plus size={14} /> Add
                </Button>
              </div>
            </div>
          </section>
        )}

        <section>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Reset rhythm
          </h4>
          <p className="mb-3 text-xs text-ink-soft">
            {rhythm.paused
              ? 'Reviews are paused. Nothing is overdue and nothing is lost — your history stays.'
              : nextRhythm
                ? `Next quiet review: ${nextRhythm.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.`
                : 'No scheduled reviews. Everything else works exactly the same.'}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {rhythmChoices.map((c) => (
              <button
                key={c.value}
                onClick={() => setResetRhythm({ frequency: c.value })}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  rhythm.frequency === c.value
                    ? 'border-sage-400 bg-sage-50 text-sage-700'
                    : 'border-line bg-card text-ink-soft hover:border-sage-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {rhythm.frequency === 'weekly' && (
            <div className="mt-3">
              <p className="mb-2 text-xs text-ink-soft">Reset day</p>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {DAY_NAMES.map((name, i) => (
                  <button
                    key={name}
                    onClick={() => setResetRhythm({ dayOfWeek: i })}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                      rhythm.dayOfWeek === i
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

          {rhythm.frequency === 'monthly' && (
            <div className="mt-3 flex items-center gap-2">
              <p className="text-xs text-ink-soft">Day of month</p>
              <input
                type="number"
                min={1}
                max={31}
                value={rhythm.dayOfMonth === 0 ? '' : rhythm.dayOfMonth}
                placeholder="Last day"
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  setResetRhythm({ dayOfMonth: Number.isNaN(v) ? 0 : Math.min(31, Math.max(1, v)) });
                }}
                className="w-24 rounded-lg border border-line bg-canvas px-3 py-2 text-sm focus:border-sage-300 focus:outline-none"
              />
            </div>
          )}

          {rhythm.frequency === 'yearly' && (
            <div className="mt-3 flex items-center gap-2">
              <select
                value={rhythm.monthOfYear}
                onChange={(e) => setResetRhythm({ monthOfYear: parseInt(e.target.value, 10) })}
                className="rounded-lg border border-line bg-canvas px-3 py-2 text-sm focus:border-sage-300 focus:outline-none"
              >
                {DAY_NAMES.length === 7 &&
                  [
                    'January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December',
                  ].map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m}
                    </option>
                  ))}
              </select>
              <input
                type="number"
                min={1}
                max={31}
                value={rhythm.dayOfYear}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (!Number.isNaN(v)) setResetRhythm({ dayOfYear: Math.min(31, Math.max(1, v)) });
                }}
                className="w-20 rounded-lg border border-line bg-canvas px-3 py-2 text-sm focus:border-sage-300 focus:outline-none"
              />
            </div>
          )}

          {rhythm.frequency === 'custom' && (
            <div className="mt-3 flex items-center gap-2">
              <p className="text-xs text-ink-soft">Repeat every</p>
              <input
                type="number"
                min={1}
                max={365}
                value={rhythm.customDays}
                onChange={(e) => {
                  const v = parseInt(e.target.value, 10);
                  if (!Number.isNaN(v)) setResetRhythm({ customDays: Math.min(365, Math.max(1, v)) });
                }}
                className="w-20 rounded-lg border border-line bg-canvas px-3 py-2 text-sm focus:border-sage-300 focus:outline-none"
              />
              <p className="text-xs text-ink-soft">days</p>
            </div>
          )}

          {rhythm.frequency !== 'never' && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink">
                  {rhythm.paused ? 'Reviews paused' : describeRhythm(rhythm)}
                </p>
                <p className="text-xs text-ink-soft">
                  Pausing is always guilt-free — history stays untouched.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setResetRhythm({ paused: !rhythm.paused })}
              >
                {rhythm.paused ? <Play size={14} /> : <Pause size={14} />}
                {rhythm.paused ? 'Resume' : 'Pause'}
              </Button>
            </div>
          )}
        </section>

        <section>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Data
          </h4>
          <div className="mb-3 flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink">Export my data</p>
              <p className="text-xs text-ink-soft">
                Downloads everything — journal, tasks, streaks, plans — as a JSON file.
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={exportData}>
              <Download size={14} /> {exported ? 'Downloaded' : 'Export'}
            </Button>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink">Reset everything</p>
              <p className="text-xs text-ink-soft">
                Erases your profile, journal, tasks and streaks from this device.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (window.confirm('Reset all Tame data? This cannot be undone.')) {
                  resetAll();
                }
              }}
            >
              Reset
            </Button>
          </div>
        </section>
      </div>
    </Modal>
  );
}
