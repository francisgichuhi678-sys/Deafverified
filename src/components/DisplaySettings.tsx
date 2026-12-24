import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useDisplayPrefs, type TextSize } from '@/lib/displayPrefs';

const SIZES: { value: TextSize; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'large', label: 'Large' },
  { value: 'xlarge', label: 'Extra large' },
];

/** "Display" button in the header: text size and high contrast, remembered on this phone. */
export function DisplaySettings() {
  const [prefs, setPrefs] = useDisplayPrefs();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('input:checked, input')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <div>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-line px-2.5 text-sm sm:px-3 font-semibold text-navy transition-colors duration-150 hover:bg-navy/5"
      >
        <span aria-hidden="true" className="font-display text-lg font-extrabold leading-none tracking-tight">
          Aa
        </span>
        <span className="sr-only sm:not-sr-only">Display</span>
      </button>
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="group"
          aria-label="Display settings"
          className="absolute right-4 top-full z-50 mt-1 w-[min(18rem,calc(100vw-2rem))] sm:right-6 rounded-2xl border border-line bg-white p-4 text-navy shadow-xl"
        >
          <div className="flex items-center justify-between">
            <p className="font-display text-lg font-bold">Display</p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label="Close display settings"
              className="btn btn-ghost min-w-11 px-0"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <fieldset className="mt-2">
            <legend className="text-sm font-semibold">Text size</legend>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-line p-1">
              {SIZES.map((s) => (
                <label
                  key={s.value}
                  className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-1 text-center text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-teal ${
                    prefs.textSize === s.value ? 'bg-navy text-white' : 'hover:bg-navy/5'
                  }`}
                >
                  <input
                    type="radio"
                    name={`${panelId}-text`}
                    value={s.value}
                    checked={prefs.textSize === s.value}
                    onChange={() => setPrefs({ textSize: s.value })}
                    className="sr-only"
                  />
                  {s.label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="mt-4 flex min-h-11 cursor-pointer items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-semibold">High contrast</span>
              <span className="block text-xs text-navy-soft">Black text, strong borders</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={prefs.highContrast}
              onChange={(e) => setPrefs({ highContrast: e.target.checked })}
              className="h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-navy/25 transition-colors before:block before:h-5 before:w-5 before:translate-x-0.5 before:translate-y-0.5 before:rounded-full before:bg-white before:transition-transform checked:bg-teal checked:before:translate-x-[1.375rem] motion-reduce:transition-none motion-reduce:before:transition-none"
            />
          </label>

          <p className="mt-3 text-xs text-navy-soft">Saved on this phone only.</p>
        </div>
      )}
    </div>
  );
}
