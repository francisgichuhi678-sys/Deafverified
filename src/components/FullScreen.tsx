import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface FullScreenProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
}

export function FullScreen({ label, onClose, children }: FullScreenProps) {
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

    return () => {
      document.removeEventListener('keydown', onKey);
      restoreRef.current?.focus();
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-50 flex flex-col bg-white"
    >
      <div className="flex items-center justify-between border-b-2 border-navy/10 px-4 py-3">
        <p className="font-bold text-navy-soft">{label}</p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-xl bg-navy px-4 font-bold text-white transition-colors duration-150 hover:bg-navy-soft"
        >
          <X aria-hidden="true" className="h-6 w-6" />
          Close
        </button>
      </div>
      <div
        onClick={onClose}
        className="flex flex-1 cursor-default flex-col items-center justify-center overflow-auto px-4 py-4 text-center sm:py-6"
      >
        {children}
      </div>
    </div>
  );
}
