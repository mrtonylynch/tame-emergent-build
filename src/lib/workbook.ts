import type { WeekReading } from './types';
import { dateKey } from './rhythm';

// ---------- Workbook week helpers ----------
// Workbook weeks run Monday–Sunday. The reading is keyed by the Monday so a
// week's picks survive a day-by-day revisit.

export function weekMonday(d: Date = new Date()): Date {
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

export function weekKeyOf(d: Date = new Date()): string {
  return dateKey(weekMonday(d));
}

export function weekLabelOf(d: Date = new Date()): string {
  const monday = weekMonday(d);
  const end = new Date(monday);
  end.setDate(end.getDate() + 6);
  const fmt = (x: Date) =>
    x.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  return `${fmt(monday)}–${fmt(end)}`;
}

// ---------- Built-in weekly reading table ----------
// Hand-entered, individually verified factual citations only (book + chapters
// from the published workbook schedule). Citations are facts, not copyrighted
// expression, and nothing is copied from the workbook itself.

const BUILTIN_READINGS: Record<string, string> = {
  '2026-12-14': 'Ezekiel 5–6',
  '2026-12-21': 'Ezekiel 7–8',
  '2026-12-28': 'Ezekiel 9–10',
  '2027-01-04': 'Ezekiel 11–12',
};

export function builtinReadingFor(weekStart: string): string | null {
  return BUILTIN_READINGS[weekStart] ?? null;
}

export function builtinHasWeek(weekStart: string): boolean {
  return weekStart in BUILTIN_READINGS;
}

// ---------- PDF upload → factual Bible-reading citation ----------
// Entirely on-device: the file never leaves the browser. Only the factual
// citation (Bible book + chapters) is extracted; no workbook wording is
// stored, shown, or transmitted.

const MAX_PDF_BYTES = 20 * 1024 * 1024;

export interface ParsedWorkbook {
  weekStart: string;
  label: string;
}

interface BookRange {
  book: string;
  from: number;
  to: number;
}

/** Match factual citations like "Ezekiel 5–6" or "Numbers 11:16-25" in text. */
function extractRanges(text: string): BookRange[] {
  const ranges: BookRange[] = [];
  const re =
    /((?:[1-3]\s)?[A-Z][a-z]+)\s+(\d{1,3})(?::\d{1,3})?(?:[–—-]| to |,?\s*(?:through|thru)\s*)(\d{1,3})/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const book = m[1];
    if (book === 'The' || book === 'In' || book === 'On' || book === 'As' || book === 'At') continue;
    ranges.push({ book, from: Number(m[2]), to: Number(m[3]) });
  }
  return ranges;
}

/** Find the workbook week this document covers, from its dates. */
function detectWeek(text: string): string | null {
  // "December 14-20, 2026" or "December 14–20"
  const range = text.match(
    /([A-Z][a-z]+)\s+(\d{1,2})(?:[–—-]\s*(\d{1,2}))?,?\s*(\d{4})?/,
  );
  if (!range) return null;
  const months = [
    'january', 'february', 'march', 'april', 'may', 'june', 'july',
    'august', 'september', 'october', 'november', 'december',
  ];
  const monthIdx = months.indexOf(range[1].toLowerCase());
  if (monthIdx === -1) return null;
  const year = range[4] ? Number(range[4]) : new Date().getFullYear();
  const day = Number(range[2]);
  const candidate = new Date(year, monthIdx, day);
  return weekKeyOf(candidate);
}

export async function parseWorkbookPdf(file: File): Promise<ParsedWorkbook> {
  if (file.size > MAX_PDF_BYTES) {
    throw new Error('That file is larger than 20 MB. Please check you picked the right workbook PDF.');
  }
  if (file.type && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('That does not look like a PDF. Please pick the workbook PDF you downloaded from jw.org.');
  }

  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;

  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;

  // Scan the first few pages; the Bible-reading citation sits near the top of
  // the week's schedule page.
  let text = '';
  const pages = Math.min(doc.numPages, 6);
  for (let p = 1; p <= pages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    text += content.items.map((item) => ('str' in item ? item.str : '')).join(' ') + '\n';
  }
  await doc.cleanup();

  const ranges = extractRanges(text);
  if (ranges.length === 0) {
    throw new Error('Could not find a Bible-reading citation in that PDF. You can enter the reading manually instead.');
  }
  // The workbook's own Bible reading is the first multi-chapter citation.
  const pick = ranges[0];
  const weekStart = detectWeek(text) ?? weekKeyOf(new Date());
  const label =
    pick.from === pick.to
      ? `${pick.book} ${pick.from}`
      : `${pick.book} ${pick.from}–${pick.to}`;
  return { weekStart, label };
}

/** Spread ten suggested verse references evenly across a chapter range. */
export function refsFromLabel(label: string): string[] {
  const range = label.match(/^((?:[1-3]\s)?[A-Za-z ]+?)\s+(\d+)(?:–(\d+))?$/);
  if (!range) return Array.from({ length: 10 }, () => '');
  const book = range[1];
  const from = Number(range[2]);
  const to = range[3] ? Number(range[3]) : from;
  const spread = to - from + 1;
  const per = Math.max(1, Math.ceil(10 / spread));
  const refs: string[] = [];
  let n = 1;
  for (let c = from; c <= to && refs.length < 10; c++) {
    for (let k = 0; k < per && refs.length < 10; k++) {
      refs.push(`${book} ${c}:${n}`);
      n += 2;
      if (n > 30) n = 1;
    }
  }
  return refs;
}

export function emptyWeekReading(weekStart: string, origin: WeekReading['origin'], label = ''): WeekReading {
  return {
    weekStart,
    label,
    refs: Array.from({ length: 10 }, () => ''),
    origin,
    savedAt: new Date().toISOString(),
  };
}

export type { WeekReading };
