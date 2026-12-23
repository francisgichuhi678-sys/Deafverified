import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BusinessPage } from '@/pages/BusinessPage';
import { Link, usePath } from '@/router';
import { categoryTiles, type Business } from '@/data';
import type { CounterConfig } from '@/lib/storage';
import { ACCOUNTS_ENABLED, getCounterBySlug, type CounterRow } from '@/lib/accounts';

const BADGES: Record<CounterRow['status'], string> = {
  pilot: 'Pilot counter: not yet audited by Deaf reviewers',
  'in-progress': 'Deaf-led audit in progress',
  verified: 'Deaf-Verified',
};

type State =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'error' }
  | { kind: 'ready'; row: CounterRow };

/** A business account's counter, opened from its permanent QR link: /v/<slug>. */
export function LiveCounterPage() {
  const path = usePath().split('#')[0];
  const slug = decodeURIComponent(path.replace(/^\/v\//, '')).toLowerCase();
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    if (!ACCOUNTS_ENABLED) {
      setState({ kind: 'missing' });
      return;
    }
    let cancelled = false;
    setState({ kind: 'loading' });
    getCounterBySlug(slug)
      .then((row) => !cancelled && setState(row ? { kind: 'ready', row } : { kind: 'missing' }))
      .catch(() => !cancelled && setState({ kind: 'error' }));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (state.kind === 'ready') document.title = `${state.row.name} - KSL phrase board | Deaf-Verified`;
  }, [state]);

  if (state.kind === 'ready') {
    const { row } = state;
    const business: Business = {
      slug: row.slug,
      name: row.name,
      category: row.category,
      area: row.area,
      services: row.tiles,
      status: row.status,
      summary: '',
    };
    const config: CounterConfig = {
      slug: row.slug,
      enabledPhrases: row.phrases,
      tiles: row.tiles.length > 0 ? row.tiles : categoryTiles[row.category] ?? [],
    };
    return <BusinessPage resolved={{ business, config }} badge={BADGES[row.status]} />;
  }

  return (
    <AppShell title="Counter | Deaf-Verified">
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        {state.kind === 'loading' ? (
          <div className="card p-8" role="status">
            <p className="font-semibold">Opening the counter…</p>
            <div className="mt-4 h-3 w-2/3 animate-pulse rounded bg-canvas" />
          </div>
        ) : (
          <div className="card p-8">
            <p className="flex items-start gap-3 text-error">
              <AlertCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span className="font-semibold">
                {state.kind === 'error'
                  ? 'We could not load this counter. Check your internet connection and scan the QR code again.'
                  : 'We could not find a counter at this link. Ask the counter staff to show you the Deaf-Verified QR code again.'}
              </span>
            </p>
            <Link to="/directory" className="btn btn-primary mt-6">
              Find a counter
            </Link>
          </div>
        )}
      </section>
    </AppShell>
  );
}
