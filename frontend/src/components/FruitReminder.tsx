import { ExternalLink, Sprout } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fruitStudyFor } from '../lib/scripture';

/** Quiet front-page reminder of the fruit of the spirit being worked on this month. */
export function FruitReminder() {
  const { state } = useApp();
  const fruit = state.fruitOfTheMonth;
  if (state.guidanceMode !== 'jw' || !fruit) return null;
  const study = fruitStudyFor(fruit);

  return (
    <div className="animate-fade-up rounded-2xl border border-sage-200 bg-gradient-to-r from-sage-50 to-card px-5 py-3.5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-100 text-sage-700">
            <Sprout size={18} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">This month I'm working on</p>
            <p className="text-fade-sweep text-sm font-bold">{fruit} — a fruit of the spirit (Gal. 5:22, 23)</p>
            <p className="mt-0.5 text-xs text-ink-soft">One fruit a month, reflected on daily, is how it stops being a goal and becomes a habit.</p>
          </div>
        </div>
        {study && study.links[0] && (
          <a
            href={`https://www.jw.org/en/search/?q=fruitage%20of%20the%20spirit%20${encodeURIComponent(fruit.toLowerCase())}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-card px-3.5 py-2 text-xs font-semibold text-sage-700 transition-colors hover:bg-sage-100"
          >
            Personal study on {fruit.toLowerCase()} <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );
}
