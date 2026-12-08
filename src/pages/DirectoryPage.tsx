import { useState } from 'react';
import { Link } from '@/router';
import { AppShell } from '@/components/AppShell';
import { StatusBadge } from '@/components/StatusBadge';
import { getBusinesses, getCounterConfig } from '@/lib/storage';
import { CATEGORIES, CATEGORY_META, categoryTiles, phrases, type Business, type BusinessCategory } from '@/data';
import { ChevronDown, Info, MapPin, Search } from 'lucide-react';

export function DirectoryPage() {
  const businesses = getBusinesses();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BusinessCategory | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);

  const matches = (b: Business) => {
    const q = query.trim().toLowerCase();
    const textMatch = q === '' || b.name.toLowerCase().includes(q) || b.area.toLowerCase().includes(q);
    return textMatch && (category === 'all' || b.category === category);
  };
  const results = businesses.filter(matches);

  const phraseCount = (b: Business) =>
    getCounterConfig(b.slug, categoryTiles[b.category]).enabledPhrases.filter((id) => phrases.some((p) => p.id === id)).length;

  return (
    <AppShell title="Find a counter | Deaf-Verified">
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="text-4xl font-extrabold">Find a counter</h1>
        <p className="mt-3 max-w-prose text-lg text-navy-soft">
          Places in Nairobi with a Kenyan Sign Language phrase board at the counter.
        </p>

        <div role="note" className="mt-6 flex gap-3 rounded-2xl border border-teal/20 bg-teal-tint px-4 py-3 text-navy">
          <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-teal-dark" />
          <p>
            <span className="font-semibold">Sample pilot listings.</span> These businesses are examples while the first
            Nairobi businesses join. Real listings appear as counters are set up and visited by Deaf reviewers.
          </p>
        </div>

        <form role="search" aria-label="Filter counters" onSubmit={(e) => e.preventDefault()} className="mt-8">
          <label htmlFor="directory-search" className="sr-only">Search by business name or neighbourhood</label>
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-soft" />
            <input
              id="directory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or neighbourhood, e.g. Westlands, Kilimani, CBD, Karen"
              className="field min-h-12 pl-12"
            />
          </div>
          <div role="group" aria-label="Category" className="mt-3 flex flex-wrap gap-2">
            {[{ id: 'all' as const, label: 'All' }, ...CATEGORIES].map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
                className={`btn min-h-11 rounded-full px-4 text-sm ${category === c.id ? 'bg-navy text-white' : 'btn-secondary'}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {results.length} {results.length === 1 ? 'counter' : 'counters'} found.
          </p>
        </form>

        {results.length === 0 ? (
          <div className="card mt-8 p-8 text-center">
            <p className="font-semibold">No counters match “{query}”.</p>
            <p className="mt-2 text-navy-soft">Try another neighbourhood, or show all categories.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="btn btn-secondary mt-4"
            >
              Clear search
            </button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {results.map((b) => {
              const expanded = open === b.slug;
              return (
                <li key={b.slug} className="card flex flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={b.status} />
                    <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-navy-soft">Example</span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold">{b.name}</h2>
                  <p className="mt-1 text-sm text-navy-soft">{CATEGORY_META[b.category]}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-canvas px-2.5 py-1 font-medium">
                      <MapPin aria-hidden="true" className="h-4 w-4 text-navy-soft" />
                      {b.area.split(',')[0]}
                    </span>
                    <span className="inline-flex items-center rounded-lg bg-teal-tint px-2.5 py-1 font-medium text-teal-dark">
                      {phraseCount(b)} KSL phrases
                    </span>
                  </div>
                  {expanded && (
                    <div id={`details-${b.slug}`} className="mt-4 border-t border-line pt-4">
                      <p className="text-navy-soft">{b.summary}</p>
                      <p className="mt-2 text-sm"><span className="font-semibold">Services:</span> {b.services.join(', ')}</p>
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link to={`/b/${b.slug}`} className="btn btn-primary">Open Counter Board</Link>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={`details-${b.slug}`}
                      onClick={() => setOpen(expanded ? null : b.slug)}
                      className="btn btn-secondary"
                    >
                      {expanded ? 'Hide details' : 'View Details'}
                      <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
