import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AlertCircle, ExternalLink, LogOut, Mail, Pencil, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { Link } from '@/router';
import { CATEGORIES } from '@/data';
import {
  ACCOUNTS_ENABLED,
  createCounter,
  deleteCounter,
  friendlyError,
  getSession,
  getSupabase,
  listMyCounters,
  liveCounterUrl,
  rowToCounter,
  sendSignInCode,
  signOut,
  updateCounter,
  verifySignInCode,
  type CounterRow,
} from '@/lib/accounts';

const MAX_COUNTERS = 5;
const RESEND_SECONDS = 60;

const STATUS_LABEL: Record<CounterRow['status'], string> = {
  pilot: 'Pilot',
  'in-progress': 'Audit in progress',
  verified: 'Deaf-Verified',
};

function SignIn({ onSignedIn }: { onSignedIn: (session: Session) => void }) {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  useEffect(() => {
    if (step === 'code') codeRef.current?.focus();
  }, [step]);

  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await sendSignInCode(clean);
      setEmail(clean);
      setStep('code');
      setWait(RESEND_SECONDS);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (event: FormEvent) => {
    event.preventDefault();
    const clean = code.replace(/\D/g, '');
    if (clean.length < 6) {
      setError('Enter the code from the email.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      onSignedIn(await verifySignInCode(email, clean));
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card mx-auto max-w-md p-6 sm:p-8">
      {step === 'email' ? (
        <form onSubmit={send} noValidate>
          <h2 className="text-xl font-bold">Sign in or create an account</h2>
          <p className="mt-2 text-navy-soft">We email you a sign-in link and code. No password needed.</p>
          <label htmlFor="account-email" className="mt-6 block text-sm font-semibold">Business email</label>
          <input
            id="account-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field mt-2"
            placeholder="you@business.co.ke"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'account-error' : undefined}
          />
          <button type="submit" disabled={busy} className="btn btn-lg btn-primary mt-5 w-full disabled:opacity-60">
            <Mail aria-hidden="true" className="h-5 w-5" />
            {busy ? 'Sending…' : 'Email me a code'}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} noValidate>
          <h2 className="text-xl font-bold">Check your email</h2>
          <p className="mt-2 text-navy-soft">
            We sent an email to <span className="font-semibold text-navy">{email}</span>. Tap the sign-in link in it, or type
            the code from the email here. Both work for 1 hour.
          </p>
          <label htmlFor="account-code" className="mt-6 block text-sm font-semibold">Code</label>
          <input
            id="account-code"
            ref={codeRef}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit code"
            className="field mt-2 font-display text-2xl tracking-[0.3em]"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'account-error' : undefined}
          />
          <button type="submit" disabled={busy} className="btn btn-lg btn-primary mt-5 w-full disabled:opacity-60">
            {busy ? 'Checking…' : 'Sign in'}
          </button>
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
            <button
              type="button"
              onClick={() => {
                setStep('email');
                setCode('');
                setError(null);
              }}
              className="btn btn-ghost px-2 text-navy-soft"
            >
              Use a different email
            </button>
            <button type="button" disabled={wait > 0 || busy} onClick={() => void send()} className="btn btn-ghost px-2 text-teal-dark disabled:text-navy-soft">
              {wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code'}
            </button>
          </div>
        </form>
      )}
      <p id="account-error" role="alert" className="mt-4 min-h-6 text-sm font-semibold text-error">
        {error}
      </p>
    </div>
  );
}

/** `key` keeps the editor mounted when a new counter is saved for the first time. */
type Editing = { key: string; row?: CounterRow } | null;

function MyCounters({ session, onSignedOut }: { session: Session; onSignedOut: () => void }) {
  const [rows, setRows] = useState<CounterRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setRows(await listMyCounters(session.user.id));
    } catch (e) {
      setError(friendlyError(e));
      setRows([]);
    }
  }, [session.user.id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (editing) {
    const { key, row: current } = editing;
    return (
      <DashboardPage
        key={key}
        account={{
          slug: current?.slug,
          isNew: !current,
          initial: current ? rowToCounter(current) : undefined,
          onSave: async (counter, slug) => {
            const row = current ? await updateCounter(current.id, counter) : await createCounter(slug, counter);
            setEditing({ key, row });
          },
          onBack: () => {
            setEditing(null);
            void load();
          },
        }}
      />
    );
  }

  const remove = async (row: CounterRow) => {
    if (confirmDelete !== row.id) {
      setConfirmDelete(row.id);
      return;
    }
    setConfirmDelete(null);
    try {
      await deleteCounter(row.id);
      await load();
    } catch (e) {
      setError(friendlyError(e));
    }
  };

  const full = (rows?.length ?? 0) >= MAX_COUNTERS;

  return (
    <AppShell title="My counters | Deaf-Verified">
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">My counters</h1>
            <p className="mt-2 text-navy-soft">
              Signed in as <span className="font-semibold text-navy">{session.user.email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              onSignedOut();
            }}
            className="btn btn-secondary"
          >
            <LogOut aria-hidden="true" className="h-5 w-5" />
            Sign out
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-6 flex items-start gap-2 font-semibold text-error">
            <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            {error}
          </p>
        )}

        {rows === null ? (
          <div className="card mt-8 p-6" role="status">
            <p className="font-semibold">Loading your counters…</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="card mt-8 p-8 text-center">
            <h2 className="text-xl font-bold">No counters yet</h2>
            <p className="mt-2 text-navy-soft">Create your first counter. Its QR code stays the same even when you change phrases later.</p>
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            {rows.map((row) => (
              <li key={row.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-bold">{row.name}</p>
                  <p className="text-sm text-navy-soft">
                    {[CATEGORIES.find((c) => c.id === row.category)?.label, row.area].filter(Boolean).join(', ')}
                  </p>
                  <p className="mt-2 inline-flex rounded-full bg-amber-tint px-3 py-0.5 text-xs font-semibold text-amber-ink">
                    {STATUS_LABEL[row.status]}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setEditing({ key: row.id, row })} className="btn btn-primary">
                    <Pencil aria-hidden="true" className="h-5 w-5" />
                    Edit
                  </button>
                  <a href={liveCounterUrl(row.slug)} className="btn btn-secondary">
                    <ExternalLink aria-hidden="true" className="h-5 w-5" />
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={() => void remove(row)}
                    onBlur={() => setConfirmDelete((id) => (id === row.id ? null : id))}
                    className={`btn ${confirmDelete === row.id ? 'bg-error text-white' : 'btn-secondary'}`}
                    aria-label={confirmDelete === row.id ? `Confirm: delete ${row.name} for good` : `Delete ${row.name}`}
                  >
                    <Trash2 aria-hidden="true" className="h-5 w-5" />
                    {confirmDelete === row.id ? 'Tap again to delete' : 'Delete'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6">
          <button
            type="button"
            disabled={full || rows === null}
            onClick={() => setEditing({ key: `new-${Date.now()}` })}
            className="btn btn-lg btn-navy disabled:opacity-50"
          >
            <Plus aria-hidden="true" className="h-5 w-5" />
            New counter
          </button>
          {full && <p className="mt-2 text-sm text-navy-soft">You have {MAX_COUNTERS} counters, the most allowed during the pilot.</p>}
          <p className="mt-4 text-sm text-navy-soft">
            Deleting a counter stops its QR code from working. Printed standees for it will show “counter not found”.
          </p>
        </div>
      </section>
    </AppShell>
  );
}

/** /account: business sign-in and the counters saved to that account. */
export function AccountPage() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!ACCOUNTS_ENABLED) return;
    let unsubscribe: (() => void) | undefined;
    getSession()
      .then(setSession)
      .catch(() => setSession(null));
    void getSupabase().then((supabase) => {
      const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => unsubscribe?.();
  }, []);

  if (!ACCOUNTS_ENABLED) {
    return (
      <AppShell title="Business accounts | Deaf-Verified">
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="card p-8">
            <h1 className="text-2xl font-extrabold">Business accounts are coming soon</h1>
            <p className="mt-3 text-navy-soft">You can already create a free counter and print its QR standee without an account.</p>
            <Link to="/dashboard" className="btn btn-primary mt-6">Create a counter</Link>
          </div>
        </section>
      </AppShell>
    );
  }

  if (session) return <MyCounters session={session} onSignedOut={() => setSession(null)} />;

  return (
    <AppShell title="Business sign in | Deaf-Verified">
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h1 className="text-center text-3xl font-extrabold sm:text-4xl">Business account</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-lg text-navy-soft">
          Save your counters, edit phrases any time, and keep the same QR code on your counter.
        </p>
        <div className="mt-8">
          {session === undefined ? (
            <div className="card mx-auto max-w-md p-8" role="status">
              <p className="font-semibold">Loading…</p>
            </div>
          ) : (
            <SignIn onSignedIn={setSession} />
          )}
        </div>
      </section>
    </AppShell>
  );
}
