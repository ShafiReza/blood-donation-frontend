'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, Eye, Pencil, Play, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BloodBadge, DonationStatusBadge } from '@/components/status-badge';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { donationService } from '@/services';
import { formatDate, formatTime, getErrorMessage } from '@/lib/utils';
import type { DonationRequest, DonationStatus, User } from '@/types';

interface Props {
  requests: DonationRequest[];
  user: User;
  /** Show a "Requester" column (admin / volunteer lists). */
  showRequester?: boolean;
}

type Pending = { kind: 'delete'; req: DonationRequest } | { kind: 'status'; req: DonationRequest; status: DonationStatus } | null;

export function RequestTable({ requests, user, showRequester }: Props) {
  const qc = useQueryClient();
  const [pending, setPending] = useState<Pending>(null);
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ['donations'] });
    void qc.invalidateQueries({ queryKey: ['stats'] });
  };

  const del = useMutation({
    mutationFn: (id: string) => donationService.remove(id),
    onSuccess: (r) => { toast.success(r.message); refresh(); setPending(null); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });
  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: DonationStatus }) => donationService.setStatus(id, status),
    onSuccess: (r) => { toast.success(r.message); refresh(); setPending(null); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const isAdmin = user.role === 'admin';
  const isStaff = isAdmin || user.role === 'volunteer';
  const blocked = user.status === 'blocked';

  function actionsFor(r: DonationRequest) {
    const owner = r.requester === user.id;
    const assigned = r.donor === user.id;
    const canEdit = !blocked && (isAdmin || (owner && r.donationStatus === 'pending'));
    const canDelete = !blocked && (isAdmin || owner);
    const finish = r.donationStatus === 'inprogress' && (isStaff || ((owner || assigned) && !blocked));
    const cancelPending = r.donationStatus === 'pending' && (isStaff || (owner && !blocked));
    return { canEdit, canDelete, finish, cancelPending, start: isAdmin && r.donationStatus === 'pending' };
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border bg-white shadow-soft">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-brand-50 text-xs font-semibold text-brand-900">
            <tr>
              <th className="px-4 py-3">Recipient</th>
              {showRequester && <th className="px-4 py-3">Requester</th>}
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Date & time</th>
              <th className="px-4 py-3">Blood</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Donor</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {requests.map((r) => {
              const a = actionsFor(r);
              return (
                <tr key={r.id} className="align-middle hover:bg-brand-50/40">
                  <td className="px-4 py-3 font-medium">{r.recipientName}<div className="text-xs font-normal text-muted-foreground">{r.hospitalName}</div></td>
                  {showRequester && <td className="px-4 py-3 text-xs">{r.requesterName}<div className="text-muted-foreground">{r.requesterEmail}</div></td>}
                  <td className="px-4 py-3">{r.recipientUpazila}, {r.recipientDistrict}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(r.donationDate)}<div className="text-xs text-muted-foreground">{formatTime(r.donationTime)}</div></td>
                  <td className="px-4 py-3"><BloodBadge group={r.bloodGroup} /></td>
                  <td className="px-4 py-3"><DonationStatusBadge status={r.donationStatus} /></td>
                  <td className="px-4 py-3 text-xs">{r.donorName ? <>{r.donorName}<div className="text-muted-foreground">{r.donorEmail}</div></> : <span className="text-muted-foreground">—</span>}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {a.start && <Button size="sm" variant="soft" title="Mark in progress" onClick={() => setPending({ kind: 'status', req: r, status: 'inprogress' })}><Play className="h-3.5 w-3.5" /> Start</Button>}
                      {a.finish && <Button size="sm" variant="success" onClick={() => setPending({ kind: 'status', req: r, status: 'done' })}><Check className="h-3.5 w-3.5" /> Done</Button>}
                      {(a.finish || a.cancelPending) && <Button size="sm" variant="outline" onClick={() => setPending({ kind: 'status', req: r, status: 'canceled' })}><X className="h-3.5 w-3.5" /> Cancel</Button>}
                      <Button asChild size="icon" variant="ghost" title="View details"><Link href={`/donation-requests/${r.id}`} aria-label="View details"><Eye className="h-4 w-4" /></Link></Button>
                      {a.canEdit && <Button asChild size="icon" variant="ghost" title="Edit"><Link href={`/dashboard/edit-donation-request/${r.id}`} aria-label="Edit request"><Pencil className="h-4 w-4" /></Link></Button>}
                      {a.canDelete && <Button size="icon" variant="ghost" title="Delete" aria-label="Delete request" onClick={() => setPending({ kind: 'delete', req: r })}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={pending?.kind === 'delete'}
        onOpenChange={(o) => !o && setPending(null)}
        title="Delete this donation request?"
        description={pending?.kind === 'delete' ? `The request for ${pending.req.recipientName} will be permanently removed. This cannot be undone.` : ''}
        confirmLabel="Delete request"
        destructive
        loading={del.isPending}
        onConfirm={() => pending?.kind === 'delete' && del.mutate(pending.req.id)}
      />
      <ConfirmDialog
        open={pending?.kind === 'status'}
        onOpenChange={(o) => !o && setPending(null)}
        title={pending?.kind === 'status' ? `Mark request as ${pending.status === 'inprogress' ? 'in progress' : pending.status}?` : ''}
        description={pending?.kind === 'status' ? `The request for ${pending.req.recipientName} will be updated.` : ''}
        confirmLabel="Yes, update"
        destructive={pending?.kind === 'status' && pending.status === 'canceled'}
        loading={setStatus.isPending}
        onConfirm={() => pending?.kind === 'status' && setStatus.mutate({ id: pending.req.id, status: pending.status })}
      />
    </>
  );
}
