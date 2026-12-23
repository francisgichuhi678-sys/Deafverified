import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import { CATEGORIES, phrases } from '@/data';
import {
  STATUS_TEXT,
  badgeState,
  formatDate,
  getInsights,
  liveCounterUrl,
  type CounterRow,
  type Insights,
} from '@/lib/accounts';

function phraseName(id: string): string {
  const p = phrases.find((x) => x.id === id);
  return p ? `${p.english} (${p.kiswahili})` : id;
}

/**
 * A one-page, printable 30-day report a business can save as PDF and show to
 * its managers, funders or customers. Opens over the page; Esc or Close shuts it.
 */
export function InsightsReport({ row, onClose }: { row: CounterRow; onClose: () => void }) {
  const [data, setData] = useState<Insights | null>(null);
  const [failed, setFailed] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    getInsights(row.id, 30)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setFailed(true));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [row.id, onClose]);

  const today = new Date();
  const from = new Date(today.getTime() - 29 * 24 * 3600 * 1000);
  const badge = badgeState(row);
  const category = CATEGORIES.find((c) => c.id === row.category)?.label;
  const max = data ? Math.max(1, ...data.by_day.map((d) => d.views)) : 1;
  const activeDays = data ? data.by_day.filter((d) => d.views > 0).length : 0;

  return createPortal(
    <div
      id="report-portal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-3 sm:p-8"
    >
      <div className="no-print mx-auto mb-3 flex max-w-3xl flex-wrap justify-end gap-2">
        <button type="button" className="btn btn-primary" disabled={!data} onClick={() => window.print()}>
          <Printer aria-hidden="true" className="h-5 w-5" />
          Print or save as PDF
        </button>
        <button ref={closeRef} type="button" className="btn btn-secondary" onClick={onClose}>
          <X aria-hidden="true" className="h-5 w-5" />
          Close
        </button>
      </div>

      <article id="print-report" className="mx-auto max-w-3xl rounded-2xl bg-white p-6 text-navy shadow-xl sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-4 border-amber pb-5">
          <div>
            <p className="text-sm font-semibold text-teal-dark">Deaf-Verified counter report</p>
            <h1 id="report-title" className="font-display text-3xl font-extrabold">
              {row.name}
            </h1>
            <p className="text-navy-soft">{[category, row.area].filter(Boolean).join(', ')}</p>
          </div>
          <img src="/deaf-verified-logo.png" alt="Deaf-Verified" className="h-12 w-auto" />
        </header>

        <p className="mt-5 text-sm text-navy-soft">
          {formatDate(from)} to {formatDate(today)} (last 30 days)
        </p>

        {failed ? (
          <p className="mt-6 font-semibold text-error">The numbers could not load. Close this and try again.</p>
        ) : !data ? (
          <p className="mt-6" role="status">
            Loading the report…
          </p>
        ) : (
          <>
            <dl className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-canvas p-4">
                <dt className="text-sm font-semibold text-navy-soft">Times opened</dt>
                <dd className="font-display text-3xl font-extrabold">{data.views}</dd>
              </div>
              <div className="rounded-xl bg-canvas p-4">
                <dt className="text-sm font-semibold text-navy-soft">Phrases and tiles tapped</dt>
                <dd className="font-display text-3xl font-extrabold">{data.taps}</dd>
              </div>
              <div className="rounded-xl bg-canvas p-4">
                <dt className="text-sm font-semibold text-navy-soft">Days in use</dt>
                <dd className="font-display text-3xl font-extrabold">{activeDays}</dd>
              </div>
            </dl>

            <section className="mt-6">
              <h2 className="text-lg font-bold">Opened per day</h2>
              <div className="mt-2 flex h-28 items-end gap-[2px]" aria-hidden="true">
                {data.by_day.map((d) => (
                  <div
                    key={d.day}
                    className={`flex-1 rounded-t ${d.views > 0 ? 'bg-teal' : 'bg-line'}`}
                    style={{ height: `${Math.max(4, (d.views / max) * 100)}%` }}
                  />
                ))}
              </div>
              <p className="sr-only">
                {data.by_day.map((d) => `${d.day}: ${d.views}`).join(', ')}
              </p>
            </section>

            <section className="mt-6">
              <h2 className="text-lg font-bold">Most-used phrases</h2>
              {data.top_phrases.length === 0 ? (
                <p className="mt-1 text-navy-soft">No phrases tapped yet in this period.</p>
              ) : (
                <ol className="mt-2 divide-y divide-line rounded-xl border border-line">
                  {data.top_phrases.slice(0, 5).map((p) => (
                    <li key={p.phrase} className="flex justify-between gap-4 px-4 py-2">
                      <span>{phraseName(p.phrase)}</span>
                      <span className="font-semibold">{p.taps}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}

        <section className="mt-6 rounded-xl bg-canvas p-4">
          <h2 className="text-lg font-bold">Status: {STATUS_TEXT[row.status].label}</h2>
          <p className="mt-1 text-sm">
            {badge.kind === 'valid'
              ? `Passed an on-site audit led by Deaf reviewers. Badge valid until ${formatDate(badge.until)}.`
              : badge.kind === 'due'
                ? `The badge expired on ${formatDate(badge.since)}. A Deaf-led re-audit is due.`
                : STATUS_TEXT[row.status].explain}
          </p>
        </section>

        <footer className="mt-6 border-t border-line pt-4 text-xs text-navy-soft">
          Counter link: {liveCounterUrl(row.slug)}. Deaf-Verified counts how often the board is opened and which
          phrases are tapped. It never records what customers type, or who they are. Report made {formatDate(today)}.
        </footer>
      </article>
    </div>,
    document.body
  );
}
