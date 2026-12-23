import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Eye, FileText, Hand, Pencil, Trash2 } from 'lucide-react';
import { CATEGORIES, phrases } from '@/data';
import {
  STATUS_TEXT,
  badgeState,
  formatDate,
  getInsights,
  liveCounterUrl,
  rowToCounter,
  type CounterRow,
  type Insights,
} from '@/lib/accounts';
import { downloadStandee, qrDataUrl } from '@/lib/standee';
import { InsightsReport } from '@/components/InsightsReport';

const STATUS_STYLE: Record<CounterRow['status'], string> = {
  pilot: 'bg-amber-tint text-amber-ink',
  'in-progress': 'bg-teal-tint text-teal-dark',
  verified: 'bg-navy text-white',
};

function phraseName(id: string): string {
  return phrases.find((p) => p.id === id)?.english ?? id;
}

/** Last 14 days of views as small bars; the numbers are also given as text for screen readers. */
function ViewsChart({ byDay }: { byDay: Insights['by_day'] }) {
  const days = byDay.slice(-14);
  const max = Math.max(1, ...days.map((d) => d.views));
  const total = days.reduce((sum, d) => sum + d.views, 0);
  return (
    <figure className="mt-3">
      <div className="flex h-12 items-end gap-[3px]" aria-hidden="true">
        {days.map((d) => (
          <div
            key={d.day}
            title={`${d.day}: ${d.views} ${d.views === 1 ? 'view' : 'views'}`}
            className={`flex-1 rounded-t ${d.views > 0 ? 'bg-teal' : 'bg-line'}`}
            style={{ height: `${Math.max(8, (d.views / max) * 100)}%` }}
          />
        ))}
      </div>
      <figcaption className="mt-1 text-xs text-navy-soft">
        Views per day, last 14 days <span className="sr-only">: {total} in total</span>
      </figcaption>
    </figure>
  );
}

interface CounterCardProps {
  row: CounterRow;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}

export function CounterCard({ row, onEdit, onDelete }: CounterCardProps) {
  const url = liveCounterUrl(row.slug);
  const [qr, setQr] = useState<string | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [insightsFailed, setInsightsFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    qrDataUrl(url, 240)
      .then((d) => !cancelled && setQr(d))
      .catch(() => undefined);
    getInsights(row.id, 30)
      .then((d) => !cancelled && setInsights(d))
      .catch(() => !cancelled && setInsightsFailed(true));
    return () => {
      cancelled = true;
    };
  }, [row.id, url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  const download = async () => {
    setBusy(true);
    try {
      await downloadStandee(rowToCounter(row), url);
    } finally {
      setBusy(false);
    }
  };

  const closeReport = useCallback(() => setReportOpen(false), []);
  const status = STATUS_TEXT[row.status];
  const badge = badgeState(row);
  const top = insights?.top_phrases[0];

  return (
    <li className="card overflow-hidden">
      <div className="grid gap-5 p-5 sm:grid-cols-[7.5rem_1fr] sm:p-6">
        <a href={url} className="block w-28 sm:w-full" aria-label={`Open the ${row.name} counter board`}>
          <div className="rounded-xl border border-line bg-white p-1.5">
            {qr ? <img src={qr} alt="" className="w-full" /> : <div className="aspect-square w-full animate-pulse rounded bg-canvas" />}
          </div>
        </a>

        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold">{row.name}</h2>
              <p className="text-sm text-navy-soft">
                {[CATEGORIES.find((c) => c.id === row.category)?.label, row.area].filter(Boolean).join(', ')}
              </p>
            </div>
            <span className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[row.status]}`}>
              {status.label}
            </span>
          </div>
          <p className="mt-2 text-sm text-navy-soft">{status.explain}</p>
          {badge.kind === 'valid' && (
            <p className={`mt-1 text-sm font-semibold ${badge.soon ? 'text-amber-ink' : 'text-teal-dark'}`}>
              Badge valid until {formatDate(badge.until)}
              {badge.soon ? '. Book your re-audit soon.' : ''}
            </p>
          )}
          {badge.kind === 'due' && (
            <p className="mt-1 text-sm font-semibold text-error">
              Your badge expired on {formatDate(badge.since)}. Customers now see "re-audit due". Contact the
              Deaf-Verified team to book a re-audit.
            </p>
          )}

          <div className="mt-4 rounded-xl bg-canvas p-4">
            {insights ? (
              <>
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div>
                    <dt className="flex items-center gap-1 text-xs font-semibold text-navy-soft">
                      <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                      Views
                    </dt>
                    <dd className="font-display text-2xl font-extrabold">{insights.views}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1 text-xs font-semibold text-navy-soft">
                      <Hand aria-hidden="true" className="h-3.5 w-3.5" />
                      Taps
                    </dt>
                    <dd className="font-display text-2xl font-extrabold">{insights.taps}</dd>
                  </div>
                  <div className="col-span-2 min-w-0 sm:col-span-1">
                    <dt className="text-xs font-semibold text-navy-soft">Top phrase</dt>
                    <dd className="truncate pt-1 font-semibold">{top ? phraseName(top.phrase) : '—'}</dd>
                  </div>
                </dl>
                <ViewsChart byDay={insights.by_day} />
                <p className="mt-2 text-xs text-navy-soft">Last 30 days. Counts only; no customer details are collected.</p>
              </>
            ) : insightsFailed ? (
              <p className="text-sm text-navy-soft">Numbers could not load. Try again later.</p>
            ) : (
              <p className="text-sm text-navy-soft" role="status">Loading numbers…</p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={onEdit} className="btn btn-primary">
              <Pencil aria-hidden="true" className="h-5 w-5" />
              Edit
            </button>
            <button type="button" onClick={download} disabled={busy} className="btn btn-secondary disabled:opacity-50">
              <Download aria-hidden="true" className="h-5 w-5" />
              {busy ? 'Preparing…' : 'Standee'}
            </button>
            <button type="button" onClick={() => setReportOpen(true)} className="btn btn-secondary">
              <FileText aria-hidden="true" className="h-5 w-5" />
              Report
            </button>
            <button type="button" onClick={copy} className="btn btn-secondary">
              {copied ? <Check aria-hidden="true" className="h-5 w-5" /> : <Copy aria-hidden="true" className="h-5 w-5" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
            <a href={url} className="btn btn-secondary">
              <ExternalLink aria-hidden="true" className="h-5 w-5" />
              Open
            </a>
            <button
              type="button"
              onClick={async () => {
                if (!confirming) {
                  setConfirming(true);
                  return;
                }
                setConfirming(false);
                await onDelete();
              }}
              onBlur={() => setConfirming(false)}
              className={`btn ${confirming ? 'bg-error text-white' : 'btn-ghost text-navy-soft'}`}
              aria-label={confirming ? `Confirm: delete ${row.name} for good` : `Delete ${row.name}`}
            >
              <Trash2 aria-hidden="true" className="h-5 w-5" />
              {confirming ? 'Tap again to delete' : 'Delete'}
            </button>
            <span role="status" className="sr-only">{copied ? 'Link copied' : ''}</span>
          </div>
        </div>
      </div>
      {reportOpen && <InsightsReport row={row} onClose={closeReport} />}
    </li>
  );
}
