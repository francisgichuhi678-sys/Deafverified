import { useEffect, useState, type FormEvent } from 'react';
import QRCode from 'qrcode';
import { AppShell } from '@/components/AppShell';
import { Link } from '@/router';
import { categoryTiles, phrases, type BusinessCategory } from '@/data';
import { pictogramFor } from '@/lib/pictograms';
import {
  counterUrl,
  getMyCounters,
  saveMyCounter,
  type SharedCounter,
} from '@/lib/share';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';

const CATEGORIES: BusinessCategory[] = [
  'Clinic',
  'Pharmacy',
  'Salon',
  'Bank branch',
  'Shop',
];

const PILOT_EMAIL = 'deafverified0@gmail.com';

const inputClass =
  'mt-2 w-full rounded-2xl border-[1.5px] border-navy/15 bg-white p-3 text-lg';

export function StartPage() {
  const [name, setName] = useState('');
  const [area, setArea] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('Pharmacy');
  const [tiles, setTiles] = useState<string[]>(categoryTiles.Pharmacy);
  const [enabled, setEnabled] = useState<string[]>(phrases.map((p) => p.id));
  const [error, setError] = useState('');
  const [created, setCreated] = useState<SharedCounter | null>(null);
  const [mine, setMine] = useState<SharedCounter[]>(getMyCounters);

  const changeCategory = (value: BusinessCategory) => {
    setCategory(value);
    setTiles(categoryTiles[value]);
  };

  const togglePhrase = (id: string) =>
    setEnabled((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Enter the business name.');
      document.getElementById('biz-name')?.focus();
      return;
    }
    if (enabled.length === 0) {
      setError('Switch on at least one phrase.');
      return;
    }
    setError('');
    const counter: SharedCounter = {
      v: 1,
      n: name.trim(),
      a: area.trim(),
      c: category,
      t: tiles.map((t) => t.trim()).filter(Boolean).slice(0, 8),
      p: phrases.map((p) => p.id).filter((id) => enabled.includes(id)),
    };
    saveMyCounter(counter);
    setMine(getMyCounters());
    setCreated(counter);
    requestAnimationFrame(() =>
      document.getElementById('counter-ready')?.scrollIntoView({ behavior: 'smooth' })
    );
  };

  return (
    <AppShell title="Create your counter | Deaf-Verified">
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-tint px-4 py-2 text-sm font-bold text-navy">
          Free during the Nairobi pilot
        </p>
        <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
          Create your counter in two minutes
        </h2>
        <p className="mt-3 max-w-prose text-lg">
          Fill this in and you get a working QR code. Print it, put it on your
          counter, and any customer can scan it with their phone camera to open
          your phrase board with Kenyan Sign Language clips. No app, no sign-in.
        </p>

        <form
          onSubmit={onSubmit}
          noValidate
          className="no-print mt-8 space-y-8 rounded-2xl border-[1.5px] border-navy/15 bg-white p-6 sm:p-8"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="biz-name" className="block font-bold">
                Business name <span className="text-error">*</span>
              </label>
              <input
                id="biz-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
                aria-invalid={error === 'Enter the business name.'}
                placeholder="e.g. Mama Njeri Pharmacy"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="biz-area" className="block font-bold">
                Area
              </label>
              <input
                id="biz-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                maxLength={80}
                placeholder="e.g. Westlands, Nairobi"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="biz-category" className="block font-bold">
                Type of business
              </label>
              <select
                id="biz-category"
                value={category}
                onChange={(e) => changeCategory(e.target.value as BusinessCategory)}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className="text-xl font-bold">
              Service tiles customers can tap
            </legend>
            <p className="mt-1 text-navy-soft">
              Pre-filled for a {category.toLowerCase()}. Edit them to match your
              counter (up to 8).
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {tiles.map((tile, index) => (
                <li key={index} className="flex items-center gap-2">
                  <label htmlFor={`tile-${index}`} className="sr-only">
                    Tile {index + 1}
                  </label>
                  <input
                    id={`tile-${index}`}
                    value={tile}
                    maxLength={40}
                    onChange={(e) =>
                      setTiles((prev) =>
                        prev.map((t, i) => (i === index ? e.target.value : t))
                      )
                    }
                    className="w-full rounded-2xl border-[1.5px] border-navy/15 bg-white p-3"
                  />
                  <button
                    type="button"
                    onClick={() => setTiles((prev) => prev.filter((_, i) => i !== index))}
                    aria-label={`Remove tile ${tile || index + 1}`}
                    className="min-h-12 min-w-12 shrink-0 rounded-2xl border-[1.5px] border-navy/15 bg-white p-2 text-navy transition-colors duration-150 hover:bg-teal-tint"
                  >
                    <Trash2 aria-hidden="true" className="mx-auto h-5 w-5" />
                  </button>
                </li>
              ))}
            </ul>
            {tiles.length < 8 && (
              <button
                type="button"
                onClick={() => setTiles((prev) => [...prev, ''])}
                className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border-[1.5px] border-navy/15 bg-white px-5 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
              >
                <Plus aria-hidden="true" className="h-5 w-5" />
                Add a tile
              </button>
            )}
          </fieldset>

          <fieldset>
            <legend className="text-xl font-bold">
              KSL phrases on your board
            </legend>
            <p className="mt-1 text-navy-soft">
              {enabled.length} of {phrases.length} switched on. Each one opens a
              Kenyan Sign Language clip.
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {phrases.map((p) => {
                const on = enabled.includes(p.id);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => togglePhrase(p.id)}
                      className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border-[1.5px] border-navy/15 p-3 text-left transition-colors duration-150 ${
                        on ? 'bg-teal-tint' : 'bg-white opacity-70'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-navy ${
                          on ? 'bg-teal text-white' : 'bg-white'
                        }`}
                      >
                        {on && <Check className="h-5 w-5" />}
                      </span>
                      <span>
                        <span className="block font-bold">{p.english}</span>
                        <span className="block text-sm text-navy-soft">{p.kiswahili}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          {error && (
            <p role="alert" className="font-bold text-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center rounded-full bg-teal px-8 text-lg font-bold text-white transition-colors duration-150 hover:bg-teal-dark sm:w-auto"
          >
            Create my counter
          </button>
          <p className="text-sm text-navy-soft">
            Your counter lives inside its link and QR code. We do not collect or
            store your details on a server.
          </p>
        </form>

        {created && <CounterReady counter={created} />}

        {mine.length > 0 && (
          <section aria-labelledby="mine-heading" className="no-print mt-12">
            <h2 id="mine-heading" className="text-2xl font-bold">
              Counters made on this device
            </h2>
            <ul className="mt-4 space-y-3">
              {mine.map((c) => (
                <li
                  key={`${c.n}-${c.a}`}
                  className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-navy/15 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-bold">{c.n}</p>
                    <p className="text-sm text-navy-soft">
                      {[c.c, c.a].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCreated(c);
                        requestAnimationFrame(() =>
                          document
                            .getElementById('counter-ready')
                            ?.scrollIntoView({ behavior: 'smooth' })
                        );
                      }}
                      className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-navy/15 bg-white px-5 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
                    >
                      Show QR code
                    </button>
                    <a
                      href={counterUrl(c)}
                      className="inline-flex min-h-12 items-center rounded-full bg-teal px-5 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
                    >
                      Open counter
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>
    </AppShell>
  );
}

function CounterReady({ counter }: { counter: SharedCounter }) {
  const url = counterUrl(counter);
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(url, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0B2545', light: '#FFFFFF' },
    })
      .then((data) => !cancelled && setQr(data))
      .catch(() => !cancelled && setQr(null));
    return () => {
      cancelled = true;
    };
  }, [url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
  };

  const fileSlug = counter.n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const pilotMail = `mailto:${PILOT_EMAIL}?subject=${encodeURIComponent(
    `Join the Nairobi pilot: ${counter.n}`
  )}&body=${encodeURIComponent(
    `Business: ${counter.n}\nArea: ${counter.a}\nType: ${counter.c}\nCounter link: ${url}\n\nContact person and phone:\n`
  )}`;

  return (
    <section
      id="counter-ready"
      aria-labelledby="ready-heading"
      className="mt-10 scroll-mt-24 rounded-2xl border-[1.5px] border-navy/15 bg-white p-6 sm:p-8"
    >
      <h2 id="ready-heading" className="no-print text-2xl font-bold text-teal">
        Your counter is live
      </h2>
      <p className="no-print mt-2 text-navy-soft">
        Scan the code with any phone camera to test it now.
      </p>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div
          id="print-counter-card"
          className="rounded-2xl border-[1.5px] border-navy/15 bg-cream p-6 text-center"
        >
          <p className="text-2xl font-bold">Scan to communicate</p>
          <p className="mt-1 text-navy-soft">
            Point your phone camera here to open our phrase board with Kenyan
            Sign Language.
          </p>
          {qr ? (
            <img
              src={qr}
              alt={`QR code for the ${counter.n} counter`}
              className="mx-auto mt-4 w-56 rounded-xl border-[1.5px] border-navy/15 bg-white"
            />
          ) : (
            <div className="mx-auto mt-4 h-56 w-56 animate-pulse rounded-xl bg-white" />
          )}
          <p className="mt-4 text-xl font-bold">{counter.n}</p>
          {counter.a && <p className="text-navy-soft">{counter.a}</p>}
          <div className="mt-3 flex flex-wrap justify-center gap-2" aria-hidden="true">
            {counter.p.slice(0, 4).map((id) => (
              <span key={id} className="text-navy [&>svg]:h-7 [&>svg]:w-7">
                {pictogramFor(id)}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm font-bold">deafverified.tech</p>
        </div>

        <div className="no-print flex flex-col gap-3">
          <a
            href={url}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
          >
            <ExternalLink aria-hidden="true" className="h-5 w-5" />
            Open my counter
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-navy/15 bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
          >
            <Printer aria-hidden="true" className="h-5 w-5" />
            Print counter card
          </button>
          {qr && (
            <a
              href={qr}
              download={`deaf-verified-${fileSlug || 'counter'}-qr.png`}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-navy/15 bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
            >
              <Download aria-hidden="true" className="h-5 w-5" />
              Download QR code
            </a>
          )}
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-navy/15 bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
          >
            {copied ? (
              <Check aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Copy aria-hidden="true" className="h-5 w-5" />
            )}
            {copied ? 'Link copied' : 'Copy link'}
          </button>
          <span role="status" className="sr-only">
            {copied ? 'Link copied' : ''}
          </span>

          <div className="mt-4 rounded-2xl border-2 border-navy bg-amber-tint p-5">
            <h3 className="text-lg font-bold">Want the Deaf-Verified badge?</h3>
            <p className="mt-1">
              Join the Nairobi pilot. Deaf reviewers visit your counter, check
              the experience, and help your staff with the first conversation.
            </p>
            <a
              href={pilotMail}
              className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-5 font-bold text-white transition-colors duration-150 hover:bg-navy-soft"
            >
              <Mail aria-hidden="true" className="h-5 w-5" />
              Request a pilot visit
            </a>
          </div>
          <Link
            to="/directory"
            className="mt-2 text-sm font-bold text-teal underline hover:text-teal-dark"
          >
            See example counters in the directory
          </Link>
        </div>
      </div>
    </section>
  );
}
