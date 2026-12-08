import { useState, type FormEvent } from 'react';
import { Maximize2, X } from 'lucide-react';

interface QuickTypeBarProps {
  onShow: (text: string) => void;
}

/** Bottom bar: type a note and project it full screen for staff. */
export function QuickTypeBar({ onShow }: QuickTypeBarProps) {
  const [text, setText] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    onShow(text.trim());
  };

  return (
    <form
      onSubmit={submit}
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur"
    >
      <div className="mx-auto flex max-w-5xl items-center gap-2">
        <label htmlFor="quick-type" className="sr-only">
          Write to staff
        </label>
        <div className="relative flex-1">
          <input
            id="quick-type"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write to staff..."
            autoComplete="off"
            enterKeyHint="send"
            className="field min-h-12 pr-12 text-base"
          />
          {text && (
            <button
              type="button"
              onClick={() => setText('')}
              aria-label="Clear message"
              className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-navy-soft hover:bg-navy/5 hover:text-navy"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          )}
        </div>
        <button type="submit" disabled={!text.trim()} className="btn btn-navy min-h-12 disabled:opacity-40">
          <Maximize2 aria-hidden="true" className="h-5 w-5" />
          <span className="hidden sm:inline">Show to staff</span>
          <span className="sm:hidden">Show</span>
        </button>
      </div>
    </form>
  );
}
