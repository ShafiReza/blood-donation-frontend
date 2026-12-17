'use client';

import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { DonationForm } from '@/components/donation-form';
import { PageHeader } from '@/components/states';
import { useAuth } from '@/contexts/auth-context';
import { donationService, type DonationInput } from '@/services';
import { getErrorMessage } from '@/lib/utils';

export default function CreateDonationRequestPage() {
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  if (!user) return null;

  if (user.status === 'blocked') {
    return (
      <>
        <PageHeader title="Create donation request" />
        <p role="alert" className="rounded-xl border border-destructive/30 bg-red-50 p-5 text-sm text-red-900">Blocked accounts cannot create donation requests.</p>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Create donation request" description="New requests start as pending and appear on the public requests page." />
      <DonationForm
        user={user}
        requesterName={user.name}
        requesterEmail={user.email}
        submitLabel="Request blood"
        onSubmit={async (v) => {
          try {
            await donationService.create(v as DonationInput);
            toast.success('Donation request created');
            void qc.invalidateQueries({ queryKey: ['donations'] });
            void qc.invalidateQueries({ queryKey: ['stats'] });
            router.push('/dashboard/my-donation-requests');
          } catch (e) {
            toast.error(getErrorMessage(e));
          }
        }}
      />
    </>
  );
}
