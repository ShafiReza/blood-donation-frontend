'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Select } from '@/components/ui/input';
import { RequestTable } from '@/components/request-table';
import { Pagination } from '@/components/pagination';
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from '@/components/states';
import { useAuth } from '@/contexts/auth-context';
import { donationService } from '@/services';
import { PAGE_SIZE } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import type { DonationStatus } from '@/types';

export default function AllRequestsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'' | DonationStatus>('');
  const allowed = user?.role === 'admin' || user?.role === 'volunteer';
  const q = useQuery({
    queryKey: ['donations', 'all', page, status],
    queryFn: () => donationService.listAll({ page, limit: PAGE_SIZE, status: status || undefined }),
    enabled: allowed,
  });
  if (!user) return null;
  if (!allowed) return <ErrorState message="You do not have access to this page." />;

  return (
    <>
      <PageHeader title="All blood donation requests" description={user.role === 'admin' ? 'Edit, delete and manage statuses.' : 'Update the status of requests.'} action={
        <Select aria-label="Filter by status" className="w-44" value={status} onChange={(e) => { setStatus(e.target.value as '' | DonationStatus); setPage(1); }}>
          <option value="">All statuses</option><option value="pending">Pending</option><option value="inprogress">In progress</option><option value="done">Done</option><option value="canceled">Canceled</option>
        </Select>} />
      {q.isLoading ? <TableSkeleton /> : q.isError ? <ErrorState message={getErrorMessage(q.error)} onRetry={() => q.refetch()} /> : q.data!.data.length === 0 ? (
        <EmptyState title="No requests found" description="Try another status filter." />
      ) : (
        <>
          <RequestTable requests={q.data!.data} user={user} showRequester />
          <Pagination page={page} totalPages={q.data!.meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}
    </>
  );
}
