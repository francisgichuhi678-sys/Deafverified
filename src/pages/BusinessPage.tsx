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
import { clipSrc } from '@/lib/clips';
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


function PhraseVideo({ phrase }: PhraseVideoProps) {
  const videoSrc = clipSrc(phrase.id);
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
    const src = clipSrc(phraseId);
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
          <div className="rounded-2xl border-[1.5px] border-navy/15 bg-white p-8">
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
      <section aria-labelledby="business-heading" className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-amber-tint px-3 py-1 text-xs font-bold text-navy">
              {shared ? 'Not yet audited by Deaf reviewers' : 'Example business'}
            </p>
            <h1 id="business-heading" className="mt-3 text-3xl font-bold tracking-[-0.01em] sm:text-4xl">
              {business.name}
            </h1>
            {business.area && <p className="mt-1 text-navy-soft">{business.area}</p>}
          </div>
          <div role="group" aria-label="Display" className="flex flex-wrap gap-2">
            <Toggle
              id="lite-mode-toggle"
              label="Video"
              checked={!prefs.liteMode}
              onChange={(value) => setDisplayPrefs({ liteMode: !value })}
            />
            <Toggle
              id="counter-mode-toggle"
              label="Counter mode"
              checked={prefs.counterMode}
              onChange={(value) => setDisplayPrefs({ counterMode: value })}
            />
          </div>
        </div>
        {autoLite && (
          <p className="mt-3 text-sm font-bold text-teal">Video is off to save data. Switch it on above.</p>
        )}

        <section aria-labelledby="phrases-heading" className="mt-10">
          <h2 id="phrases-heading" className="text-xl font-bold">
            Tap a phrase to show staff
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {boardPhrases.map((phrase) => (
              <li key={phrase.id}>
                <button
                  type="button"
                  onClick={() => setOpenPhrase(phrase)}
                  onPointerEnter={() => prefetchClip(phrase.id)}
                  onPointerDown={() => prefetchClip(phrase.id)}
                  onFocus={() => prefetchClip(phrase.id)}
                  className="flex h-full min-h-[8.5rem] w-full flex-col items-start justify-between gap-4 rounded-[20px] bg-white p-4 text-left ring-[1.5px] ring-navy/15 transition duration-150 hover:ring-teal active:scale-[0.98]"
                >
                  <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-tint text-teal [&>svg]:h-6 [&>svg]:w-6">
                    {pictogramFor(phrase.id)}
                  </span>
                  <span>
                    <span className="block text-lg font-bold leading-tight">{phrase.english}</span>
                    <span className="mt-1 block text-sm text-navy-soft">{phrase.kiswahili}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {boardPhrases.length === 0 && (
            <p className="mt-4 rounded-2xl bg-white p-6 font-bold ring-1 ring-navy/10">
              No phrases are switched on for this counter yet. Use the written conversation below.
            </p>
          )}
          {boardPhrases.length > 0 && (
            <p className="mt-3 text-sm text-navy-soft">
              {prefs.liteMode
                ? 'Each phrase opens in big text. Video is off.'
                : 'Each phrase opens in big text with a Kenyan Sign Language clip.'}
            </p>
          )}
        </section>

        <section aria-labelledby="tiles-heading" className="mt-12">
          <h2 id="tiles-heading" className="text-xl font-bold">
            What do you need here?
          </h2>
          {tiles.length > 0 ? (
            <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {tiles.map((tile) => {
                const Icon = iconsByName[iconForService(tile)];
                return (
                  <li key={tile}>
                    <button
                      type="button"
                      onClick={() => setConversationPrefill({ text: tile, seq: Date.now() })}
                      className="flex h-full min-h-[5.5rem] w-full items-center gap-3 rounded-[20px] bg-navy px-4 py-3 text-left font-bold text-white transition duration-150 hover:bg-navy-soft active:scale-[0.98]"
                    >
                      {Icon && <Icon aria-hidden="true" className="h-6 w-6 shrink-0 text-amber" />}
                      {tile}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-2xl bg-white p-6 font-bold ring-1 ring-navy/10">
              This counter has no service tiles yet. Write your request below.
            </p>
          )}
          {tiles.length > 0 && (
            <p className="mt-3 text-sm text-navy-soft">Tap one to show it to staff in large text.</p>
          )}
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
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`inline-flex min-h-11 items-center gap-2.5 rounded-full py-1 pl-1.5 pr-4 text-sm font-bold transition-colors duration-150 ${
        checked ? 'bg-navy text-white' : 'bg-white text-navy ring-[1.5px] ring-navy/15'
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-7 w-12 items-center rounded-full px-0.5 transition-colors duration-150 ${
          checked ? 'bg-teal' : 'bg-navy/25'
        }`}
      >
        <span className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-150 ${checked ? 'translate-x-5' : ''}`}></span>
      </span>
      {label}
    </button>
  );
}
