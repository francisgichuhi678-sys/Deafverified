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
  /** When the badge was given; null unless status is 'verified'. */
  verified_at?: string | null;
}

const PUBLIC_COLUMNS = 'id, slug, name, area, category, tiles, phrases, status, updated_at, verified_at';

/** The badge lasts this long; after that the counter needs a new audit. */
export const BADGE_MONTHS = 12;

export type BadgeState =
  | { kind: 'none' }
  | { kind: 'valid'; until: Date; soon: boolean }
  | { kind: 'due'; since: Date };

/** Whether a verified counter's badge is still in date. "soon" = expires within 30 days. */
export function badgeState(row: Pick<CounterRow, 'status' | 'verified_at'>, now: Date = new Date()): BadgeState {
  if (row.status !== 'verified' || !row.verified_at) return { kind: 'none' };
  const until = new Date(row.verified_at);
  if (Number.isNaN(until.getTime())) return { kind: 'none' };
  until.setMonth(until.getMonth() + BADGE_MONTHS);
  if (until <= now) return { kind: 'due', since: until };
  return { kind: 'valid', until, soon: until.getTime() - now.getTime() < 30 * 24 * 3600 * 1000 };
}

export function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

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

// ---- Insights (Phase 2 step 2) ----

export type EventKind = 'view' | 'phrase' | 'tile' | 'typed';

/**
 * Counts one tap on a public counter board. Fire-and-forget: it never blocks
 * or breaks the board, and it sends only the counter, the kind of tap and
 * the phrase id. Nothing typed by the customer is ever sent.
 */
export function logCounterEvent(slug: string, kind: EventKind, phraseId?: string): void {
  if (!ACCOUNTS_ENABLED) return;
  void getSupabase()
    .then((supabase) => supabase.rpc('log_counter_event', { p_slug: slug, p_kind: kind, p_phrase: phraseId ?? null }))
    .catch(() => undefined);
}

export interface Insights {
  days: number;
  views: number;
  taps: number;
  by_day: { day: string; views: number }[];
  top_phrases: { phrase: string; taps: number }[];
}

export async function getInsights(counterId: string, days = 30): Promise<Insights> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc('counter_insights', { p_counter: counterId, p_days: days });
  if (error) throw error;
  return data as Insights;
}

// ---- Admin (Deaf-Verified team only; the database checks this, not the page) ----

export interface AdminCounter {
  id: string;
  slug: string;
  name: string;
  area: string;
  category: string;
  status: CounterRow['status'];
  owner_email: string;
  created_at: string;
  views_30d: number;
  last_note: string | null;
  verified_at: string | null;
}

export async function isAdmin(): Promise<boolean> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc('is_admin');
  return !error && data === true;
}

export async function adminListCounters(): Promise<AdminCounter[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc('admin_list_counters');
  if (error) throw error;
  return (data ?? []) as AdminCounter[];
}

export async function adminSetStatus(counterId: string, status: CounterRow['status'], note: string): Promise<void> {
  const supabase = await getSupabase();
  const { error } = await supabase.rpc('admin_set_status', { p_counter: counterId, p_status: status, p_note: note });
  if (error) throw error;
}

export type NotifyResult = { sent: true; to: string } | { sent: false; reason: 'not_configured' | 'failed' };

/** Emails the counter's owner about its current status (team only; the server checks). */
export async function notifyOwner(counterId: string): Promise<NotifyResult> {
  const supabase = await getSupabase();
  try {
    const { data, error } = await supabase.functions.invoke('notify-status', { body: { counter_id: counterId } });
    if (!error && data?.sent) return { sent: true, to: String(data.to) };
    const status = (error as { context?: Response } | null)?.context?.status;
    return { sent: false, reason: status === 503 || status === 404 ? 'not_configured' : 'failed' };
  } catch {
    return { sent: false, reason: 'not_configured' };
  }
}

export interface StatusLogEntry {
  old_status: string;
  new_status: string;
  note: string;
  changed_at: string;
}

export async function adminStatusLog(counterId: string): Promise<StatusLogEntry[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.rpc('admin_status_log', { p_counter: counterId });
  if (error) throw error;
  return (data ?? []) as StatusLogEntry[];
}

export const STATUS_TEXT: Record<CounterRow['status'], { label: string; explain: string }> = {
  pilot: {
    label: 'Pilot',
    explain: 'Your counter works now. A Deaf-led audit is the next step towards the Deaf-Verified badge.',
  },
  'in-progress': {
    label: 'Audit in progress',
    explain: 'Deaf reviewers have visited or are booked. Fixes and staff training are under way.',
  },
  verified: {
    label: 'Deaf-Verified',
    explain: 'Passed an on-site audit led by Deaf reviewers.',
  },
};
