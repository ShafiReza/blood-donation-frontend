'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { DonationForm } from '@/components/donation-form';
import { ErrorState, PageHeader } from '@/components/states';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { donationService, type DonationInput } from '@/services';
import { getErrorMessage, toDateInput } from '@/lib/utils';
import type { DonationValues } from '@/schemas';

export default function EditDonationRequestPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['donations', 'one', id], queryFn: () => donationService.getOne(id), enabled: !!user });

  if (!user || q.isLoading) return <Skeleton className="h-96" />;
  if (q.isError) return <ErrorState message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />;
  const r = q.data!;

  return (
    <>
      <PageHeader title="Edit donation request" description={`Request for ${r.recipientName}`} />
      <DonationForm
        user={user}
        requesterName={r.requesterName}
        requesterEmail={r.requesterEmail}
        submitLabel="Save changes"
        defaultValues={{
          recipientName: r.recipientName, recipientDistrict: r.recipientDistrict, recipientUpazila: r.recipientUpazila,
          hospitalName: r.hospitalName, fullAddress: r.fullAddress, bloodGroup: r.bloodGroup as DonationValues['bloodGroup'],
          donationDate: toDateInput(r.donationDate), donationTime: r.donationTime, requestMessage: r.requestMessage,
        }}
        onSubmit={async (v) => {
          try {
            await donationService.update(id, v as DonationInput);
            toast.success('Donation request updated');
            await qc.invalidateQueries({ queryKey: ['donations'] });
            router.push(user.role === 'admin' ? '/dashboard/all-blood-donation-request' : '/dashboard/my-donation-requests');
          } catch (e) {
            toast.error(getErrorMessage(e));
          }
        }}
      />
    </>
  );
}
