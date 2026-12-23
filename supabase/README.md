# Supabase setup for Deaf-Verified

Business accounts (sign-in with an emailed code, saved counters, permanent `/v/<slug>` QR links) need a Supabase project. Accounts switch on only where `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set, so the live site stays unchanged until we choose otherwise.

Use two separate projects: **dv-staging** now, **dv-production** later. Never point staging at production data.

## 1. Create the staging project

1. Sign in at supabase.com with the DV account (two-step verification on).
2. New project, name `dv-staging`, free plan. Pick the region closest to Nairobi that is offered.
3. Save the database password in a password manager. It is never needed in the website.

## 2. Create the table and its security rules

Open **SQL Editor**, paste all of `migrations/20261223000000_counters.sql`, and run it once. It creates:

- `counters`: one row per QR counter board.
- Row-level security: anyone can read a counter (needed when a customer scans the QR code); only the owner can add, edit or delete their own counters; owner email and ID are hidden from the public.
- No business can change its own `status` (pilot, in-progress, verified). Only the DV admin can, from the Supabase dashboard for now.
- At most 5 counters per account during the pilot.

These rules were tested before release: 25 database checks plus 27 browser checks.

## 3. Turn on sign-in by email

The website accepts both ways of signing in: tapping the link in the email, or typing the code from it.

1. **Authentication → Sign In / Providers**: Allow new users to sign up **on**, Confirm email **on**, anonymous sign-ins **off**. In **Email**: magic links and email OTP **on**, Email OTP expiration **3600**, Email OTP length **6**.
2. **Authentication → URL Configuration**: Site URL `https://deafverified-staging.pages.dev`; Redirect URLs: `https://deafverified-staging.pages.dev/account`.
3. **Email sender (done on dv-staging, 23 Dec 2026):** Resend, domain `deafverified.tech` (Ireland), sender **Deaf-Verified <hello@deafverified.tech>**. Connected with Resend's Supabase integration (Resend → Settings → Integrations → Supabase). DNS records added in Namecheap: `resend._domainkey` (TXT), `rsend` and `send` (CNAME), `_dmarc` (TXT `v=DMARC1; p=none;`). Free plan: 3,000 emails a month, 100 a day.
4. **Email templates:** paste `email-templates/confirm-sign-up.html` into **Authentication → Emails → Confirm sign up** and `email-templates/magic-link.html` into **Magic link or OTP**. Subject for both: `Your Deaf-Verified sign-in code: {{ .Token }}`. The logo loads from `https://deafverified.tech/deaf-verified-logo.png`.

Without a custom sender, Supabase's built-in email is for testing only: a few emails an hour, and its templates cannot be edited.

## 4. Connect the staging site

In **Project Settings → API keys**, copy the **Project URL** and the **publishable / anon** key. Both are public by design.

In Cloudflare: **Workers & Pages → deafverified-staging → Settings → Variables and secrets**, add:

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | the publishable / anon key |

Then retry the latest deployment so the site is rebuilt with them.

**Never** put the `service_role` / secret key, the database password, or M-Pesa secrets in Cloudflare build variables, in `.env` files that are committed, or in chat. Anything starting with `VITE_` is readable by every visitor.

## 5. Insights and the admin dashboard

Run `migrations/20261223120000_insights_admin.sql` once in the SQL editor, after the first migration. It adds:

- `counter_events`: anonymous tap counts (view, phrase, tile, typed). Only the counter, the kind of tap, the phrase id and the time. No names, IP addresses, devices or typed text. Nobody can read the table directly.
- `counter_insights()`: 30-day totals and a daily chart for the owner of a counter (or an admin).
- `admins`, `status_log`, `admin_list_counters()`, `admin_set_status()`, `admin_status_log()`: the `/admin` page. Only users in `admins` can use them; every status change is logged with a note.

Make yourself admin, once, after signing in to the site with that email at least once:

```sql
insert into public.admins (user_id)
  select id from auth.users where email = 'deafverified0@gmail.com';
```

Tested before release: 31 database checks and 19 browser checks.

## 5b. Badge dates and yearly re-audit

Run `migrations/20261223180000_reaudit_and_status_email.sql` in the SQL editor **before**
uploading the site code that reads `verified_at`. It is safe to run twice.

- Setting a counter to Deaf-Verified records today's date. The badge lasts 12 months.
- After 12 months the public board shows "Badge expired: Deaf-led re-audit due", the owner's
  card warns them, and the admin dashboard counts it under "Re-audit due".
- To renew, the admin sets Deaf-Verified again with a note. This is logged.
- Businesses can read the date but can never set it.

## 5c. Status emails to business owners (optional)

`functions/notify-status` emails the owner when the team changes their status. The team's
note is never included. Until it is deployed, the admin page says the owner was not emailed.

First run `migrations/20261223190000_notify_target.sql`. It lets the function read the counter
and owner email with the admin's own sign-in, so the function never needs the secret key.

1. Resend > API Keys > Create: permission **Sending access**, domain **deafverified.tech** only.
2. Supabase > Edge Functions > Secrets: add `RESEND_API_KEY` (paste the key yourself) and
   `DV_SITE_URL` = `https://deafverified-staging.pages.dev`.
3. Supabase > Edge Functions > Deploy a new function > name `notify-status`, paste `index.ts`.
   Turn "Verify JWT" off: the function itself checks the caller's sign-in in the database and
   refuses anyone who is not an admin.

Never put the Resend key, or the service role key, in the website or a `VITE_` variable.

## 6. Check it

On the staging site: **Business account → email → code → New counter → Save**. Open the counter's `/v/` link on another phone without signing in.
