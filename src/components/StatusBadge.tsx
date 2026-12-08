import { BadgeCheck } from 'lucide-react';
import { STATUS_META, type VerificationStatus } from '@/data';

interface StatusBadgeProps {
  status: VerificationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = STATUS_META[status];

  if (status === 'verified') {
    return (
      <p className="inline-flex items-center gap-2 rounded-full bg-amber px-4 py-2 font-bold text-navy">
        <BadgeCheck aria-hidden="true" className="h-5 w-5" />
        {meta.label}
      </p>
    );
  }

  if (status === 'in-progress') {
    return (
      <p className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-navy/15 bg-white px-4 py-2 font-bold text-navy">
        <span
          aria-hidden="true"
          className="inline-block h-3 w-3 rounded-full border-2 border-navy"
        ></span>
        {meta.label}
      </p>
    );
  }

  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-teal-tint px-4 py-2 font-bold text-navy">
      <span
        aria-hidden="true"
        className="inline-block h-3 w-3 rounded-full bg-teal"
      ></span>
      {meta.label}
    </p>
  );
}
