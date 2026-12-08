import { seedBusinesses, phrases, type Business } from '@/data';

const STORAGE_KEY = 'deaf-verified:businesses:v2';
const CONFIG_KEY = 'deaf-verified:counter-configs';

export function getBusinesses(): Business[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as Business[];
      }
    }
  } catch {
    // Corrupted storage falls through and is re-seeded below.
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBusinesses));
  return seedBusinesses;
}

export function getBusinessBySlug(slug: string): Business | undefined {
  return getBusinesses().find((business) => business.slug === slug);
}

export function saveBusinesses(list: Business[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function updateBusiness(slug: string, patch: Partial<Business>): void {
  saveBusinesses(
    getBusinesses().map((business) =>
      business.slug === slug ? { ...business, ...patch } : business
    )
  );
}

export interface CounterConfig {
  slug: string;
  enabledPhrases: string[];
  tiles: string[];
}

export function defaultConfig(slug: string, tiles: string[]): CounterConfig {
  return {
    slug,
    enabledPhrases: phrases.map((phrase) => phrase.id),
    tiles,
  };
}

export function getCounterConfig(slug: string, tiles: string[]): CounterConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const all: unknown = JSON.parse(raw);
      if (
        all &&
        typeof all === 'object' &&
        slug in (all as Record<string, unknown>)
      ) {
        const config = (all as Record<string, CounterConfig>)[slug];
        if (Array.isArray(config.enabledPhrases) && Array.isArray(config.tiles)) {
          return config;
        }
      }
    }
  } catch {
    // Corrupted storage falls through and is re-seeded below.
  }
  return defaultConfig(slug, tiles);
}

export function saveCounterConfig(config: CounterConfig): void {
  let all: Record<string, CounterConfig> = {};
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    if (raw) all = JSON.parse(raw) as Record<string, CounterConfig>;
  } catch {
    all = {};
  }
  all[config.slug] = config;
  window.localStorage.setItem(CONFIG_KEY, JSON.stringify(all));
}
