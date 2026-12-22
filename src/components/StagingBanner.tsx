import { IS_STAGING, LIVE_SITE_URL } from '@/lib/env';

// Shown only on the staging site, so nobody mistakes a test build for the
// live one or prints a standee whose QR code points at staging.
export function StagingBanner() {
  if (!IS_STAGING) return null;
  return (
    <div
      role="status"
      className="bg-amber px-4 py-2 text-center text-sm font-semibold text-navy print:hidden"
    >
      <span className="sm:hidden">Staging test site, not live. </span>
      <span className="hidden sm:inline">
        Staging: test version, not the live site. QR codes made here point to staging.{' '}
      </span>
      <a href={LIVE_SITE_URL} className="underline underline-offset-2">
        deafverified.tech
      </a>
    </div>
  );
}
