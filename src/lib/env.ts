// Which copy of Deaf-Verified this build is. Cloudflare Pages sets
// VITE_DEPLOY_ENV=staging for the staging site; the live site leaves it unset.
export const DEPLOY_ENV: 'staging' | 'production' =
  import.meta.env.VITE_DEPLOY_ENV === 'staging' ? 'staging' : 'production';

export const IS_STAGING = DEPLOY_ENV === 'staging';

export const LIVE_SITE_URL = 'https://deafverified.tech';
