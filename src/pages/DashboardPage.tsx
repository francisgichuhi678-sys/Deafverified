import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AppShell } from '@/components/AppShell';
import {
  getBusinesses,
  getCounterConfig,
  saveCounterConfig,
} from '@/lib/storage';
import { getRole, setRole } from '@/lib/role';
import { setDisplayPrefs } from '@/lib/displayPrefs';
import { phrases } from '@/data';
import { Link } from '@/router';
import {
  AlertCircle,
  Check,
  Download,
  Loader2,
  Monitor,
  Printer,
  QrCode,
  RefreshCw,
} from 'lucide-react';

export function DashboardPage() {
  if (getRole() !== 'business') {
    return (
      <AppShell title="Business dashboard">
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border-2 border-navy bg-white p-8">
            <p className="flex items-start gap-3 text-error">
              <AlertCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span className="font-bold">
                This example dashboard is for businesses.
              </span>
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/start"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
              >
                Create your own counter
              </Link>
              <button
                type="button"
                onClick={() => {
                  setRole('business');
                  window.location.reload();
                }}
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-navy bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
              >
                View the example dashboard
              </button>
            </div>
          </div>
        </section>
      </AppShell>
    );
  }

  return <BusinessDashboard />;
}

function BusinessDashboard() {
  const businesses = getBusinesses();
  const [selectedSlug, setSelectedSlug] = useState<string>(businesses[0]?.slug ?? '');
  const business = businesses.find((b) => b.slug === selectedSlug);

  const config = business ? getCounterConfig(business.slug, []) : null;
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const p of phrases) initial[p.id] = true;
    return initial;
  });
  const [tiles, setTiles] = useState<string[]>([]);
  const [clips, setClips] = useState<Record<string, string>>({});
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [regenKey, setRegenKey] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!business) return;
    const cfg = getCounterConfig(business.slug, []);
    const next: Record<string, boolean> = {};
    for (const p of phrases) next[p.id] = cfg.enabledPhrases.includes(p.id);
    setEnabled(next);
    setTiles(cfg.tiles);
    setClips({});
    setQrUrl(null);
    setQrError(false);
  }, [business?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let cancelled = false;
    const make = async () => {
      if (!business) return;
      setQrLoading(true);
      setQrError(false);
      try {
        const url = `${window.location.origin}/b/${business.slug}`;
        const dataUrl = await QRCode.toDataURL(url, {
          width: 512,
          margin: 2,
          color: { dark: '#0B2545', light: '#FFFFFF' },
        });
        if (!cancelled) setQrUrl(dataUrl);
      } catch {
        if (!cancelled) setQrError(true);
      } finally {
        if (!cancelled) setQrLoading(false);
      }
    };
    make();
    return () => {
      cancelled = true;
    };
  }, [business?.slug, regenKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!business || !config) {
    return (
      <AppShell title="Business dashboard">
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border-2 border-navy bg-white p-8">
            <p className="flex items-start gap-3 text-error">
              <AlertCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span className="font-bold">No businesses available.</span>
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
            >
              Back to home
            </Link>
          </div>
        </section>
      </AppShell>
    );
  }

  const enabledCount = phrases.filter((p) => enabled[p.id]).length;

  const togglePhrase = (id: string) => {
    setEnabled((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      saveCounterConfig({ slug: business.slug, enabledPhrases: phrases.filter((p) => next[p.id]).map((p) => p.id), tiles });
      return next;
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  const updateTile = (index: number, value: string) => {
    setTiles((prev) => {
      const next = [...prev];
      next[index] = value;
      saveCounterConfig({ slug: business.slug, enabledPhrases: phrases.filter((p) => enabled[p.id]).map((p) => p.id), tiles: next });
      return next;
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1500);
  };

  const addTile = () => {
    setTiles((prev) => {
      const next = [...prev, 'New tile'];
      saveCounterConfig({ slug: business.slug, enabledPhrases: phrases.filter((p) => enabled[p.id]).map((p) => p.id), tiles: next });
      return next;
    });
  };

  const removeTile = (index: number) => {
    setTiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      saveCounterConfig({ slug: business.slug, enabledPhrases: phrases.filter((p) => enabled[p.id]).map((p) => p.id), tiles: next });
      return next;
    });
  };

  const onClipUpload = (id: string, file: File | undefined) => {
    if (!file) return;
    setClips((prev) => ({ ...prev, [id]: URL.createObjectURL(file) }));
  };

  const downloadQr = () => {
    if (!qrUrl || !business) return;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `deaf-verified-qr-${business.slug}.png`;
    link.click();
  };

  return (
    <AppShell title="Business dashboard">
      <section aria-labelledby="dashboard-heading" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 id="dashboard-heading" className="sr-only">Business dashboard</h1>
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border-2 border-navy bg-amber-tint p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-bold">
            This dashboard edits the example businesses on this device only.
            To make a QR code for your own counter, use Create a counter.
          </p>
          <Link
            to="/start"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
          >
            Create a counter
          </Link>
        </div>

        <div>
          <label htmlFor="business-select" className="block font-bold">
            Choose a business
          </label>
          <select
            id="business-select"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="mt-2 w-full max-w-md rounded-2xl border-2 border-navy bg-white p-3"
          >
            {businesses.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <section aria-labelledby="phrases-admin-heading" className="mt-10">
          <h2 id="phrases-admin-heading" className="text-2xl font-bold">
            Phrases on the counter board
          </h2>
          <p className="mt-1 text-navy-soft">
            {enabledCount} of {phrases.length} phrases will show at the counter.
          </p>
          <ul className="mt-4 space-y-3">
            {phrases.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-2xl border-2 border-navy bg-white p-4"
              >
                <div>
                  <p className="font-bold">{p.english}</p>
                  <p className="text-navy-soft">{p.kiswahili}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled[p.id]}
                  aria-label={`${enabled[p.id] ? 'Hide' : 'Show'} ${p.english} at the counter`}
                  onClick={() => togglePhrase(p.id)}
                  className={`relative inline-flex h-12 w-24 shrink-0 items-center rounded-full border-2 border-navy px-1 transition-colors duration-150 ${
                    enabled[p.id] ? 'bg-teal' : 'bg-cream'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-navy transition-transform duration-150 ${
                      enabled[p.id] ? 'translate-x-10' : 'translate-x-0'
                    }`}
                  >
                    <Check aria-hidden="true" className="h-5 w-5" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tiles-admin-heading" className="mt-10">
          <h2 id="tiles-admin-heading" className="text-2xl font-bold">
            Service tiles
          </h2>
          <p className="mt-1 text-navy-soft">
            Edit what customers can tap at this counter.
          </p>
          <ul className="mt-4 space-y-3">
            {tiles.map((tile, index) => (
              <li key={index} className="flex items-center gap-3">
                <label className="sr-only" htmlFor={`tile-${index}`}>
                  Service tile {index + 1}
                </label>
                <input
                  id={`tile-${index}`}
                  value={tile}
                  onChange={(e) => updateTile(index, e.target.value)}
                  className="w-full rounded-2xl border-2 border-navy bg-white p-3"
                />
                <button
                  type="button"
                  onClick={() => removeTile(index)}
                  aria-label={`Remove tile ${index + 1}`}
                  className="min-h-12 min-w-12 shrink-0 rounded-2xl border-2 border-error bg-white p-2 font-bold text-error transition-colors duration-150 hover:bg-error hover:text-white"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={addTile}
            className="mt-4 inline-flex min-h-12 items-center rounded-full border-2 border-navy bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
          >
            Add a tile
          </button>
        </section>

        <section aria-labelledby="clips-admin-heading" className="mt-10">
          <h2 id="clips-admin-heading" className="text-2xl font-bold">
            KSL sign clips
          </h2>
          <p className="mt-1 text-navy-soft">
            Upload a Kenyan Sign Language clip for each phrase. Clips are preview
            only here and are not saved between visits.
          </p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {phrases.map((p) => (
              <li key={p.id} className="rounded-2xl border-2 border-navy bg-white p-4">
                <p className="font-bold">{p.english}</p>
                <p className="text-navy-soft">{p.kiswahili}</p>
                <label
                  htmlFor={`clip-${p.id}`}
                  className="mt-3 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-navy bg-white px-4 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
                >
                  <RefreshCw aria-hidden="true" className="h-5 w-5" />
                  {clips[p.id] ? 'Replace clip' : 'Upload clip'}
                </label>
                <input
                  id={`clip-${p.id}`}
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) => onClipUpload(p.id, e.target.files?.[0])}
                />
                {clips[p.id] && (
                  <video
                    src={clips[p.id]}
                    controls
                    playsInline
                    className="mt-3 aspect-video w-full rounded-2xl border-2 border-navy bg-cream"
                  >
                    <track kind="captions" />
                  </video>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="qr-heading" className="mt-10">
          <h2 id="qr-heading" className="text-2xl font-bold">
            Counter QR code
          </h2>
          <p className="mt-1 text-navy-soft">
            Print this and tape it to the counter. Customers scan it to open the
            phrase board for {business.name}.
          </p>

          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border-2 border-navy bg-white p-6">
              {qrLoading && (
                <div className="flex aspect-square items-center justify-center">
                  <Loader2 aria-hidden="true" className="h-10 w-10 animate-spin text-teal" />
                  <span className="sr-only">Generating QR code</span>
                </div>
              )}
              {qrError && !qrLoading && (
                <p className="flex items-start gap-3 text-error">
                  <AlertCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
                  <span className="font-bold">
                    We could not generate the QR code. Try again.
                  </span>
                </p>
              )}
              {qrUrl && !qrLoading && (
                <img src={qrUrl} alt={`QR code linking to the counter page for ${business.name}`} className="w-full max-w-xs rounded-2xl border-2 border-navy" />
              )}
              {!qrUrl && !qrLoading && !qrError && (
                <div className="flex aspect-square items-center justify-center rounded-2xl border-2 border-navy bg-cream text-navy-soft">
                  <QrCode aria-hidden="true" className="h-10 w-10" />
                </div>
              )}
              <button
                type="button"
                onClick={downloadQr}
                disabled={!qrUrl}
                className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download aria-hidden="true" className="h-5 w-5" />
                Download QR code
              </button>
              <button
                type="button"
                onClick={() => setRegenKey((k) => k + 1)}
                className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint sm:ml-3"
              >
                <RefreshCw aria-hidden="true" className="h-5 w-5" />
                Regenerate QR code
              </button>
            </div>

            <div className="rounded-2xl border-2 border-navy bg-white p-6">
              <h3 className="text-lg font-bold">Printable counter card</h3>
              <p className="mt-1 text-navy-soft">
                A4-friendly card with the QR code and a short instruction.
              </p>
              <div
                id="print-counter-card"
                className="mt-4 rounded-2xl border-2 border-navy bg-cream p-6 text-center"
              >
                <p className="text-2xl font-bold">Scan to communicate</p>
                <p className="mt-1 text-navy-soft">
                  Point your phone camera at the code to open the phrase board.
                </p>
                {qrUrl && !qrLoading && (
                  <img
                    src={qrUrl}
                    alt=""
                    aria-hidden="true"
                    className="mx-auto mt-4 w-48 border-2 border-navy"
                  />
                )}
                <p className="mt-4 font-bold">{business.name}</p>
                <p className="text-navy-soft">{business.area}</p>
                <p className="mt-2 text-sm text-navy-soft">
                  Deaf-Verified — Every counter, ready for every customer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
              >
                <Printer aria-hidden="true" className="h-5 w-5" />
                Print counter card
              </button>
              <p className="mt-3 text-sm text-navy-soft">
                {saved ? 'Saved.' : 'Changes to tiles and phrases save automatically.'}
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="preview-heading" className="mt-10">
          <h2 id="preview-heading" className="text-2xl font-bold">
            Preview the counter page
          </h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to={`/b/${business.slug}`}
              className="inline-flex min-h-12 items-center rounded-full bg-amber px-6 font-bold text-navy transition-colors duration-150 hover:bg-amber-tint"
            >
              Open counter page for {business.name}
            </Link>
            <Link
              to={`/b/${business.slug}`}
              onClick={() => setDisplayPrefs({ counterMode: true })}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
            >
              <Monitor aria-hidden="true" className="h-5 w-5" />
              Open counter mode
            </Link>
            <Link
              to={`/b/${business.slug}/card`}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy bg-white px-6 font-bold text-navy transition-colors duration-150 hover:bg-teal-tint"
            >
              <Printer aria-hidden="true" className="h-5 w-5" />
              Print phrase card
            </Link>
          </div>
        </section>
      </section>
    </AppShell>
  );
}
