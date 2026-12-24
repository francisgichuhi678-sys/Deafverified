import { useEffect, useState } from 'react';

const LITE_KEY = 'deaf-verified:lite-mode';
const COUNTER_KEY = 'deaf-verified:counter-mode';
const TEXT_KEY = 'deaf-verified:text-size';
const CONTRAST_KEY = 'deaf-verified:high-contrast';
const listeners = new Set<() => void>();

export type TextSize = 'standard' | 'large' | 'xlarge';

export interface DisplayPrefs {
  liteMode: boolean;
  counterMode: boolean;
  /** Bigger text across the whole site. */
  textSize: TextSize;
  /** Black text, darker colours, strong borders and underlined links. */
  highContrast: boolean;
}

function readKey(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function read(): DisplayPrefs {
  const size = readKey(TEXT_KEY);
  return {
    liteMode: readKey(LITE_KEY) === '1',
    counterMode: readKey(COUNTER_KEY) === '1',
    textSize: size === 'large' || size === 'xlarge' ? size : 'standard',
    highContrast: readKey(CONTRAST_KEY) === '1',
  };
}

/** Puts text size and contrast on <html>, where the CSS reads them. */
export function applyDisplayPrefs(prefs: DisplayPrefs = read()): void {
  const root = document.documentElement;
  if (prefs.textSize === 'standard') root.removeAttribute('data-text');
  else root.setAttribute('data-text', prefs.textSize);
  if (prefs.highContrast) root.setAttribute('data-contrast', 'high');
  else root.removeAttribute('data-contrast');
}

export function getDisplayPrefs(): DisplayPrefs {
  return read();
}

export function setDisplayPrefs(next: Partial<DisplayPrefs>): void {
  try {
    if (next.liteMode !== undefined) window.localStorage.setItem(LITE_KEY, next.liteMode ? '1' : '0');
    if (next.counterMode !== undefined) window.localStorage.setItem(COUNTER_KEY, next.counterMode ? '1' : '0');
    if (next.textSize !== undefined) window.localStorage.setItem(TEXT_KEY, next.textSize);
    if (next.highContrast !== undefined) window.localStorage.setItem(CONTRAST_KEY, next.highContrast ? '1' : '0');
  } catch {
    // Storage unavailable: the settings still work for this visit.
  }
  applyDisplayPrefs({ ...read(), ...next });
  listeners.forEach((listener) => listener());
}

export function useDisplayPrefs(): [DisplayPrefs, (next: Partial<DisplayPrefs>) => void] {
  const [prefs, setPrefs] = useState<DisplayPrefs>(read);

  useEffect(() => {
    const update = () => setPrefs(read());
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, []);

  return [prefs, setDisplayPrefs];
}
