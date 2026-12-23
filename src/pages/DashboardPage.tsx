import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { AppShell } from '@/components/AppShell';
import { CATEGORIES, categoryTiles, phrases, type BusinessCategory } from '@/data';
import { pictogramFor } from '@/lib/pictograms';
import { counterUrl, getMyCounters, saveMyCounter, type SharedCounter } from '@/lib/share';
import { ArrowLeft, BarChart3, Check, Copy, Download, ExternalLink, Mail, Plus, Printer, Save, ScanLine, Trash2, Users } from 'lucide-react';
import { friendlyError, liveCounterUrl, makeSlug, randomSuffix } from '@/lib/accounts';

const PILOT_EMAIL = 'deafverified0@gmail.com';
const SITE = 'deafverified.tech';
const SCAN_EN = 'Scan to communicate in KSL & Text';
const SCAN_SW = 'Skani ili kuwasiliana kwa KSL na maandishi';

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setV(value), ms);
    return () => window.clearTimeout(t);
  }, [value, ms]);
  return v;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws the A5 standee (148 × 210 mm at 200 dpi) to a PNG data URL. */
async function renderStandeePng(counter: SharedCounter, qrDataUrl: string): Promise<string> {
  await document.fonts.ready;
  const W = 1166;
  const H = 1654;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0F2238';
  ctx.fillRect(0, H - 120, W, 120);

  const logo = await loadImage('/deaf-verified-logo.svg');
  const logoW = 620;
  const logoH = (logo.height / logo.width) * logoW || 150;
  ctx.drawImage(logo, (W - logoW) / 2, 90, logoW, logoH);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F2238';
  ctx.font = '800 76px "Plus Jakarta Sans", Inter, sans-serif';
  let y = 90 + logoH + 120;
  for (const line of wrapLines(ctx, counter.n, W - 160).slice(0, 2)) {
    ctx.fillText(line, W / 2, y);
    y += 86;
  }
  if (counter.a) {
    ctx.fillStyle = '#475569';
    ctx.font = '500 40px Inter, sans-serif';
    ctx.fillText(counter.a, W / 2, y);
  }

  const qr = await loadImage(qrDataUrl);
  const qrSize = 640;
  // Centre the QR block in the space left between the name and the footer band.
  const blockH = qrSize + 160;
  const top = y + 40;
  const qrY = Math.round(top + Math.max(0, (H - 120 - top - blockH) / 2));
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect((W - qrSize) / 2 - 6, qrY - 6, qrSize + 12, qrSize + 12);
  ctx.drawImage(qr, (W - qrSize) / 2, qrY, qrSize, qrSize);

  ctx.fillStyle = '#0F2238';
  ctx.font = '800 50px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText(SCAN_EN, W / 2, qrY + qrSize + 90);
  ctx.fillStyle = '#7A5200';
  ctx.font = '700 38px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText(SCAN_SW, W / 2, qrY + qrSize + 145);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px Inter, sans-serif';
  ctx.fillText(SITE, W / 2, H - 46);
  return canvas.toDataURL('image/png');
}

function fileSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'counter';
}

/** Business account mode: the counter is saved to the account and its QR code is a permanent /v/ link. */
export interface AccountMode {
  /** The saved counter's permanent address; absent until the first save. */
  slug?: string;
  initial?: SharedCounter;
  /** True until the counter has been saved for the first time. */
  isNew: boolean;
  /** Saves the counter; a new counter is created at `slug`. */
  onSave: (counter: SharedCounter, slug: string) => Promise<void>;
  onBack: () => void;
}

export function DashboardPage({ account }: { account?: AccountMode } = {}) {
  const initial = account?.initial;
  const [name, setName] = useState(initial?.n ?? '');
  const [area, setArea] = useState(initial?.a ?? '');
  const [category, setCategory] = useState<BusinessCategory>(initial?.c ?? 'health');
  const [tiles, setTiles] = useState<string[]>(initial?.t ?? categoryTiles.health);
  const [enabled, setEnabled] = useState<string[]>(initial?.p ?? phrases.map((p) => p.id));
  const [savedJson, setSavedJson] = useState<string | null>(account && !account.isNew && initial ? JSON.stringify(initial) : null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  const [suffix] = useState(randomSuffix);
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<SharedCounter[]>(getMyCounters);
  const nameRef = useRef<HTMLInputElement>(null);

  const counter: SharedCounter = useMemo(
    () => ({
      v: 1,
      n: name.trim() || 'Your business name',
      a: area.trim(),
      c: category,
      t: tiles.map((t) => t.trim()).filter(Boolean).slice(0, 8),
      p: phrases.map((p) => p.id).filter((id) => enabled.includes(id)),
    }),
    [name, area, category, tiles, enabled]
  );
  const ready = name.trim().length > 0 && enabled.length > 0;
  // A new account counter's address comes from its name; once saved it never changes.
  const slug = account ? account.slug ?? makeSlug(name.trim() || 'counter', suffix) : '';
  const url = account ? liveCounterUrl(slug) : counterUrl(counter);
  const dirty = account ? savedJson !== JSON.stringify(counter) : false;
  const qrUrl = useDebounced(url, 250);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(qrUrl, { width: 720, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0F2238', light: '#FFFFFF' } })
      .then((d) => !cancelled && setQr(d))
      .catch(() => !cancelled && setQr(null));
    return () => {
      cancelled = true;
    };
  }, [qrUrl]);

  const changeCategory = (c: BusinessCategory) => {
    setCategory(c);
    setTiles(categoryTiles[c]);
  };

  const togglePhrase = (id: string) =>
    setEnabled((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));

  const requireName = (): boolean => {
    if (ready) return true;
    nameRef.current?.focus();
    return false;
  };

  /** In account mode, the QR link only works once the counter is saved. */
  const ensureSaved = async (): Promise<boolean> => {
    if (!account || !dirty) return true;
    setSaving(true);
    setSaveError(null);
    try {
      await account.onSave(counter, slug);
      setSavedJson(JSON.stringify(counter));
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2500);
      return true;
    } catch (error) {
      setSaveError(friendlyError(error));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const save = async () => {
    if (!requireName()) return;
    await ensureSaved();
  };

  const remember = () => {
    if (account) return;
    saveMyCounter(counter);
    setMine(getMyCounters());
  };

  const downloadPng = async () => {
    if (!requireName() || !qr || !(await ensureSaved())) return;
    setBusy(true);
    try {
      const png = await renderStandeePng(counter, qr);
      const a = document.createElement('a');
      a.href = png;
      a.download = `deaf-verified-standee-${fileSlug(counter.n)}.png`;
      a.click();
      remember();
    } finally {
      setBusy(false);
    }
  };

  const print = async () => {
    if (!requireName() || !(await ensureSaved())) return;
    remember();
    window.print();
  };

  const copy = async () => {
    if (!requireName() || !(await ensureSaved())) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link', url);
    }
    remember();
  };

  const pilotMail = `mailto:${PILOT_EMAIL}?subject=${encodeURIComponent(`Join the Nairobi pilot: ${counter.n}`)}&body=${encodeURIComponent(
    `Business: ${counter.n}\nArea: ${counter.a}\nType: ${CATEGORIES.find((c) => c.id === category)?.label}\nCounter link: ${url}\n\nContact person and phone:\n`
  )}`;

  return (
    <AppShell title="Create a counter | Deaf-Verified">
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {account ? (
          <button type="button" onClick={account.onBack} className="no-print btn btn-ghost -ml-3 text-navy-soft">
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
            My counters
          </button>
        ) : (
          <p className="inline-flex rounded-full bg-amber-tint px-3 py-1 text-sm font-semibold text-amber-ink">Free during the Nairobi pilot</p>
        )}
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{account && !account.isNew ? 'Edit your counter' : 'Create your counter'}</h1>
        <p className="mt-3 max-w-2xl text-lg text-navy-soft">
          {account
            ? 'Changes are saved to your account. Your QR code stays the same, so a printed standee keeps working after you edit phrases.'
            : 'Set it up on the left and watch your A5 counter standee update on the right. Print it, stand it on the counter, and any customer can scan it with a phone camera. No app, no sign-in.'}
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          {/* Builder */}
          <div className="no-print space-y-6">
            <div className="card space-y-5 p-6">
              <h2 className="text-xl font-bold">Your business</h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="biz-name" className="block text-sm font-semibold">
                    Business name <span className="text-error">*</span>
                  </label>
                  <input
                    id="biz-name"
                    ref={nameRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={60}
                    placeholder="e.g. Mama Njeri Pharmacy"
                    aria-describedby={!name.trim() ? 'name-hint' : undefined}
                    className="field mt-2"
                  />
                  {!name.trim() && <p id="name-hint" className="mt-1.5 text-sm text-navy-soft">Needed before you print or share.</p>}
                </div>
                <div>
                  <label htmlFor="biz-area" className="block text-sm font-semibold">Neighbourhood</label>
                  <input
                    id="biz-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    maxLength={60}
                    placeholder="e.g. Westlands, Nairobi"
                    className="field mt-2"
                  />
                </div>
              </div>
              <fieldset>
                <legend className="text-sm font-semibold">Category</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={category === c.id}
                      onClick={() => changeCategory(c.id)}
                      className={`btn justify-start ${category === c.id ? 'bg-navy text-white' : 'btn-secondary'}`}
                    >
                      {category === c.id && <Check aria-hidden="true" className="h-4 w-4" />}
                      {c.label}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="card p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold">KSL phrase tiles</h2>
                <p className="text-sm font-semibold text-navy-soft">{enabled.length} of {phrases.length} on</p>
              </div>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {phrases.map((p) => {
                  const on = enabled.includes(p.id);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        onClick={() => togglePhrase(p.id)}
                        className={`flex min-h-14 w-full items-center gap-3 rounded-xl border px-3 text-left transition-colors duration-150 ${
                          on ? 'border-teal bg-teal-tint' : 'border-line bg-white text-navy-soft'
                        }`}
                      >
                        <span aria-hidden="true" className={`[&>svg]:h-5 [&>svg]:w-5 ${on ? 'text-teal-dark' : ''}`}>{pictogramFor(p.id)}</span>
                        <span className="flex-1">
                          <span className="block font-semibold text-navy">{p.english}</span>
                          <span className="block text-xs">{p.kiswahili}</span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full px-0.5 ${on ? 'bg-teal' : 'bg-navy/20'}`}
                        >
                          <span className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${on ? 'translate-x-4' : ''}`}></span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-bold">Service tiles</h2>
              <p className="mt-1 text-sm text-navy-soft">Pre-filled for your category. Customers tap one to show it to staff full screen.</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {tiles.map((tile, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <label htmlFor={`tile-${index}`} className="sr-only">Service tile {index + 1}</label>
                    <input
                      id={`tile-${index}`}
                      value={tile}
                      maxLength={40}
                      onChange={(e) => setTiles((prev) => prev.map((t, i) => (i === index ? e.target.value : t)))}
                      className="field"
                    />
                    <button
                      type="button"
                      onClick={() => setTiles((prev) => prev.filter((_, i) => i !== index))}
                      aria-label={`Remove ${tile || `tile ${index + 1}`}`}
                      className="btn btn-secondary min-w-11 px-0"
                    >
                      <Trash2 aria-hidden="true" className="h-5 w-5" />
                    </button>
                  </li>
                ))}
              </ul>
              {tiles.length < 8 && (
                <button type="button" onClick={() => setTiles((prev) => [...prev, ''])} className="btn btn-secondary mt-3">
                  <Plus aria-hidden="true" className="h-5 w-5" />
                  Add a tile
                </button>
              )}
            </div>
          </div>

          {/* Live A5 standee */}
          <div className="lg:sticky lg:top-24">
            <p className="no-print mb-3 text-sm font-semibold text-navy-soft">Live A5 standee preview</p>
            <div
              id="print-counter-card"
              className="standee mx-auto flex aspect-[148/210] w-full max-w-[420px] flex-col items-center overflow-hidden rounded-2xl border border-line bg-white text-center shadow-sm"
            >
              <div className="flex w-full flex-1 flex-col items-center px-[8%] pt-[7%]">
                <img src="/deaf-verified-logo.svg" alt="Deaf-Verified" className="w-[58%]" />
                <p className="mt-[7%] line-clamp-2 font-display text-[clamp(1.2rem,3.2vw,1.65rem)] font-extrabold leading-tight tracking-[-0.02em]">
                  {counter.n}
                </p>
                {counter.a && <p className="mt-1 text-sm text-navy-soft">{counter.a}</p>}
                <div className="mt-[6%] w-[56%] rounded-lg border border-line p-1.5">
                  {qr ? (
                    <img src={qr} alt={`QR code that opens the ${counter.n} phrase board`} className="w-full" />
                  ) : (
                    <div className="aspect-square w-full animate-pulse bg-canvas" />
                  )}
                </div>
                <p className="mt-[5%] font-display text-[clamp(0.95rem,2.4vw,1.15rem)] font-extrabold">{SCAN_EN}</p>
                <p className="mt-1 font-display text-sm font-bold text-amber-ink">{SCAN_SW}</p>
              </div>
              <p className="w-full bg-navy py-[3.5%] text-sm font-semibold text-white">{SITE}</p>
            </div>

            {account && (
              <div className="no-print mx-auto mt-4 max-w-[420px]">
                <button type="button" onClick={save} disabled={saving || !dirty} className="btn btn-lg btn-primary w-full disabled:opacity-60">
                  {justSaved && !dirty ? <Check aria-hidden="true" className="h-5 w-5" /> : <Save aria-hidden="true" className="h-5 w-5" />}
                  {saving ? 'Saving…' : !dirty && savedJson !== null ? 'Saved' : 'Save counter'}
                </button>
                <p role="status" className="mt-2 text-center text-sm font-semibold">
                  {saveError ? <span className="text-error">{saveError}</span> : dirty && savedJson !== null ? <span className="text-navy-soft">Unsaved changes</span> : null}
                </p>
              </div>
            )}

            <div className="no-print mx-auto mt-4 grid max-w-[420px] gap-2 sm:grid-cols-2">
              <button type="button" onClick={print} className="btn btn-navy">
                <Printer aria-hidden="true" className="h-5 w-5" />
                Print / Save PDF
              </button>
              <button type="button" onClick={downloadPng} disabled={busy || !qr} className="btn btn-primary disabled:opacity-50">
                <Download aria-hidden="true" className="h-5 w-5" />
                {busy ? 'Preparing…' : 'Download PNG'}
              </button>
              <button type="button" onClick={copy} className="btn btn-secondary">
                {copied ? <Check aria-hidden="true" className="h-5 w-5" /> : <Copy aria-hidden="true" className="h-5 w-5" />}
                {copied ? 'Link copied' : 'Copy counter link'}
              </button>
              <a
                href={ready ? url : undefined}
                onClick={(e) => {
                  if (!requireName()) {
                    e.preventDefault();
                    return;
                  }
                  if (account && dirty) {
                    e.preventDefault();
                    void ensureSaved().then((ok) => ok && window.location.assign(url));
                    return;
                  }
                  remember();
                }}
                className="btn btn-secondary"
              >
                <ExternalLink aria-hidden="true" className="h-5 w-5" />
                Open my counter
              </a>
              <span role="status" className="sr-only">{copied ? 'Link copied' : ''}</span>
            </div>
            <a href={pilotMail} className="no-print mx-auto mt-3 flex max-w-[420px] items-center justify-center gap-2 text-sm font-semibold text-teal-dark underline underline-offset-4">
              <Mail aria-hidden="true" className="h-4 w-4" />
              Request a Deaf-led pilot visit
            </a>
          </div>
        </div>

        {/* Insights: example data until business accounts exist */}
        {!account && (
        <section aria-labelledby="insights-heading" className="no-print mt-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="insights-heading" className="text-2xl font-bold">Counter insights</h2>
            <p className="rounded-full bg-amber-tint px-3 py-1 text-sm font-semibold text-amber-ink">
              Example data — live scan counts come with business accounts
            </p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3" aria-describedby="insights-note">
            <div className="card p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy-soft"><ScanLine aria-hidden="true" className="h-4 w-4" />Counter scans this month</p>
              <p className="mt-2 font-display text-4xl font-extrabold">128</p>
            </div>
            <div className="card p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy-soft"><BarChart3 aria-hidden="true" className="h-4 w-4" />Top requested phrases</p>
              <ol className="mt-2 space-y-1 font-semibold">
                <li>1. Pay by M-Pesa</li>
                <li>2. How much?</li>
                <li>3. I need help</li>
              </ol>
            </div>
            <div className="card p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-navy-soft"><Users aria-hidden="true" className="h-4 w-4" />Staff readiness</p>
              <p className="mt-2 font-semibold">3 of 4 staff completed the KSL greeting walkthrough</p>
            </div>
          </div>
          <p id="insights-note" className="mt-2 text-sm text-navy-soft">These numbers are illustrations of what the dashboard will show, not real data.</p>
        </section>
        )}

        {!account && mine.length > 0 && (
          <section aria-labelledby="mine-heading" className="no-print mt-14">
            <h2 id="mine-heading" className="text-2xl font-bold">Counters made on this device</h2>
            <ul className="mt-4 space-y-3">
              {mine.map((c) => (
                <li key={`${c.n}-${c.a}`} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold">{c.n}</p>
                    <p className="text-sm text-navy-soft">{[CATEGORIES.find((x) => x.id === c.c)?.label, c.a].filter(Boolean).join(', ')}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setName(c.n);
                        setArea(c.a);
                        setCategory(c.c);
                        setTiles(c.t);
                        setEnabled(c.p);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="btn btn-secondary"
                    >
                      Edit
                    </button>
                    <a href={counterUrl(c)} className="btn btn-primary">Open counter</a>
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
