import type { SupabaseClient, Session } from '@supabase/supabase-js';
import { normaliseCategory, phrases, type BusinessCategory, type VerificationStatus } from '@/data';
import type { SharedCounter } from '@/lib/share';

/**
 * Business accounts (Phase 2). Only switched on where Supabase is configured,
 * which is the staging site for now. The live site has no keys, so none of
 * this code loads there.
 *
 * Only the public URL and the public "anon" key are used in the browser.
 * The database's row-level security rules decide what each person may do.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

// https only, except a local test server on this computer.
export const ACCOUNTS_ENABLED =
  /^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$)/.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20;

let clientPromise: Promise<SupabaseClient> | null = null;

/** Loads the Supabase library only when an account page needs it. */
export function getSupabase(): Promise<SupabaseClient> {
  if (!ACCOUNTS_ENABLED) return Promise.reject(new Error('Business accounts are not switched on here.'));
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      // detectSessionInUrl: the emailed sign-in link brings the person back to /account signed in.
      // implicit flow, so the link also works when opened on a different phone or computer.
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
    })
  );
  return clientPromise;
}

export interface CounterRow {
  id: string;
  slug: string;
  name: string;
  area: string;
  category: BusinessCategory;
  tiles: string[];
  phrases: string[];
  status: VerificationStatus;
  updated_at: string;
}

const PUBLIC_COLUMNS = 'id, slug, name, area, category, tiles, phrases, status, updated_at';

export function rowToCounter(row: Pick<CounterRow, 'name' | 'area' | 'category' | 'tiles' | 'phrases'>): SharedCounter {
  const valid = new Set(phrases.map((p) => p.id));
  return {
    v: 1,
    n: row.name,
    a: row.area ?? '',
    c: normaliseCategory(row.category),
    t: (row.tiles ?? []).slice(0, 8),
    p: (row.phrases ?? []).filter((id) => valid.has(id)),
  };
}

function counterToColumns(counter: SharedCounter) {
  return {
    name: counter.n.trim().slice(0, 60),
    area: counter.a.trim().slice(0, 60),
    category: counter.c,
    tiles: counter.t.map((t) => t.replace(/[<>]/g, '').trim().slice(0, 40)).filter(Boolean).slice(0, 8),
    phrases: counter.p.slice(0, 40),
  };
}

export function randomSuffix(): string {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

/** A readable, hard-to-guess address: "mama-njeri-pharmacy-k3x9". */
export function makeSlug(name: string, suffix = randomSuffix()): string {
  const base =
    name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
      .replace(/-+$/g, '') || 'counter';
  return `${base}-${suffix}`;
}

export function liveCounterUrl(slug: string, origin = window.location.origin): string {
  return `${origin}/v/${slug}`;
}

/** Turns database and network errors into a sentence a business owner can act on. */
export function friendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === 'object' && error && 'message' in error ? String((error as { message: unknown }).message) : '';
  if (/counter_limit/.test(message)) return 'You already have 5 counters, the most allowed during the pilot. Delete one to add another.';
  if (/rate limit|too many/i.test(message)) return 'Too many tries. Please wait a few minutes and try again.';
  if (/expired|invalid.*(otp|token)|token.*(invalid|expired)/i.test(message)) return 'That code is wrong or has expired. Check the newest email, or send a new code.';
  if (/failed to fetch|network/i.test(message)) return 'No connection. Check your internet and try again.';
  return 'Something went wrong. Please try again.';
}

export async function getSession(): Promise<Session | null> {
  const supabase = await getSupabase();
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function sendSignInCode(email: string): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/account` },
  });
  if (error) throw error;
}

export async function verifySignInCode(email: string, code: string): Promise<Session> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'email' });
  if (error || !data.session) throw error ?? new Error('invalid token');
  return data.session;
}

export async function signOut(): Promise<void> {
  const supabase = await getSupabase();
  await supabase.auth.signOut();
}

export async function listMyCounters(userId: string): Promise<CounterRow[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('counters')
    .select(PUBLIC_COLUMNS)
    .eq('owner_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as CounterRow[];
}

export async function createCounter(slug: string, counter: SharedCounter): Promise<CounterRow> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('counters')
    .insert({ slug, ...counterToColumns(counter) })
    .select(PUBLIC_COLUMNS)
    .single();
  if (error) throw error;
  return data as CounterRow;
}

export async function updateCounter(id: string, counter: SharedCounter): Promise<CounterRow> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('counters')
    .update(counterToColumns(counter))
    .eq('id', id)
    .select(PUBLIC_COLUMNS)
    .single();
  if (error) throw error;
  return data as CounterRow;
}

export async function deleteCounter(id: string): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.from('counters').delete().eq('id', id);
  if (error) throw error;
}

export async function getCounterBySlug(slug: string): Promise<CounterRow | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const supabase = await getSupabase();
  const { data, error } = await supabase.from('counters').select(PUBLIC_COLUMNS).eq('slug', slug).maybeSingle();
  if (error) throw error;
  return (data as CounterRow | null) ?? null;
}
