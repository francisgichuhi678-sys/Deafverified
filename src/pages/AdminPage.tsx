import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AlertCircle, ExternalLink, History, Search, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Link } from '@/router';
import { CATEGORIES } from '@/data';
import {
  ACCOUNTS_ENABLED,
  STATUS_TEXT,
  adminListCounters,
  adminSetStatus,
  adminStatusLog,
  badgeState,
  formatDate,
  friendlyError,
  getSession,
  isAdmin,
  liveCounterUrl,
  notifyOwner,
  type AdminCounter,
  type CounterRow,
  type StatusLogEntry,
} from '@/lib/accounts';

const STATUSES: CounterRow['status'][] = ['pilot', 'in-progress', 'verified'];

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function AdminRow({ item, onSaved }: { item: AdminCounter; onSaved: (message: string) => void }) {
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<StatusLogEntry[] | null>(null);
  const renewing = status === 'verified' && item.status === 'verified';
  const changed = status !== item.status || (renewing && note.trim().length >= 5);
  const badge = badgeState(item);

  const save = async () => {
    if (!changed) return;
    if (status === 'verified' && note.trim().length < 5) {
      setError('Add a short note about the Deaf-led audit before giving the badge.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await adminSetStatus(item.id, status, note.trim());
      setNote('');
      setLog(null);
      const label = renewing ? 'Badge renewed' : `Status set to ${STATUS_TEXT[status].label}`;
      const mail = await notifyOwner(item.id);
      onSaved(
        mail.sent
          ? `${label} for ${item.name}. ${mail.to} was emailed.`
          : mail.reason === 'not_configured'
            ? `${label} for ${item.name}. The owner was not emailed: status emails are not switched on yet.`
            : `${label} for ${item.name}. The email to the owner failed, so let them know yourself.`
      );
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  const toggleLog = async () => {
    if (log) {
      setLog(null);
      return;
    }
    try {
      setLog(await adminStatusLog(item.id));
    } catch (e) {
      setError(friendlyError(e));
    }
  };

  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-bold">{item.name}</h2>
          <p className="text-sm text-navy-soft">
            {[CATEGORIES.find((c) => c.id === item.category)?.label, item.area].filter(Boolean).join(', ')}
          </p>
          <p className="mt-1 break-all text-sm">
            Owner: <span className="font-semibold">{item.owner_email}</span>
          </p>
          <p className="text-sm text-navy-soft">
            Joined {formatDay(item.created_at)} · {item.views_30d} {Number(item.views_30d) === 1 ? 'view' : 'views'} in 30 days
          </p>
          {badge.kind === 'valid' && (
            <p className={`mt-1 text-sm font-semibold ${badge.soon ? 'text-amber-ink' : 'text-teal-dark'}`}>
              Badge valid until {formatDate(badge.until)}{badge.soon ? ': re-audit soon' : ''}
            </p>
          )}
          {badge.kind === 'due' && (
            <p className="mt-1 text-sm font-semibold text-error">Badge expired {formatDate(badge.since)}: re-audit due</p>
          )}
          {item.last_note && <p className="mt-1 text-sm text-navy-soft">Last note: “{item.last_note}”</p>}
        </div>
        <a href={liveCounterUrl(item.slug)} className="btn btn-secondary text-sm">
          <ExternalLink aria-hidden="true" className="h-4 w-4" />
          Open board
        </a>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
        <div>
          <label htmlFor={`status-${item.id}`} className="block text-sm font-semibold">Status</label>
          <select
            id={`status-${item.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value as CounterRow['status'])}
            className="field mt-1"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_TEXT[s].label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`note-${item.id}`} className="block text-sm font-semibold">
            Note for the log {status === 'verified' && <span className="text-error">*</span>}
          </label>
          <input
            id={`note-${item.id}`}
            value={note}
            maxLength={500}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Audit by 2 Deaf reviewers on 10 Jan, score 8/10"
            className="field mt-1"
          />
        </div>
        <button type="button" onClick={save} disabled={!changed || saving} className="btn btn-primary disabled:opacity-50">
          {saving ? 'Saving…' : renewing ? 'Renew badge' : 'Save status'}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-sm font-semibold text-error">
          <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      <button type="button" onClick={toggleLog} className="btn btn-ghost mt-2 px-2 text-sm text-navy-soft" aria-expanded={Boolean(log)}>
        <History aria-hidden="true" className="h-4 w-4" />
        {log ? 'Hide history' : 'Status history'}
      </button>
      {log && (
        <ul className="mt-1 space-y-1 border-l-2 border-line pl-3 text-sm">
          {log.length === 0 && <li className="text-navy-soft">No changes yet.</li>}
          {log.map((entry, i) => (
            <li key={i}>
              <span className="font-semibold">
                {STATUS_TEXT[entry.old_status as CounterRow['status']]?.label ?? entry.old_status} →{' '}
                {STATUS_TEXT[entry.new_status as CounterRow['status']]?.label ?? entry.new_status}
              </span>{' '}
              <span className="text-navy-soft">{formatDay(entry.changed_at)}</span>
              {entry.note && <span className="block text-navy-soft">{entry.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

type Gate = 'loading' | 'signed-out' | 'not-admin' | 'ok';

/** /admin: Deaf-Verified team only. The database refuses every admin action for anyone else. */
export function AdminPage() {
  const [gate, setGate] = useState<Gate>('loading');
  const [items, setItems] = useState<AdminCounter[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'due' | CounterRow['status']>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await adminListCounters());
    } catch (e) {
      setError(friendlyError(e));
      setItems([]);
    }
  }, []);

  useEffect(() => {
    if (!ACCOUNTS_ENABLED) {
      setGate('not-admin');
      return;
    }
    getSession()
      .then(async (session: Session | null) => {
        if (!session) return setGate('signed-out');
        if (!(await isAdmin())) return setGate('not-admin');
        setGate('ok');
        void load();
      })
      .catch(() => setGate('signed-out'));
  }, [load]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter(
      (i) =>
        (filter === 'all' || i.status === filter || (filter === 'due' && badgeState(i).kind === 'due')) &&
        (!q || [i.name, i.area, i.owner_email].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [items, query, filter]);

  const counts = useMemo(() => {
    const c = { pilot: 0, 'in-progress': 0, verified: 0 } as Record<CounterRow['status'], number>;
    let due = 0;
    (items ?? []).forEach((i) => {
      c[i.status] += 1;
      if (badgeState(i).kind === 'due') due += 1;
    });
    return { ...c, due };
  }, [items]);

  if (gate !== 'ok') {
    return (
      <AppShell title="Admin | Deaf-Verified">
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="card p-8">
            {gate === 'loading' ? (
              <p role="status" className="font-semibold">Checking access…</p>
            ) : gate === 'signed-out' ? (
              <>
                <h1 className="text-2xl font-extrabold">Sign in first</h1>
                <p className="mt-2 text-navy-soft">The admin dashboard is for the Deaf-Verified team.</p>
                <Link to="/account" className="btn btn-primary mt-6">Sign in</Link>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-extrabold">Not available</h1>
                <p className="mt-2 text-navy-soft">This page is only for the Deaf-Verified team.</p>
                <Link to="/account" className="btn btn-secondary mt-6">My counters</Link>
              </>
            )}
          </div>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell title="Admin | Deaf-Verified">
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p className="inline-flex items-center gap-2 rounded-full bg-navy px-3 py-1 text-sm font-semibold text-white">
          <ShieldCheck aria-hidden="true" className="h-4 w-4" />
          Deaf-Verified team
        </p>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Admin dashboard</h1>
        <p className="mt-2 max-w-2xl text-navy-soft">
          Every business counter, and who owns it. Only you can change a status, and every change is logged with your note.
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:max-w-2xl sm:grid-cols-4">
          {STATUSES.map((s) => (
            <div key={s} className="card p-4">
              <dt className="text-xs font-semibold text-navy-soft">{STATUS_TEXT[s].label}</dt>
              <dd className="font-display text-3xl font-extrabold">{counts[s]}</dd>
            </div>
          ))}
          <div className={`card p-4 ${counts.due > 0 ? 'border-error' : ''}`}>
            <dt className="text-xs font-semibold text-navy-soft">Re-audit due</dt>
            <dd className={`font-display text-3xl font-extrabold ${counts.due > 0 ? 'text-error' : ''}`}>{counts.due}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <div className="relative min-w-[14rem] flex-1">
            <label htmlFor="admin-search" className="sr-only">Search counters</label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-soft" />
            <input
              id="admin-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, area or email"
              className="field pl-10"
            />
          </div>
          <label htmlFor="admin-filter" className="sr-only">Filter by status</label>
          <select id="admin-filter" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="field w-auto">
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_TEXT[s].label}</option>
            ))}
            <option value="due">Re-audit due</option>
          </select>
        </div>

        <p role="status" className={notice ? 'mt-4 rounded-xl bg-teal-tint p-4 font-semibold text-teal-dark' : 'sr-only'}>
          {notice ?? ''}
        </p>
        {error && <p role="alert" className="mt-4 font-semibold text-error">{error}</p>}

        {items === null ? (
          <p role="status" className="card mt-6 p-6 font-semibold">Loading counters…</p>
        ) : shown.length === 0 ? (
          <p className="card mt-6 p-6 text-navy-soft">No counters match.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {shown.map((item) => (
              <AdminRow
                key={`${item.id}-${item.status}-${item.verified_at ?? ''}`}
                item={item}
                onSaved={(message) => {
                  setNotice(message);
                  void load();
                }}
              />
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
