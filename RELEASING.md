# Releasing Deaf-Verified

Deaf-Verified has two copies of the site:

| | Production (live) | Staging (testing) |
|---|---|---|
| Branch | `main` | `develop` |
| Hosted on | GitHub Pages | Cloudflare Pages |
| Address | https://deafverified.tech | the Cloudflare `*.pages.dev` address |
| Deploys when | a pull request is merged into `main` | anything is pushed to `develop` |
| Looks like | the normal site | an amber "Staging" bar on every page, hidden from search engines |

## Making a change

1. Make the change on `develop` (never directly on `main`).
2. Wait for the **Check** workflow to pass on GitHub (type check and build).
3. Open the staging address and test the change by hand:
   - home page, Create a counter, Find a counter, the example counter
   - tap a phrase, play the KSL clip, Show to staff, staff replies
   - make a counter, download the standee, open its link on a phone
4. Open a pull request from `develop` into `main`.
5. When the **Check** passes, merge it. GitHub Pages puts it live on deafverified.tech within a few minutes.
6. Open deafverified.tech and repeat a quick test.
7. Tag the release on GitHub (v0.3, v0.4 ...) with one line on what changed.

## If a release breaks the live site

Open the merged pull request on GitHub and press **Revert**, then merge the revert pull request.
The previous version goes live again automatically. Fix the problem on `develop`, test it on staging, and release again.

## Staging settings (Cloudflare Pages)

- Production branch: `develop`
- Build command: `npm run build`
- Build output directory: `dist`
- Environment variables: `NODE_VERSION=20`, `VITE_DEPLOY_ENV=staging`

`VITE_DEPLOY_ENV=staging` switches on the staging bar, adds `noindex` to every page and replaces robots.txt so search engines skip the staging site. Never set it on the live site.

## When the database arrives (Supabase)

- Two separate Supabase projects: one for staging, one for production. Each copy of the site gets its own project's address and public key through environment variables.
- Database changes are written as migration files in the repo, run on staging first, then on production.
- Take a backup of the production database before every migration.
- Never copy real business or reviewer data into staging; use made-up test data.
