import { useMemo, useState } from 'react';
import { Link } from '@/router';
import { AppShell } from '@/components/AppShell';
import { getBusinesses } from '@/lib/storage';
import {
  CATEGORY_META,
  STATUS_META,
  type Business,
  type BusinessCategory,
} from '@/data';
import { ArrowRight, MapPin, Search } from 'lucide-react';

function dedupe(values: string[]): string[] {
  return Array.from(new Set(values)).sort();
}

export function DirectoryPage() {
  const businesses = getBusinesses();

  const areas = useMemo(
    () =>
      dedupe(
        businesses.map(
          (business) => business.area.split(',').slice(-1)[0].trim()
        )
      ),
    [businesses]
  );
  const categories = useMemo(
    () => dedupe(businesses.map((business) => business.category)),
    [businesses]
  );

  const [query, setQuery] = useState('');
  const [area, setArea] = useState('all');
  const [category, setCategory] = useState('all');

  const matches = (business: Business) => {
    const q = query.trim().toLowerCase();
    const textMatch =
      q === '' ||
      business.name.toLowerCase().includes(q) ||
      business.summary.toLowerCase().includes(q) ||
      business.services.some((service) => service.toLowerCase().includes(q));
    const areaMatch = area === 'all' || business.area.endsWith(area);
    const categoryMatch = category === 'all' || business.category === category;
    return textMatch && areaMatch && categoryMatch;
  };

  const results = businesses.filter(matches);

  const selectClass =
    'mt-2 w-full rounded-2xl border-[1.5px] border-navy/20 bg-white p-3 font-bold';

  return (
    <AppShell title="Directory of Deaf-Verified businesses">
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-4xl font-bold tracking-[-0.01em]">Find a counter</h1>
        <p className="mt-3 max-w-prose text-lg text-navy-soft">
          Places in Nairobi with a Kenyan Sign Language phrase board at the counter.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-tint px-3 py-1 text-sm font-bold text-navy">
          These are example listings while the pilot starts
        </p>

        <form
          role="search"
          aria-label="Filter businesses"
          onSubmit={(event) => event.preventDefault()}
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]"
        >
          <div className="sm:col-span-2 lg:col-span-1">
            <label htmlFor="directory-search" className="block font-bold">
              Search
            </label>
            <input
              id="directory-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name or service"
              className="mt-2 w-full rounded-2xl border-[1.5px] border-navy/20 bg-white p-3"
            />
          </div>
          <div>
            <label htmlFor="filter-area" className="block font-bold">
              Area
            </label>
            <select
              id="filter-area"
              value={area}
              onChange={(event) => setArea(event.target.value)}
              className={selectClass}
            >
              <option value="all">All areas</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-type" className="block font-bold">
              Type
            </label>
            <select
              id="filter-type"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={selectClass}
            >
              <option value="all">All types</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_META[c as BusinessCategory] ?? c}
                </option>
              ))}
            </select>
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {results.length} {results.length === 1 ? 'business' : ' businesses'} match.
          </p>
        </form>

        {results.length === 0 ? (
          <div className="mt-8 rounded-2xl border-[1.5px] border-navy/15 bg-white p-8 text-center">
            <Search aria-hidden="true" className="mx-auto h-8 w-8 text-navy-soft" />
            <p className="mt-3 font-bold">
              No businesses match those filters.
            </p>
            <p className="mt-2 text-navy-soft">
              Try clearing the search or choosing &quot;All areas&quot; and
              &quot;All types&quot; to see every listing.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setArea('all');
                setCategory('all');
              }}
              className="mt-4 inline-flex min-h-12 items-center rounded-full border-[1.5px] border-navy/15 bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {results.map((business) => (
              <li key={business.slug}>
                <Link
                  to={`/b/${business.slug}`}
                  className="group flex h-full flex-col rounded-[24px] bg-white p-6 ring-1 ring-navy/10 transition duration-150 hover:ring-[1.5px] hover:ring-teal"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span className="block text-xl font-bold">{business.name}</span>
                      <span className="mt-1 flex items-center gap-1 text-navy-soft">
                        <MapPin aria-hidden="true" className="h-4 w-4 shrink-0" />
                        {business.area}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-cream px-3 py-1 text-xs font-bold text-navy-soft">
                      Example: {STATUS_META[business.status].label}
                    </span>
                  </span>
                  <span className="mt-4 block flex-1 text-navy-soft">{business.summary}</span>
                  <span className="mt-4 block text-sm text-navy-soft">{business.services.join(', ')}</span>
                  <span className="mt-5 inline-flex items-center gap-2 font-bold text-teal group-hover:text-teal-dark">
                    Open phrase board
                    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  );
}
