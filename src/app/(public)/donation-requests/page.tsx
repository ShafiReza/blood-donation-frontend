'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DonationCard } from '@/components/donation-card';
import { EmptyState, ErrorState, PageHeader } from '@/components/states';
import { Pagination } from '@/components/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { donationService } from '@/services';
import { getErrorMessage } from '@/lib/utils';

export default function PublicDonationRequestsPage() {
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ['donations', 'public', page], queryFn: () => donationService.listPublic({ page, limit: 9 }) });

  return (
    <div className="container py-12">
      <PageHeader title="Blood donation requests" description="Pending requests that need a donor. Sign in to see the full details and respond." />
      {q.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52" />)}</div>
      ) : q.isError ? (
        <ErrorState message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />
      ) : q.data!.data.length === 0 ? (
        <EmptyState title="No pending requests" description="All current requests have been picked up. Please check back later." />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{q.data!.data.map((r) => <DonationCard key={r.id} request={r} />)}</div>
          <Pagination page={page} totalPages={q.data!.meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}
    </div>
  );
}
