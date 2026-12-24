import { useEffect, useRef, useState } from 'react';
import { RotateCw, X } from 'lucide-react';
import { staffReplies } from '@/data';
import { noBreakHyphen } from '@/lib/noBreak';
import { SayItOutLoud } from '@/components/SayItOutLoud';

export interface StaffCard {
  english: string;
  kiswahili?: string;
}

interface ShowToStaffProps {
  card: StaffCard;
  onClose: () => void;
}

/**
 * Full-screen card for staff: the phrase fills the screen in navy and amber.
 * Flip turns it 180° so a phone lying flat on the counter reads the right way
 * up for the cashier. Staff answer with one tap.
 */
export function ShowToStaff({ card, onClose }: ShowToStaffProps) {
  const [flipped, setFlipped] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      restoreRef.current?.focus();
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shown to staff"
      className="fixed inset-0 z-[60] flex flex-col bg-navy text-white"
    >
      <div className="flex items-center justify-between gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-pressed={flipped}
          className="btn bg-white/10 text-white hover:bg-white/20"
        >
          <RotateCw aria-hidden="true" className="h-5 w-5" />
          {flipped ? 'Flip back' : 'Flip for staff'}
        </button>
        <button ref={closeRef} type="button" onClick={onClose} className="btn bg-white text-navy hover:bg-white/90">
          <X aria-hidden="true" className="h-5 w-5" />
          Close
        </button>
      </div>

      <div
        className={`flex flex-1 flex-col justify-center px-6 py-8 transition-transform duration-300 motion-reduce:transition-none ${
          flipped ? 'rotate-180' : ''
        }`}
      >
        <p
          className="break-words font-display font-extrabold tracking-[-0.03em] text-white"
          style={{ fontSize: 'clamp(2.25rem, 6vw, 4.5rem)', lineHeight: 1.05 }}
        >
          {noBreakHyphen(card.english)}
        </p>
        {card.kiswahili && (
          <p
            lang="sw"
            className="mt-4 break-words font-display font-bold text-amber"
            style={{ fontSize: 'clamp(1.5rem, 3.6vw, 2.75rem)', lineHeight: 1.1 }}
          >
            {noBreakHyphen(card.kiswahili)}
          </p>
        )}
        <SayItOutLoud english={card.english} kiswahili={card.kiswahili} tone="dark" className="mt-6" />
        {reply && (
          <div className="mt-10 rounded-2xl bg-white px-5 py-4 text-navy">
            <p className="font-display text-2xl font-bold sm:text-3xl" aria-live="assertive">
              <span className="block text-sm font-semibold text-navy-soft">Staff reply</span>
              {reply}
            </p>
            <SayItOutLoud english={reply} className="mt-3" />
          </div>
        )}
      </div>

      <div className="border-t border-white/15 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <p className="text-sm font-semibold text-white/70">Staff: tap to reply</p>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {staffReplies.map((r) => (
            <button
              key={r.english}
              type="button"
              onClick={() => {
                setReply(r.english);
                setFlipped(false);
              }}
              aria-pressed={reply === r.english}
              className={`btn ${reply === r.english ? 'bg-amber text-navy' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              {r.english}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
