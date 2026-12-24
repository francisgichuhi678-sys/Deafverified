import { useEffect, useRef, useState } from 'react';
import { SayItOutLoud } from '@/components/SayItOutLoud';
import { Link, usePath } from '@/router';
import { AppShell } from '@/components/AppShell';
import { ShowToStaff, type StaffCard } from '@/components/FullScreen';
import { QuickTypeBar } from '@/components/CounterConversation';
import { getBusinessBySlug, getCounterConfig, type CounterConfig } from '@/lib/storage';
import { setDisplayPrefs, getDisplayPrefs, useDisplayPrefs } from '@/lib/displayPrefs';
import { pictogramFor } from '@/lib/pictograms';
import { clipSrc } from '@/lib/clips';
import { noBreakHyphen } from '@/lib/noBreak';
import { iconsByName } from '@/lib/icons';
import { decodeCounter, sharedToBusiness } from '@/lib/share';
import { categoryTiles, iconForService, phrases, type Business, type Phrase } from '@/data';
import { AlertCircle, Gauge, Maximize2, MonitorPlay, RotateCcw, Video, X } from 'lucide-react';

const REPORT_EMAIL = 'deafverified0@gmail.com';

function correctionHref(phraseName: string): string {
  return `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(`KSL correction: ${phraseName}`)}`;
}

interface PhraseSheetProps {
  phrase: Phrase;
  liteMode: boolean;
  onShow: () => void;
  onClose: () => void;
}

/** Split card: looping KSL clip with slow-mo and replay, plus the phrase in large type. */
function PhraseSheet({ phrase, liteMode, onShow, onClose }: PhraseSheetProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const restore = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      restore?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = slow ? 0.75 : 1;
  }, [slow, ready]);

  const replay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/50 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-3xl overflow-auto rounded-t-3xl bg-white shadow-xl sm:rounded-3xl"
      >
        <div className="grid sm:grid-cols-[1.25fr_1fr]">
          {!liteMode && (
            <div className="bg-navy p-3 sm:rounded-l-3xl">
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-navy">
                {failed ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-white/80">
                    <MonitorPlay aria-hidden="true" className="h-10 w-10" />
                    <span className="font-semibold">Clip coming soon</span>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    src={clipSrc(phrase.id)}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    onCanPlay={() => setReady(true)}
                    onError={() => setFailed(true)}
                    className="h-full w-full object-cover"
                    aria-label={`Kenyan Sign Language clip: ${phrase.english}`}
                  />
                )}
              </div>
              {!failed && (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSlow((s) => !s)}
                    aria-pressed={slow}
                    className={`btn flex-1 ${slow ? 'bg-amber text-navy' : 'bg-white/10 text-white hover:bg-white/20'}`}
                  >
                    <Gauge aria-hidden="true" className="h-5 w-5" />
                    {slow ? 'Slow-mo 0.75×' : 'Slow-mo'}
                  </button>
                  <button type="button" onClick={replay} className="btn flex-1 bg-white/10 text-white hover:bg-white/20">
                    <RotateCcw aria-hidden="true" className="h-5 w-5" />
                    Replay
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col p-6">
            <div className="flex items-start justify-between gap-3">
              <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-tint text-teal-dark [&>svg]:h-7 [&>svg]:w-7">
                {pictogramFor(phrase.id)}
              </span>
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="btn btn-ghost min-w-11 px-0">
                <X aria-hidden="true" className="h-6 w-6" />
              </button>
            </div>
            <h2 id="sheet-title" className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em]">
              {noBreakHyphen(phrase.english)}
            </h2>
            <p lang="sw" className="mt-2 text-2xl font-semibold text-navy-soft">{phrase.kiswahili}</p>
            <SayItOutLoud english={phrase.english} kiswahili={phrase.kiswahili} className="mt-4" />
            <button type="button" onClick={onShow} className="btn btn-lg btn-navy mt-6 w-full">
              <Maximize2 aria-hidden="true" className="h-5 w-5" />
              Show to staff
            </button>
            <a
              href={correctionHref(phrase.english)}
              className="mt-3 inline-flex min-h-11 items-center justify-center text-sm font-semibold text-teal-dark underline underline-offset-4"
            >
              Report a sign correction
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface BusinessPageProps {
  /** A counter already loaded elsewhere (a business account's /v/ link). */
  resolved?: { business: Business; config: CounterConfig };
  /** Label shown above the name for a resolved counter. */
  badge?: string;
  /** Called on each tap, for anonymous usage counts. Never receives typed text. */
  onEvent?: (kind: 'phrase' | 'tile' | 'typed', phraseId?: string) => void;
}

export function BusinessPage({ resolved, badge, onEvent }: BusinessPageProps = {}) {
  const path = usePath().split('#')[0];
  const slug = path.replace(/^\/b\//, '').replace(/\/card$/, '');
  const sharedCounter = !resolved && path === '/c' ? decodeCounter(window.location.search) : null;
  const shared = resolved ?? (sharedCounter ? sharedToBusiness(sharedCounter) : null);
  const business = shared ? shared.business : getBusinessBySlug(slug);
  const [prefs] = useDisplayPrefs();

  const [openPhrase, setOpenPhrase] = useState<Phrase | null>(null);
  const [staffCard, setStaffCard] = useState<StaffCard | null>(null);
  const [autoLite, setAutoLite] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slow = connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g';
    if ((connection?.saveData || slow) && !getDisplayPrefs().liteMode) {
      setDisplayPrefs({ liteMode: true });
      setAutoLite(true);
    }
  }, []);

  if (!business) {
    return (
      <AppShell title="Counter not found">
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="card p-8">
            <p className="flex items-start gap-3 text-error">
              <AlertCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span className="font-semibold">
                We could not find a counter at this link. Ask the counter staff to show you the Deaf-Verified QR code again.
              </span>
            </p>
            <Link to="/directory" className="btn btn-primary mt-6">
              Find a counter
            </Link>
          </div>
        </section>
      </AppShell>
    );
  }

  const config = shared ? shared.config : getCounterConfig(business.slug, categoryTiles[business.category]);
  const tiles = config.tiles.length > 0 ? config.tiles : categoryTiles[business.category] ?? [];
  const boardPhrases = phrases.filter((p) => config.enabledPhrases.includes(p.id));

  const showPhrase = (p: Phrase) => {
    setOpenPhrase(null);
    setStaffCard({ english: p.english, kiswahili: p.kiswahili });
  };

  return (
    <AppShell title={`${business.name} - KSL phrase board | Deaf-Verified`}>
      <section aria-labelledby="business-heading" className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex rounded-full bg-amber-tint px-3 py-1 text-xs font-semibold text-amber-ink">
              {badge ?? (shared ? 'Not yet audited by Deaf reviewers' : 'Example counter')}
            </p>
            <h1 id="business-heading" className="mt-3 text-3xl font-extrabold sm:text-4xl">
              {business.name}
            </h1>
            {business.area && <p className="mt-1 text-navy-soft">{business.area}</p>}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!prefs.liteMode}
            onClick={() => setDisplayPrefs({ liteMode: !prefs.liteMode })}
            className="btn btn-secondary self-start text-sm"
          >
            <Video aria-hidden="true" className="h-5 w-5" />
            {prefs.liteMode ? 'Video off (Lite mode)' : 'Video on'}
          </button>
        </div>
        {autoLite && <p className="mt-3 text-sm font-semibold text-teal-dark">Video is off to save data. Tap “Video off” to switch it on.</p>}

        <section aria-labelledby="phrases-heading" className="mt-8">
          <h2 id="phrases-heading" className="text-xl font-bold">Tap a phrase</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {boardPhrases.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpenPhrase(p);
                    onEvent?.('phrase', p.id);
                  }}
                  className="card flex h-full min-h-[9rem] w-full flex-col items-start justify-between gap-3 p-4 text-left transition duration-150 hover:border-teal active:scale-[0.98]"
                >
                  <span className="flex w-full items-start justify-between gap-2">
                    <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white [&>svg]:h-6 [&>svg]:w-6">
                      {pictogramFor(p.id)}
                    </span>
                    {!prefs.liteMode && <span className="pill-ksl">KSL video</span>}
                  </span>
                  <span>
                    <span className="block font-display text-lg font-bold leading-tight">{noBreakHyphen(p.english)}</span>
                    <span className="mt-0.5 block text-sm font-medium text-navy-soft">{p.kiswahili}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {boardPhrases.length === 0 && (
            <p className="card mt-4 p-6 font-semibold">No phrases are switched on for this counter yet. Use the message bar below.</p>
          )}
        </section>

        {tiles.length > 0 && (
          <section aria-labelledby="tiles-heading" className="mt-10">
            <h2 id="tiles-heading" className="text-xl font-bold">What do you need here?</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {tiles.map((tile) => {
                const Icon = iconsByName[iconForService(tile)];
                return (
                  <li key={tile}>
                    <button
                      type="button"
                      onClick={() => {
                        setStaffCard({ english: tile });
                        onEvent?.('tile');
                      }}
                      className="flex h-full min-h-[4.75rem] w-full items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-left font-semibold text-white transition duration-150 hover:bg-navy/90 active:scale-[0.98]"
                    >
                      {Icon && <Icon aria-hidden="true" className="h-6 w-6 shrink-0 text-amber" />}
                      {tile}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-sm text-navy-soft">Each one opens full screen for staff.</p>
          </section>
        )}
      </section>

      <QuickTypeBar
        onShow={(text) => {
          setStaffCard({ english: text });
          onEvent?.('typed');
        }}
      />

      {openPhrase && (
        <PhraseSheet
          phrase={openPhrase}
          liteMode={prefs.liteMode}
          onShow={() => showPhrase(openPhrase)}
          onClose={() => setOpenPhrase(null)}
        />
      )}
      {staffCard && <ShowToStaff card={staffCard} onClose={() => setStaffCard(null)} />}
    </AppShell>
  );
}
