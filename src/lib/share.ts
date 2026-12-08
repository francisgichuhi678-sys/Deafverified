import { phrases, type Business, type BusinessCategory } from '@/data';
import type { CounterConfig } from '@/lib/storage';

/**
 * A counter created by a business is encoded entirely in its link
 * (/c?d=...), so the QR code works on any customer's phone without a
 * server or a sign-in. Nothing personal is stored in the link.
 */
export interface SharedCounter {
  v: 1;
  n: string; // business name
  a: string; // area
  c: BusinessCategory;
  t: string[]; // service tiles
  p: string[]; // enabled phrase ids
}

const CATEGORIES: BusinessCategory[] = [
  'Clinic',
  'Pharmacy',
  'Salon',
  'Bank branch',
  'Shop',
];

const MY_COUNTERS_KEY = 'deaf-verified:my-counters';

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): string {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '==='.slice((padded.length + 3) % 4));
  const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function clean(text: unknown, max: number): string {
  return typeof text === 'string' ? text.trim().slice(0, max) : '';
}

export function encodeCounter(counter: SharedCounter): string {
  return toBase64Url(JSON.stringify(counter));
}

export function counterUrl(counter: SharedCounter, origin = window.location.origin): string {
  return `${origin}/c?d=${encodeCounter(counter)}`;
}

export function decodeCounter(search: string): SharedCounter | null {
  try {
    const d = new URLSearchParams(search).get('d');
    if (!d) return null;
    const raw = JSON.parse(fromBase64Url(d)) as Partial<SharedCounter>;
    const name = clean(raw.n, 80);
    if (!name) return null;
    const category = CATEGORIES.includes(raw.c as BusinessCategory)
      ? (raw.c as BusinessCategory)
      : 'Shop';
    const validIds = new Set(phrases.map((p) => p.id));
    return {
      v: 1,
      n: name,
      a: clean(raw.a, 80),
      c: category,
      t: Array.isArray(raw.t)
        ? raw.t.map((tile) => clean(tile, 40)).filter(Boolean).slice(0, 8)
        : [],
      p: Array.isArray(raw.p)
        ? raw.p.filter((id): id is string => typeof id === 'string' && validIds.has(id))
        : phrases.map((p) => p.id),
    };
  } catch {
    return null;
  }
}

export function sharedToBusiness(counter: SharedCounter): {
  business: Business;
  config: CounterConfig;
} {
  const slug = `c-${encodeCounter(counter).slice(0, 12)}`;
  return {
    business: {
      slug,
      name: counter.n,
      category: counter.c,
      area: counter.a,
      services: counter.t,
      status: 'pilot',
      summary: '',
    },
    config: { slug, enabledPhrases: counter.p, tiles: counter.t },
  };
}

export function getMyCounters(): SharedCounter[] {
  try {
    const raw = window.localStorage.getItem(MY_COUNTERS_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? (list as SharedCounter[]) : [];
  } catch {
    return [];
  }
}

export function saveMyCounter(counter: SharedCounter): void {
  try {
    const others = getMyCounters().filter((c) => c.n !== counter.n || c.a !== counter.a);
    window.localStorage.setItem(
      MY_COUNTERS_KEY,
      JSON.stringify([counter, ...others].slice(0, 10))
    );
  } catch {
    // Storage unavailable: the link and QR code still work.
  }
}
