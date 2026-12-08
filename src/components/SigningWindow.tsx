import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { phrases } from '@/data';
import { clipSrc } from '@/lib/clips';
import { pictogramFor } from '@/lib/pictograms';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The homepage demo: real Kenyan Sign Language clips from the phrase board.
 * Plays through the phrases on its own; tapping a phrase jumps to it.
 */
export function SigningWindow() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const videoRef = useRef<HTMLVideoElement>(null);
  const phrase = phrases[index];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    if (playing) void video.play().catch(() => setPlaying(false));
    else video.pause();
  }, [index, playing]);

  const choose = (i: number) => {
    setIndex(i);
    setPlaying(true);
  };

  return (
    <figure className="relative mx-auto w-full max-w-[560px]">
      <div className="overflow-hidden rounded-[28px] bg-navy p-2.5 shadow-[0_30px_60px_-30px_rgba(11,37,69,0.55)]">
        <div className="relative aspect-video overflow-hidden rounded-[20px] bg-navy-soft">
          <video
            ref={videoRef}
            key={phrase.id}
            src={clipSrc(phrase.id)}
            muted
            playsInline
            preload="auto"
            onEnded={() => playing && setIndex((i) => (i + 1) % phrases.length)}
            className="h-full w-full object-cover"
            aria-label={`Kenyan Sign Language clip: ${phrase.english}`}
          />
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause the sign clips' : 'Play the sign clips'}
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-navy/70 text-white backdrop-blur transition-colors duration-150 hover:bg-navy"
          >
            {playing ? <Pause aria-hidden="true" className="h-5 w-5" /> : <Play aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>
        <figcaption className="flex items-end justify-between gap-4 px-3 pb-2 pt-4 text-white" aria-live="polite">
          <span>
            <span className="block text-3xl font-bold leading-tight sm:text-4xl">{phrase.english}</span>
            <span className="mt-1 block text-lg text-white/70">{phrase.kiswahili}</span>
          </span>
          <span className="shrink-0 pb-1 text-sm font-bold text-amber">KSL</span>
        </figcaption>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Choose a phrase to see it signed">
        {phrases.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => choose(i)}
              aria-pressed={i === index}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors duration-150 [&_svg]:h-5 [&_svg]:w-5 ${
                i === index
                  ? 'bg-navy text-white'
                  : 'bg-white text-navy ring-1 ring-navy/15 hover:ring-navy/40'
              }`}
            >
              <span aria-hidden="true">{pictogramFor(p.id)}</span>
              {p.english}
            </button>
          </li>
        ))}
      </ul>
    </figure>
  );
}
