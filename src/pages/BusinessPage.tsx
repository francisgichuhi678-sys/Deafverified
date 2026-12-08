import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { Link, usePath } from '@/router';
import { AppShell } from '@/components/AppShell';
import { FullScreen } from '@/components/FullScreen';
import { getBusinessBySlug, getCounterConfig } from '@/lib/storage';
import { getDisplayPrefs, setDisplayPrefs, useDisplayPrefs } from '@/lib/displayPrefs';
import { CounterConversation } from '@/components/CounterConversation';
import type { ConversationPrefill } from '@/components/CounterConversation';
import { pictogramFor } from '@/lib/pictograms';
import { iconsByName } from '@/lib/icons';
import {
  categoryTiles,
  iconForService,
  phrases,
  type Phrase,
} from '@/data';
import { decodeCounter, sharedToBusiness } from '@/lib/share';
import { AlertCircle, MonitorPlay } from 'lucide-react';


const REPORT_EMAIL = 'deafverified0@gmail.com';

function correctionHref(phraseName: string): string {
  return `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(
    `KSL correction: ${phraseName}`
  )}`;
}

interface PhraseVideoProps {
  phrase: Phrase;
}

const clipFiles: Record<string, string> = {
  'i-need-help': 'help',
  'how-much': 'price',
  'pay-by-mpesa': 'mpesa',
  'please-write-it-down': 'write-it',
  'where-is-the-toilet': 'toilet',
  'i-am-waiting': 'waiting',
  'thank-you': 'thanks',
};

function PhraseVideo({ phrase }: PhraseVideoProps) {
  const clip = clipFiles[phrase.id] ?? phrase.id;
  const videoSrc = `/signs/${clip}.mp4`;
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [ended, setEnded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const replay = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    void video.play();
    setEnded(false);
  };

  return (
    <figure className="mx-auto mt-4 w-full" style={{ maxWidth: '720px' }}>
      <div
        className="relative w-full overflow-hidden rounded-2xl border-2 border-navy bg-navy"
        style={{ aspectRatio: '16 / 9' }}
      >
        {failed ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-white/80">
            <MonitorPlay aria-hidden="true" className="h-10 w-10" />
            <span className="font-bold">Clip coming</span>
          </div>
        ) : (
          <>
            {!ready && (
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center"
              >
                <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white"></span>
              </div>
            )}
            <video
              ref={videoRef}
              src={videoSrc}
              playsInline
              controls
              muted
              autoPlay
              preload="auto"
              onCanPlay={() => setReady(true)}
              onPlaying={() => setReady(true)}
              onError={() => setFailed(true)}
              onEnded={() => setEnded(true)}
              onClick={(event) => event.stopPropagation()}
              className={ready ? 'h-full w-full' : 'h-full w-full opacity-0'}
              style={{ objectFit: 'contain' }}
            >
              <track kind="captions" />
            </video>
          </>
        )}
      </div>
      {ended && !failed && (
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={replay}
            className="inline-flex min-h-12 items-center rounded-full bg-navy px-6 font-bold text-white transition-colors duration-150 hover:bg-navy-soft"
          >
            Replay
          </button>
        </div>
      )}
      <figcaption className="mt-2 text-center font-bold text-navy-soft">
        {phrase.english} — {phrase.kiswahili}
      </figcaption>
    </figure>
  );
}

export function BusinessPage() {
  const path = usePath();
  const slug = path.replace(/^\/b\//, '').replace(/\/card$/, '');
  const sharedCounter =
    path.split('#')[0] === '/c' ? decodeCounter(window.location.search) : null;
  const shared = sharedCounter ? sharedToBusiness(sharedCounter) : null;
  const business = shared ? shared.business : getBusinessBySlug(slug);
  const [prefs] = useDisplayPrefs();

  const [openPhrase, setOpenPhrase] = useState<Phrase | null>(null);
  const [conversationPrefill, setConversationPrefill] =
    useState<ConversationPrefill | null>(null);
  const [autoLite, setAutoLite] = useState(false);
  const prefetchedRef = useRef(new Set<string>());

  useEffect(() => {
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const slow =
      connection?.effectiveType === '2g' ||
      connection?.effectiveType === 'slow-2g';
    if ((connection?.saveData || slow) && !getDisplayPrefs().liteMode) {
      setDisplayPrefs({ liteMode: true });
      setAutoLite(true);
    }
  }, []);

  const prefetchClip = (phraseId: string) => {
    if (prefs.liteMode) return;
    const clip = clipFiles[phraseId] ?? phraseId;
    const src = `/signs/${clip}.mp4`;
    if (prefetchedRef.current.has(src)) return;
    prefetchedRef.current.add(src);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.src = src;
    video.load();
  };

  useEffect(() => {
    return () => {
      if (getDisplayPrefs().counterMode) {
        setDisplayPrefs({ counterMode: false });
      }
    };
  }, []);

  if (!business) {
    return (
      <AppShell title="Business not found">
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border-2 border-navy bg-white p-8">
            <p className="flex items-start gap-3 text-error">
              <AlertCircle aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" />
              <span className="font-bold">
                We could not find a business at this link. Please ask the counter
                staff to scan the correct Deaf-Verified code.
              </span>
            </p>
            <Link
              to="/directory"
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-teal px-6 font-bold text-white transition-colors duration-150 hover:bg-teal-dark"
            >
              Browse the directory
            </Link>
          </div>
        </section>
      </AppShell>
    );
  }

  if (prefs.counterMode) {
    return (
      <CounterConversation
        variant="counter"
        businessName={business.name}
        onExitCounter={() => setDisplayPrefs({ counterMode: false })}
      />
    );
  }

  const config = shared
    ? shared.config
    : getCounterConfig(business.slug, categoryTiles[business.category]);
  const tiles = config.tiles.length > 0 ? config.tiles : categoryTiles[business.category];
  const boardPhrases = phrases.filter((phrase) =>
    config.enabledPhrases.includes(phrase.id)
  );

  return (
    <AppShell title={`${business.name} - KSL phrase board | Deaf-Verified`}>
      <section
        aria-labelledby="business-heading"
        className="mx-auto max-w-4xl px-4 py-8 sm:px-6"
      >
        <fieldset className="rounded-2xl border-2 border-navy bg-white p-4">
          <legend className="px-2 font-bold">Display</legend>
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-8">
            <Toggle
              id="lite-mode-toggle"
              label="Lite mode (no video)"
              checked={prefs.liteMode}
              onChange={(value) => setDisplayPrefs({ liteMode: value })}
            />
            <Toggle
              id="counter-mode-toggle"
              label="Counter mode"
              checked={prefs.counterMode}
              onChange={(value) => setDisplayPrefs({ counterMode: value })}
            />
          </div>
          {autoLite && (
            <p className="mt-3 text-sm font-bold text-teal">
              Lite mode on to save data.
            </p>
          )}
        </fieldset>

        <div className="mt-6 rounded-2xl border-2 border-navy bg-white p-6 sm:p-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-amber-tint px-3 py-1 text-xs font-bold text-navy">
            {shared
              ? 'Counter made with Deaf-Verified · not yet audited by Deaf reviewers'
              : 'Sample business — pilot preview'}
          </p>
          <h1 id="business-heading" className="mt-3 text-3xl font-bold">
            {business.name}
          </h1>
          <p className="mt-1 text-navy-soft">{business.area}</p>
        </div>

        <section aria-labelledby="tiles-heading" className="mt-10">
          <h2 id="tiles-heading" className="text-2xl font-bold">
            Tap what you need
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-4">
            {tiles.map((tile) => {
              const Icon = iconsByName[iconForService(tile)];
              return (
                <li key={tile}>
                  <button
                    type="button"
                    onClick={() =>
                      setConversationPrefill({ text: tile, seq: Date.now() })
                    }
                    aria-label={tile}
                    className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-navy bg-white p-4 font-bold transition-colors duration-150 hover:bg-teal-tint"
                  >
                    {Icon && (
                      <Icon aria-hidden="true" className="h-8 w-8 text-teal" />
                    )}
                    {tile}
                  </button>
                </li>
              );
            })}
          </ul>
          {tiles.length === 0 && (
            <p className="mt-4 rounded-2xl border-2 border-navy bg-white p-6 font-bold">
              This counter has no service tiles yet. Staff can add tiles in the
              business dashboard, or use the phrase board and write a message
              below.
            </p>
          )}
          {tiles.length > 0 && (
            <p className="mt-3 text-sm text-navy-soft">
              Tap a tile to show the request to staff in large text.
            </p>
          )}
        </section>

        <section aria-labelledby="phrases-heading" className="mt-10">
          <h2 id="phrases-heading" className="text-2xl font-bold">
            Phrase board
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-4">
            {boardPhrases.map((phrase) => (
              <li key={phrase.id}>
                <button
                  type="button"
                  onClick={() => setOpenPhrase(phrase)}
                  onPointerEnter={() => prefetchClip(phrase.id)}
                  onPointerDown={() => prefetchClip(phrase.id)}
                  onFocus={() => prefetchClip(phrase.id)}
                  className="flex min-h-20 w-full items-center gap-3 rounded-2xl border-2 border-navy bg-white p-4 text-left font-bold transition-colors duration-150 hover:bg-teal-tint"
                >
                  <span aria-hidden="true" className="text-navy">
                    {pictogramFor(phrase.id)}
                  </span>
                  <span>{phrase.english}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-navy-soft">
            {boardPhrases.length === 0
              ? 'No phrases are switched on for this counter yet. Staff can switch phrases on in the business dashboard.'
              : prefs.liteMode
                ? 'Tap a phrase to see it in large text with its pictogram. Video is off in Lite mode.'
                : 'Tap a phrase to open it in large text with a Kenyan Sign Language clip.'}
          </p>
        </section>

        <CounterConversation
          variant="page"
          prefill={conversationPrefill}
          onPrefillConsumed={() => setConversationPrefill(null)}
        />
      </section>

      {openPhrase && (
        <FullScreen
          label="Phrase card"
          onClose={() => setOpenPhrase(null)}
        >
          <span aria-hidden="true" className="text-navy [&>svg]:h-12 [&>svg]:w-12">
            {pictogramFor(openPhrase.id)}
          </span>
          <p
            className="font-bold"
            style={{ fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', lineHeight: 1.15 }}
          >
            {openPhrase.english}
          </p>
          <p className="mt-2 text-2xl text-navy-soft">
            {openPhrase.kiswahili}
          </p>
          {!prefs.liteMode && <PhraseVideo phrase={openPhrase} />}
          <p className="mt-3 text-sm text-navy-soft">Tap anywhere to close.</p>
          <a
            href={correctionHref(openPhrase.english)}
            onClick={(event) => event.stopPropagation()}
            className="mt-2 text-sm font-bold text-teal underline hover:text-teal-dark"
          >
            Report a correction
          </a>
        </FullScreen>
      )}
    </AppShell>
  );
}

interface ToggleProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function Toggle({ id, label, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        id={id}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-12 w-24 shrink-0 items-center rounded-full border-2 border-navy px-1 transition-colors duration-150 ${
          checked ? 'bg-teal' : 'bg-cream'
        }`}
      >
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-white transition-transform duration-150 ${
            checked ? 'translate-x-10' : 'translate-x-0'
          }`}
        ></span>
      </button>
      <label htmlFor={id} className="cursor-pointer font-bold">
        {label}
      </label>
    </div>
  );
}
