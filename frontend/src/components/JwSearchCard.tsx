import { useState, type FormEvent } from 'react';
import { ExternalLink, Search } from 'lucide-react';

export function JwSearchCard() {
  const [query, setQuery] = useState('');
  const term = query.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!term) return;
    const q = encodeURIComponent(term).replace(/%20/g, '+');
    window.open(`https://www.jw.org/en/search/?q=${q}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="rounded-2xl border border-line bg-card px-5 py-4 shadow-sm" aria-label="Search jw.org" data-testid="jw-search-card">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-sage-600">Search jw.org</p>
        <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
          <ExternalLink size={11} /> Opens jw.org
        </span>
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            data-testid="jw-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="A word or phrase, e.g. patience in trials"
            className="w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus:border-sage-300 focus:outline-none focus:ring-2 focus:ring-sage-100"
          />
        </div>
        <button
          type="submit"
          data-testid="jw-search-submit"
          disabled={!term}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sage-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Search size={14} /> Search
        </button>
      </form>
    </section>
  );
}
