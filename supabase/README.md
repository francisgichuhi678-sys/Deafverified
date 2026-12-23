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
3. Email templates can only be edited after a custom email sender (SMTP) is connected. Until then Supabase's default email sends a sign-in link only, which works. After SMTP is connected, set the **Magic link or OTP** and **Confirm sign up** templates to show both:

   ```html
   <h2>Your Deaf-Verified sign-in</h2>
   <p><a href="{{ .ConfirmationURL }}">Tap here to sign in</a>, or enter this code: <strong>{{ .Token }}</strong></p>
   <p>It works for 1 hour. If you did not ask for it, ignore this email.</p>
   ```

Supabase's built-in email sender is for testing only: it sends a few emails per hour and only to the project team's own addresses. Before real pilot businesses sign up, connect a proper email sender (custom SMTP) under **Authentication → Emails → SMTP Settings**.

## 4. Connect the staging site

In **Project Settings → API keys**, copy the **Project URL** and the **publishable / anon** key. Both are public by design.

In Cloudflare: **Workers & Pages → deafverified-staging → Settings → Variables and secrets**, add:

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | the publishable / anon key |

Then retry the latest deployment so the site is rebuilt with them.

**Never** put the `service_role` / secret key, the database password, or M-Pesa secrets in Cloudflare build variables, in `.env` files that are committed, or in chat. Anything starting with `VITE_` is readable by every visitor.

## 5. Check it

On the staging site: **Business account → email → code → New counter → Save**. Open the counter's `/v/` link on another phone without signing in.
