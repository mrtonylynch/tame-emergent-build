import { useState } from 'react';
import { BookHeart, ChevronDown, ExternalLink } from 'lucide-react';

const SEEN_KEY = 'tame:journal-intro-seen';

const REASONS = [
  ['Clears the clutter', 'Getting the swirl out of your head frees room to think about the one next step.'],
  ['Names the Resistance', 'Writing down what you are avoiding turns a vague dread into something you can face.'],
  ['Shows your patterns', 'Weeks of short entries reveal what drains you and what moves you forward.'],
  ['Makes small wins visible', 'On hard days you can look back and see real progress you would otherwise forget.'],
];

export function JournalIntro() {
  const [open, setOpen] = useState(() => localStorage.getItem(SEEN_KEY) !== '1');

  const toggle = () => {
    localStorage.setItem(SEEN_KEY, '1');
    setOpen((o) => !o);
  };

  return (
    <div className="mt-4 rounded-xl border border-sage-100 bg-sage-50/60" data-testid="journal-intro">
      <button
        onClick={toggle}
        data-testid="journal-intro-toggle"
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-sage-800">
          <BookHeart size={15} /> Why journaling helps
        </span>
        <ChevronDown size={15} className={`text-sage-600 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="animate-fade-up space-y-4 px-4 pb-4">
          <ul className="grid gap-2 sm:grid-cols-2">
            {REASONS.map(([title, body]) => (
              <li key={title} className="rounded-lg border border-line bg-card px-3 py-2.5">
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{body}</p>
              </li>
            ))}
          </ul>
          <div className="rounded-lg border border-line bg-card px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">A book for this habit</p>
            <p className="mt-1 text-sm font-semibold text-ink">The Artist&rsquo;s Way — Julia Cameron</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Its best-known habit is <span className="font-medium text-ink">Morning Pages</span>: three pages of free
              writing first thing each morning, never judged and never edited. It is less about writing well and more
              about emptying the noise so the day can start clear.
            </p>
            <blockquote className="mt-2 border-l-2 border-sage-200 pl-3 font-serif text-sm italic text-ink-soft">
              &ldquo;Morning pages are three pages of longhand writing, strictly stream-of-consciousness.&rdquo;
              <span className="not-italic text-xs text-ink-faint"> — Julia Cameron, The Artist&rsquo;s Way</span>
            </blockquote>
            <a
              href="https://www.blinkist.com/books/the-artists-way-en"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="journal-intro-blinkist-link"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
            >
              Read the summary on Blinkist <ExternalLink size={11} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
