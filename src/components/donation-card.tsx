import Link from 'next/link';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BloodBadge } from '@/components/status-badge';
import { formatDate, formatTime } from '@/lib/utils';
import type { PublicDonationRequest } from '@/types';

export function DonationCard({ request }: { request: PublicDonationRequest }) {
  return (
    <article className="flex flex-col rounded-xl border bg-white p-5 shadow-soft transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">Needs blood for</p>
          <h3 className="text-lg font-semibold">{request.recipientName}</h3>
        </div>
        <BloodBadge group={request.bloodGroup} />
      </div>
      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-700" />{request.recipientUpazila}, {request.recipientDistrict}</li>
        <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-brand-700" />{formatDate(request.donationDate)}</li>
        <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand-700" />{formatTime(request.donationTime)}</li>
      </ul>
      <Button asChild variant="soft" className="mt-5">
        <Link href={`/donation-requests/${request.id}`}>View details</Link>
      </Button>
    </article>
  );
}
