import { useMemo, useState } from 'react';
import { BookOpen, Eye, ExternalLink, History } from 'lucide-react';
import { Badge, Button, Card, Modal, SectionTitle } from './ui';
import { useApp } from '../context/AppContext';

export function ReadingShelf() {
  const { getWeeklyBooks, previewNextWeekBooks, state } = useApp();
  const [preview, setPreview] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const books = getWeeklyBooks();
  const nextBooks = useMemo(
    () => previewNextWeekBooks(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [previewNextWeekBooks, state.bookShelf?.weekKey, state.bookShelf?.basedOnEntryId, state.journal[0]?.id],
  );

  const weekLabel = state.bookShelf?.weekKey ?? 'this week';
  const history = state.bookShelfHistory;

  return (
    <Card className="animate-fade-up p-6">
      <SectionTitle
        icon={BookOpen}
        title="Weekly Reading Shelf"
        subtitle={`Three books matched to how you're doing — diagnosed from your latest journal entry (${weekLabel}). When the diagnosis changes, you get a new set.`}
        right={
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <Button size="sm" variant="quiet" onClick={() => setHistoryOpen(true)}>
                <History size={14} /> History ({history.length})
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setPreview((p) => !p)}>
              <Eye size={13} /> Preview Next Week's 3 Books
            </Button>
          </div>
        }
      />
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {(preview ? nextBooks : books).map((b) => (
          <div
            key={b.title}
            className={`rounded-xl border p-4 ${
              preview ? 'border-clay-100 bg-clay-50/50' : 'border-line bg-canvas'
            }`}
          >
            <p className="font-serif text-sm font-semibold leading-snug text-ink">
              {b.title}
            </p>
            <p className="mt-0.5 text-xs text-ink-faint">{b.author}</p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">{b.why}</p>
            {b.blinkistUrl && (
              <a
                href={b.blinkistUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
              >
                Summary on Blinkist <ExternalLink size={11} />
              </a>
            )}
          </div>
        ))}
      </div>
      {preview && (
        <p className="mt-3 text-xs text-clay-600">
          <Badge tone="clay">Preview</Badge>{' '}
          <span className="ml-1">These arrive automatically next week, tuned to how your latest journal entry reads and your stall patterns.</span>
        </p>
      )}

      <Modal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title="Previously recommended books"
        subtitle="Every set the shelf has given you, newest first — kept so earlier picks are never lost when your diagnosis changes."
        wide
      >
        <div className="space-y-5">
          {history.length === 0 ? (
            <p className="text-sm text-ink-soft">No past sets yet.</p>
          ) : (
            history.map((h, i) => (
              <div key={`${h.generatedAt}-${i}`} className="rounded-xl border border-line bg-canvas px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-soft">
                    {new Date(h.generatedAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    {' · '}
                    {h.weekKey}
                  </span>
                  <Badge tone={h.tone === 'Determined' || h.tone === 'Hopeful' ? 'sage' : h.tone === 'Neutral' ? 'neutral' : 'clay'}>
                    {h.tone}
                  </Badge>
                </div>
                {h.themes.length > 0 && (
                  <p className="mt-1 text-xs text-ink-faint">Diagnosed themes: {h.themes.join(', ').toLowerCase()}</p>
                )}
                <div className="mt-2 space-y-1.5">
                  {h.books.map((b) => (
                    <div key={b.title} className="text-sm">
                      <span className="font-medium text-ink">{b.title}</span>
                      <span className="text-ink-faint"> — {b.author}</span>
                      {b.blinkistUrl && (
                        <a
                          href={b.blinkistUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-sage-600 hover:text-sage-800"
                        >
                          Summary on Blinkist <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
    </Card>
  );
}
