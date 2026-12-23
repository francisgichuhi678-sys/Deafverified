// Deaf-Verified: email a business owner when the team changes their counter's status.
//
// Called by the admin dashboard right after "Save status". It only sends if the
// caller is a Deaf-Verified admin (checked in the database, not trusted from the page).
//
// Secrets (set in Supabase > Edge Functions > Secrets, never in the website code):
//   RESEND_API_KEY   a Resend key with "Sending access" for deafverified.tech only
// It needs no project secret key: it acts with the admin's own sign-in and reads the
// counter through public.admin_notify_target, which refuses anyone who is not an admin.
//
// The team's internal audit note is NOT included in the email.

import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = Deno.env.get('DV_SITE_URL') ?? 'https://deafverified-staging.pages.dev';
const FROM = 'Deaf-Verified <hello@deafverified.tech>';
const ALLOWED_ORIGINS = [SITE, 'http://localhost:4173', 'http://127.0.0.1:4173'];

const MESSAGES: Record<string, { subject: string; headline: string; body: string }> = {
  pilot: {
    subject: 'Your counter is in the Deaf-Verified pilot',
    headline: 'Your counter is in the pilot',
    body: 'Your counter works now. A Deaf-led audit is the next step towards the Deaf-Verified badge.',
  },
  'in-progress': {
    subject: 'Your Deaf-Verified audit has started',
    headline: 'Your audit has started',
    body: 'Deaf reviewers have visited or are booked. We will let you know what to fix and how to train your staff.',
  },
  verified: {
    subject: 'You are Deaf-Verified',
    headline: 'You are Deaf-Verified',
    body: 'Your counter passed an on-site audit led by Deaf reviewers. The badge now shows on your counter board for the next 12 months.',
  },
};

function cors(origin: string | null): Record<string, string> {
  const allow = origin && ALLOWED_ORIGINS.includes(origin) ? origin : SITE;
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function emailHtml(name: string, m: { headline: string; body: string }, boardUrl: string): string {
  const n = escapeHtml(name);
  return `<!doctype html><html><body style="margin:0;background:#f3f5f7;font-family:Arial,Helvetica,sans-serif;color:#0f2540">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="height:6px;background:#f5a524"></td></tr>
<tr><td style="padding:28px 28px 8px"><img src="https://deafverified.tech/deaf-verified-logo.png" alt="Deaf-Verified" width="140" style="display:block"></td></tr>
<tr><td style="padding:8px 28px 0"><h1 style="margin:0;font-size:22px">${escapeHtml(m.headline)}</h1>
<p style="margin:12px 0 0;font-size:16px;line-height:1.5"><strong>${n}</strong>: ${escapeHtml(m.body)}</p></td></tr>
<tr><td style="padding:24px 28px"><a href="${boardUrl}" style="display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">Open your counter</a>
<p style="margin:16px 0 0;font-size:14px">See your numbers on <a href="${SITE}/account" style="color:#0f766e">My counters</a>.</p></td></tr>
<tr><td style="background:#0f2540;color:#ffffff;padding:16px 28px;font-size:13px">Deaf-Verified · Nairobi · Reply to this email to reach the team.</td></tr>
</table></td></tr></table></body></html>`;
}

Deno.serve(async (req) => {
  const headers = { ...cors(req.headers.get('Origin')), 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'method' }), { status: 405, headers });

  const auth = req.headers.get('Authorization') ?? '';
  const apikey = req.headers.get('apikey') ?? '';
  if (!auth || !apikey) return new Response(JSON.stringify({ error: 'not_allowed' }), { status: 403, headers });
  const asCaller = createClient(Deno.env.get('SUPABASE_URL')!, apikey, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false },
  });

  let counterId = '';
  try {
    counterId = String((await req.json()).counter_id ?? '');
  } catch {
    /* handled below */
  }
  if (!/^[0-9a-f-]{36}$/.test(counterId)) return new Response(JSON.stringify({ error: 'bad_counter' }), { status: 400, headers });

  const { data: rows, error: readError } = await asCaller.rpc('admin_notify_target', { p_counter: counterId });
  if (readError) {
    const notAdmin = /not_allowed|permission denied/i.test(readError.message);
    if (!notAdmin) console.error('notify target read failed', readError.code, readError.message);
    return new Response(JSON.stringify({ error: notAdmin ? 'not_allowed' : 'read_failed' }), { status: notAdmin ? 403 : 500, headers });
  }
  const counter = Array.isArray(rows) ? rows[0] : null;
  if (!counter) return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers });
  const to = counter.owner_email as string | null;
  const m = MESSAGES[counter.status];
  if (!to || !m) return new Response(JSON.stringify({ error: 'no_recipient' }), { status: 422, headers });

  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return new Response(JSON.stringify({ error: 'not_configured' }), { status: 503, headers });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      reply_to: 'hello@deafverified.tech',
      subject: `${m.subject}: ${counter.name}`,
      html: emailHtml(counter.name, m, `${SITE}/v/${counter.slug}`),
    }),
  });
  if (!res.ok) return new Response(JSON.stringify({ error: 'send_failed' }), { status: 502, headers });
  return new Response(JSON.stringify({ sent: true, to }), { headers });
});
