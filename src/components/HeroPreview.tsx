import { useState } from 'react';
import { phrases, staffReplies } from '@/data';
import { clipSrc } from '@/lib/clips';
import { noBreakHyphen } from '@/lib/noBreak';
import { pictogramFor } from '@/lib/pictograms';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Two live phones: the customer's phrase board on the left, the full-screen
 * card staff see on the right. Tapping a phrase updates both; tapping a staff
 * reply sends it back to the customer's phone.
 */
export function HeroPreview() {
  const [selected, setSelected] = useState(phrases[3]); // Pay by M-Pesa
  const [reply, setReply] = useState<string | null>(null);
  const autoplay = !prefersReducedMotion();

  const choose = (i: number) => {
    setSelected(phrases[i]);
    setReply(null);
  };

  return (
    <div className="relative mx-auto flex w-full min-w-0 max-w-[600px] items-start justify-center gap-3 sm:gap-5">
      {/* Customer phone */}
      <figure className="w-[52%] max-w-[290px] rounded-[2.2rem] bg-navy p-2 shadow-[0_30px_60px_-30px_rgba(15,34,56,0.55)]">
        <div className="overflow-hidden rounded-[1.75rem] bg-canvas">
          <div className="flex items-center justify-between bg-white px-3.5 pb-2 pt-3">
            <span className="truncate font-display text-[0.8rem] font-bold">Afya Bora Clinic</span>
            <span className="pill-ksl">KSL</span>
          </div>
          <div className="relative mx-2.5 mt-2 aspect-video overflow-hidden rounded-xl bg-navy">
            <video
              key={selected.id}
              src={clipSrc(selected.id)}
              autoPlay={autoplay}
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
              aria-label={`Kenyan Sign Language clip: ${selected.english}`}
            />
          </div>
          {reply && (
            <p className="mx-2.5 mt-2 rounded-lg bg-navy px-2.5 py-1.5 text-[0.72rem] font-semibold text-white" aria-live="polite">
              Staff: <span className="text-amber">{reply}</span>
            </p>
          )}
          <ul className="grid grid-cols-2 gap-1.5 p-2.5" aria-label="Customer phrase board">
            {phrases.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => choose(i)}
                  aria-pressed={p.id === selected.id}
                  className={`flex min-h-11 w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-[0.72rem] font-semibold leading-tight transition-colors duration-150 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 ${
                    p.id === selected.id ? 'bg-teal text-white' : 'border border-line bg-white text-navy hover:border-teal'
                  }`}
                >
                  <span aria-hidden="true">{pictogramFor(p.id)}</span>
                  <span>{noBreakHyphen(p.short)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <figcaption className="sr-only">Customer phone: tap a phrase</figcaption>
      </figure>

      {/* Staff phone */}
      <figure className="mt-10 w-[45%] max-w-[250px] rounded-[2.2rem] bg-[#1c3350] p-2 shadow-[0_30px_60px_-30px_rgba(15,34,56,0.55)]">
        <div className="flex min-h-[300px] flex-col justify-between rounded-[1.75rem] bg-navy p-4 text-white sm:min-h-[380px]">
          <p className="text-[0.7rem] font-semibold text-white/60">Shown to staff</p>
          <div aria-live="polite">
            <p className="font-display font-extrabold leading-[1.02] tracking-[-0.03em] text-white" style={{ fontSize: 'clamp(1.5rem, 4.2vw, 2.4rem)' }}>
              {noBreakHyphen(selected.english)}
            </p>
            <p className="mt-2 font-display text-lg font-bold text-amber">{noBreakHyphen(selected.kiswahili)}</p>
          </div>
          <div>
            <p className="mb-1.5 text-[0.65rem] font-semibold text-white/60">Staff reply</p>
            <div className="flex flex-col gap-1.5">
              {staffReplies.map((r) => (
                <button
                  key={r.english}
                  type="button"
                  onClick={() => setReply(r.english)}
                  className="min-h-11 rounded-lg bg-white/10 px-2.5 py-1 text-left text-[0.72rem] leading-tight font-semibold text-white transition-colors duration-150 hover:bg-white/20"
                >
                  {r.english}
                </button>
              ))}
            </div>
          </div>
        </div>
        <figcaption className="sr-only">Staff phone: the phrase in full-screen type with quick replies</figcaption>
      </figure>
    </div>
  );
}
