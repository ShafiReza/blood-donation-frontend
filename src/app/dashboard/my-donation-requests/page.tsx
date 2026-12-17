'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { RequestTable } from '@/components/request-table';
import { Pagination } from '@/components/pagination';
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from '@/components/states';
import { useAuth } from '@/contexts/auth-context';
import { donationService } from '@/services';
import { PAGE_SIZE } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import type { DonationStatus } from '@/types';

export default function MyDonationRequestsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'' | DonationStatus>('');
  const q = useQuery({
    queryKey: ['donations', 'mine', page, status],
    queryFn: () => donationService.listMine({ page, limit: PAGE_SIZE, status: status || undefined }),
    enabled: !!user,
  });
  if (!user) return null;

  return (
    <>
      <PageHeader title="My donation requests" description="Requests you created." action={
        <Select aria-label="Filter by status" className="w-44" value={status} onChange={(e) => { setStatus(e.target.value as '' | DonationStatus); setPage(1); }}>
          <option value="">All statuses</option><option value="pending">Pending</option><option value="inprogress">In progress</option><option value="done">Done</option><option value="canceled">Canceled</option>
        </Select>} />
      {q.isLoading ? <TableSkeleton /> : q.isError ? <ErrorState message={getErrorMessage(q.error)} onRetry={() => q.refetch()} /> : q.data!.data.length === 0 ? (
        <EmptyState title={status ? 'No requests with that status' : 'No requests yet'} description="Create a request when you need blood." action={<Button asChild><Link href="/dashboard/create-donation-request">Create a request</Link></Button>} />
      ) : (
        <>
          <RequestTable requests={q.data!.data} user={user} />
          <Pagination page={page} totalPages={q.data!.meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}
    </>
  );
}
