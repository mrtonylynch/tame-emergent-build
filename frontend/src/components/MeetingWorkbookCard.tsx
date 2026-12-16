import { useState } from 'react';
import { BookMarked, CalendarDays, ExternalLink, Share2, Sun } from 'lucide-react';
import { ShareDayTextModal } from './ShareDayTextModal';
import { Card, SectionTitle } from './ui';
import { useApp } from '../context/AppContext';
import { meetingWorkbookFor, studyArticleFor, DAILY_TEXT_URL } from '../lib/scripture';
import { builtinReadingFor, weekKeyOf, weekLabelOf } from '../lib/workbook';

/** Prominent 'Text for the day' banner shown at the top of the dashboard for JW mode. */
export function DailyTextBanner() {
  const { state } = useApp();
  const [shareOpen, setShareOpen] = useState(false);
  if (state.guidanceMode !== 'jw') return null;

  return (
    <div className="animate-fade-up rounded-2xl border border-sage-200 bg-gradient-to-r from-sage-50 to-card px-5 py-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white">
            <Sun size={18} />
          </span>
          <div>
            <p className="text-fade-sweep text-sm font-bold">Text for the day</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">
              Text for the day — a daily habit
            </p>
            <p className="text-xs text-ink-soft">
              Today's verse and comment from Examining the Scriptures Daily — on Watchtower ONLINE LIBRARY. The same text each morning, every day, is how the habit forms.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
        <a
          href={DAILY_TEXT_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-sage-700"
        >
          Read the day's text <ExternalLink size={12} />
        </a>
        <button
          data-testid="daytext-share-btn"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-card px-4 py-2 text-xs font-bold text-sage-700 shadow-sm transition-colors hover:bg-sage-50"
        >
          <Share2 size={12} /> Share with a student
        </button>
        </div>
      </div>
      <ShareDayTextModal open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}

export function MeetingWorkbookCard() {
  const { state } = useApp();
  if (state.guidanceMode !== 'jw') return null;

  const wb = meetingWorkbookFor(new Date());
  const study = studyArticleFor(new Date());
  const thisWeekKey = weekKeyOf();
  const thisWeekLabel = state.weekReadings?.[thisWeekKey]?.label ?? builtinReadingFor(thisWeekKey);

  return (
    <Card className="animate-fade-up p-6">
      <SectionTitle
        icon={CalendarDays}
        title="This Week's Meeting Workbook"
        subtitle={`Life and Ministry Meeting Workbook — ${wb.issueLabel} · week of ${wb.weekLabel}. Checking in each week keeps you prepared and the habit of regular meeting prep alive.`}
      />
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        The workbook is the schedule and study material for the midweek meeting: each week it sets
        out the Bible reading, a discussion on a Bible theme, the "Magnify Jehovah" part, and the
        preaching-related assignments. It is the companion to the {wb.issueLabel} issue below.
      </p>
      {thisWeekLabel && (
        <div className="mt-3 rounded-xl border border-sage-100 bg-sage-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">
            Bible reading · week of {weekLabelOf()}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-ink">{thisWeekLabel}</p>
          <p className="mt-0.5 text-xs text-ink-soft">
            Set it as your prescription source on the Today's Prescription card, or read it straight through on jw.org.
          </p>
        </div>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <a
          href={wb.issueUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-line bg-canvas p-4 transition-colors hover:border-sage-300 hover:bg-sage-50"
        >
          <p className="text-sm font-semibold text-ink">Open this issue</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            The full workbook on jw.org: weekly Bible reading, discussion parts and assignments.
          </p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600">
            jw.org <ExternalLink size={11} />
          </span>
        </a>
        <a
          href={wb.referencesUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-line bg-canvas p-4 transition-colors hover:border-sage-300 hover:bg-sage-50"
        >
          <p className="text-sm font-semibold text-ink">References for this issue</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            The official reference page listing every week's sources and study materials.
          </p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600">
            jw.org <ExternalLink size={11} />
          </span>
        </a>
        <a
          href={wb.indexUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-line bg-canvas p-4 transition-colors hover:border-sage-300 hover:bg-sage-50"
        >
          <p className="text-sm font-semibold text-ink">All workbooks</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            Browse every issue of the Life and Ministry Meeting Workbook in the library.
          </p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600">
            jw.org <ExternalLink size={11} />
          </span>
        </a>
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <SectionTitle
          icon={BookMarked}
          title="Watchtower Study article this week"
          subtitle={`From the ${study.issueLabel} issue · studied the week of ${study.weekLabel}.`}
        />
        {study.article ? (
          <div className="mt-3 rounded-xl border border-sage-100 bg-sage-50 px-4 py-3">
            <p className="text-sm font-semibold text-ink">{study.article.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{study.article.summary}</p>
            <div className="mt-2 flex flex-wrap gap-4">
              <a
                href={study.issueUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
              >
                Open the article <ExternalLink size={11} />
              </a>
              <a
                href="https://www.jw.org/en/library/magazines/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
              >
                All study issues on jw.org <ExternalLink size={11} />
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-3 rounded-xl border border-line bg-canvas px-4 py-3">
            <p className="text-sm text-ink-soft">
              The cover article for this week is in the {study.issueLabel} issue of the Watchtower
              Study edition.
            </p>
            <a
              href={study.issueUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
            >
              Open the {study.issueLabel} issue <ExternalLink size={11} />
            </a>
          </div>
        )}
        <p className="mt-3 text-xs text-ink-faint">
          Opens jw.org in a new tab. These publications are copyrighted by Watch Tower Bible and
          Tract Society, so they are linked, never copied here.
        </p>
      </div>
    </Card>
  );
}
