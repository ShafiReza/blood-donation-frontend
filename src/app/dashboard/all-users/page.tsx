'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Ban, CheckCircle2, ShieldCheck, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { Avatar } from '@/components/avatar';
import { RoleBadge, UserStatusBadge } from '@/components/status-badge';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Pagination } from '@/components/pagination';
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from '@/components/states';
import { useAuth } from '@/contexts/auth-context';
import { userService } from '@/services';
import { PAGE_SIZE } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';
import type { Role, User, UserStatus } from '@/types';

type Action = { user: User; kind: 'status'; value: UserStatus } | { user: User; kind: 'role'; value: Role } | null;

export default function AllUsersPage() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'' | UserStatus>('');
  const [action, setAction] = useState<Action>(null);

  const q = useQuery({
    queryKey: ['users', page, status],
    queryFn: () => userService.list({ page, limit: PAGE_SIZE, status: status || undefined }),
    enabled: me?.role === 'admin',
  });
  const mutate = useMutation({
    mutationFn: (a: NonNullable<Action>) => (a.kind === 'status' ? userService.setStatus(a.user.id, a.value) : userService.setRole(a.user.id, a.value)),
    onSuccess: (r) => { toast.success(r.message); setAction(null); void qc.invalidateQueries({ queryKey: ['users'] }); void qc.invalidateQueries({ queryKey: ['stats'] }); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  if (!me) return null;
  if (me.role !== 'admin') return <ErrorState message="Only administrators can manage users." />;

  const label = action ? (action.kind === 'status' ? (action.value === 'blocked' ? 'block' : 'unblock') : `make ${action.value}`) : '';

  return (
    <>
      <PageHeader title="All users" description="Block accounts and manage roles." action={
        <Select aria-label="Filter by status" className="w-40" value={status} onChange={(e) => { setStatus(e.target.value as '' | UserStatus); setPage(1); }}>
          <option value="">All users</option><option value="active">Active</option><option value="blocked">Blocked</option>
        </Select>} />
      {q.isLoading ? <TableSkeleton /> : q.isError ? <ErrorState message={getErrorMessage(q.error)} onRetry={() => q.refetch()} /> : q.data!.data.length === 0 ? (
        <EmptyState title="No users match this filter" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border bg-white shadow-soft">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-brand-50 text-xs font-semibold text-brand-900"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y">
                {q.data!.data.map((u) => {
                  const self = u.id === me.id;
                  return (
                    <tr key={u.id} className="hover:bg-brand-50/40">
                      <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar name={u.name} src={u.image} /><span className="font-medium">{u.name}</span></div></td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                      <td className="px-4 py-3"><UserStatusBadge status={u.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {u.status === 'active'
                            ? <Button size="sm" variant="outline" disabled={self} onClick={() => setAction({ user: u, kind: 'status', value: 'blocked' })}><Ban className="h-3.5 w-3.5" /> Block</Button>
                            : <Button size="sm" variant="soft" disabled={self} onClick={() => setAction({ user: u, kind: 'status', value: 'active' })}><CheckCircle2 className="h-3.5 w-3.5" /> Unblock</Button>}
                          {u.role !== 'volunteer' && <Button size="sm" variant="outline" disabled={self} onClick={() => setAction({ user: u, kind: 'role', value: 'volunteer' })}><UserCog className="h-3.5 w-3.5" /> Make volunteer</Button>}
                          {u.role !== 'admin' && <Button size="sm" variant="outline" disabled={self} onClick={() => setAction({ user: u, kind: 'role', value: 'admin' })}><ShieldCheck className="h-3.5 w-3.5" /> Make admin</Button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={q.data!.meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}
      <ConfirmDialog
        open={!!action}
        onOpenChange={(o) => !o && setAction(null)}
        title={`Confirm: ${label}`}
        description={action ? `Do you want to ${label} for ${action.user.name} (${action.user.email})?` : ''}
        confirmLabel="Yes, continue"
        destructive={action?.kind === 'status' && action.value === 'blocked'}
        loading={mutate.isPending}
        onConfirm={() => action && mutate.mutate(action)}
      />
    </>
  );
}
