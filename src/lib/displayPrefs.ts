import { useEffect, useState } from 'react';

const LITE_KEY = 'deaf-verified:lite-mode';
const COUNTER_KEY = 'deaf-verified:counter-mode';
const listeners = new Set<() => void>();

export interface DisplayPrefs {
  liteMode: boolean;
  counterMode: boolean;
}

function read(): DisplayPrefs {
  const readFlag = (key: string) => {
    try {
      return window.localStorage.getItem(key) === '1';
    } catch {
      return false;
    }
  };
  return {
    liteMode: readFlag(LITE_KEY),
    counterMode: readFlag(COUNTER_KEY),
  };
}

export function getDisplayPrefs(): DisplayPrefs {
  return read();
}

export function setDisplayPrefs(next: Partial<DisplayPrefs>): void {
  try {
    if (next.liteMode !== undefined)
      window.localStorage.setItem(LITE_KEY, next.liteMode ? '1' : '0');
    if (next.counterMode !== undefined)
      window.localStorage.setItem(COUNTER_KEY, next.counterMode ? '1' : '0');
  } catch {
    // Storage unavailable: the toggles still work for this visit.
  }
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
