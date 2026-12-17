'use client';

import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowLeft, CalendarDays, Clock, Hospital, MapPin, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { BloodBadge, DonationStatusBadge } from '@/components/status-badge';
import { ErrorState } from '@/components/states';
import { useAuth } from '@/contexts/auth-context';
import { donationService } from '@/services';
import { formatDate, formatTime, getErrorMessage } from '@/lib/utils';

export default function DonationRequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const qc = useQueryClient();
  const { user, loading } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Details are private: send visitors to log in, then bring them straight back here.
  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  const q = useQuery({ queryKey: ['donations', 'one', id], queryFn: () => donationService.getOne(id), enabled: !!user });
  const respond = useMutation({
    mutationFn: () => donationService.respond(id),
    onSuccess: (r) => {
      toast.success(r.message);
      setConfirmOpen(false);
      void qc.invalidateQueries({ queryKey: ['donations'] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  if (loading || !user || q.isLoading) {
    return <div className="container max-w-3xl space-y-4 py-12"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-72" /></div>;
  }
  if (q.isError) {
    return <div className="container max-w-3xl py-12"><ErrorState message={getErrorMessage(q.error, 'Could not load this request.')} onRetry={() => q.refetch()} /></div>;
  }

  const r = q.data!;
  const isOwner = r.requester === user.id;
  const canRespond = r.donationStatus === 'pending' && !isOwner && user.status === 'active';

  return (
    <div className="container max-w-3xl py-12">
      <Button asChild variant="ghost" size="sm" className="mb-4"><Link href="/donation-requests"><ArrowLeft className="h-4 w-4" /> All requests</Link></Button>
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Blood needed for</p>
            <CardTitle className="font-display text-2xl">{r.recipientName}</CardTitle>
            <div className="mt-2"><DonationStatusBadge status={r.donationStatus} /></div>
          </div>
          <BloodBadge group={r.bloodGroup} />
        </CardHeader>
        <CardContent className="space-y-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3"><Hospital className="mt-0.5 h-5 w-5 text-brand-700" /><div><dt className="text-xs text-muted-foreground">Hospital</dt><dd className="font-medium">{r.hospitalName}</dd></div></div>
            <div className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 text-brand-700" /><div><dt className="text-xs text-muted-foreground">Location</dt><dd className="font-medium">{r.recipientUpazila}, {r.recipientDistrict}</dd><dd className="text-sm text-muted-foreground">{r.fullAddress}</dd></div></div>
            <div className="flex gap-3"><CalendarDays className="mt-0.5 h-5 w-5 text-brand-700" /><div><dt className="text-xs text-muted-foreground">Donation date</dt><dd className="font-medium">{formatDate(r.donationDate)}</dd></div></div>
            <div className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 text-brand-700" /><div><dt className="text-xs text-muted-foreground">Donation time</dt><dd className="font-medium">{formatTime(r.donationTime)}</dd></div></div>
            <div className="flex gap-3"><UserRound className="mt-0.5 h-5 w-5 text-brand-700" /><div><dt className="text-xs text-muted-foreground">Requested by</dt><dd className="font-medium">{r.requesterName}</dd><dd className="text-sm text-muted-foreground">{r.requesterEmail}</dd></div></div>
            {r.donorName && <div className="flex gap-3"><UserRound className="mt-0.5 h-5 w-5 text-emerald-600" /><div><dt className="text-xs text-muted-foreground">Donor</dt><dd className="font-medium">{r.donorName}</dd><dd className="text-sm text-muted-foreground">{r.donorEmail}</dd></div></div>}
          </dl>
          <div>
            <h2 className="mb-1 font-sans text-sm font-semibold">Message from the requester</h2>
            <p className="whitespace-pre-wrap rounded-lg bg-brand-50 p-4 text-sm">{r.requestMessage}</p>
          </div>
          {canRespond && <Button size="lg" onClick={() => setConfirmOpen(true)}>Donate blood</Button>}
          {isOwner && <p className="text-sm text-muted-foreground">This is your request. Manage it from <Link className="font-medium text-primary underline" href="/dashboard/my-donation-requests">My Donation Requests</Link>.</p>}
          {user.status === 'blocked' && <p className="text-sm font-medium text-destructive">Your account is blocked, so you cannot respond to requests.</p>}
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm your donation</DialogTitle>
            <DialogDescription>The requester will see your name and email, and the request moves to “in progress”.</DialogDescription>
          </DialogHeader>
          <Field label="Donor name" htmlFor="dn"><Input id="dn" value={user.name} readOnly disabled /></Field>
          <Field label="Donor email" htmlFor="de"><Input id="de" value={user.email} readOnly disabled /></Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>Not now</Button>
            <Button loading={respond.isPending} onClick={() => respond.mutate()}>Confirm donation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
