import { BadgeCheck, Users } from 'lucide-react';
import type { VerificationStatus } from '@/data';

interface StatusBadgeProps {
  status: VerificationStatus;
}

/** Verification tier: "Deaf-Verified Pilot" once audited, otherwise "Community Listed". */
export function StatusBadge({ status }: StatusBadgeProps) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber px-3 py-1 text-xs font-bold text-navy">
        <BadgeCheck aria-hidden="true" className="h-4 w-4" />
        Deaf-Verified Pilot
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-navy-soft">
      <Users aria-hidden="true" className="h-4 w-4" />
      Community Listed
    </span>
  );
}
