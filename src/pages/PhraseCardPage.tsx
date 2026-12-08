import { Link } from '@/router';
import { AppShell } from '@/components/AppShell';
import { getBusinessBySlug, getCounterConfig } from '@/lib/storage';
import { phrases } from '@/data';
import { AlertCircle, Printer } from 'lucide-react';
import { pictogramFor } from '@/lib/pictograms';

export function PhraseCardPage() {
  const path = window.location.pathname.replace(/\.html$/, '').replace(/\/+$/, '');
  const slug = path.replace(/^\/b\//, '').replace(/\/card$/, '');
  const business = getBusinessBySlug(slug);

  if (!business) {
    return (
      <AppShell title="Business not found">
        <main className="mx-auto max-w-3xl px-4 py-16">
          <div className="rounded-2xl border-[1.5px] border-navy/15 bg-white p-8">
            <p className="flex items-start gap-3 text-error">
              <AlertCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span className="font-bold">
                We could not find a business at this link.
              </span>
            </p>
            <Link
              to="/directory"
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
            >
              Browse the directory
            </Link>
          </div>
        </main>
      </AppShell>
    );
  }

  const config = getCounterConfig(business.slug, []);
  const boardPhrases = phrases.filter((phrase) =>
    config.enabledPhrases.includes(phrase.id)
  );

  return (
    <AppShell title={`Phrase card — ${business.name}`}>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div
          id="print-phrase-card"
          className="mx-auto rounded-2xl border-[1.5px] border-navy/15 bg-white p-4 text-[14px]"
          style={{
            maxWidth: '128mm',
            maxHeight: '190mm',
          }}
        >
          <header className="text-center">
            <p className="text-2xl font-bold">Scan to communicate</p>
            <p className="mt-1 text-navy-soft">
              Point your phone camera at the code to open the phrase board.
            </p>
          </header>

          <ul className="mt-6 grid grid-cols-4 gap-3">
            {boardPhrases.map((phrase) => {
              const icon = pictogramFor(phrase.id);
              return (
                <li
                  key={phrase.id}
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-navy p-3 text-center"
                >
                  <span aria-hidden="true" className="text-navy">
                    {icon}
                  </span>
                  <span className="mt-1 text-sm font-bold">{phrase.english}</span>
                  <span className="text-xs text-navy-soft">
                    {phrase.kiswahili}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center justify-center gap-6">
            <span
              aria-hidden="true"
              className="text-navy [&>svg]:h-24 [&>svg]:w-24"
            >
              {pictogramFor('qr')}
            </span>
            <div>
              <p className="text-lg font-bold">{business.name}</p>
              <p className="text-navy-soft">{business.area}</p>
              <p className="mt-1 text-sm text-navy-soft">
                Deaf-Verified — Every counter, ready for every customer.
              </p>
            </div>
          </div>
        </div>

        <div className="no-print mt-6">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
          >
            <Printer aria-hidden="true" className="h-5 w-5" />
            Print phrase card
          </button>
          <p className="mt-2 text-sm text-navy-soft">
            Open this page in its own tab to print.
          </p>
        </div>
      </main>
    </AppShell>
  );
}
