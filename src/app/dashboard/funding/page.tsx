'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { HandCoins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PaymentStatusBadge } from '@/components/status-badge';
import { Pagination } from '@/components/pagination';
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from '@/components/states';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { fundingService } from '@/services';
import { fundSchema, type FundValues } from '@/schemas';
import { PAGE_SIZE } from '@/lib/constants';
import { formatMoney, formatDate, getErrorMessage } from '@/lib/utils';

function FundingContent() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const router = useRouter();
  const params = useSearchParams();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const handled = useRef(false);

  const list = useQuery({ queryKey: ['funding', page], queryFn: () => fundingService.list({ page, limit: PAGE_SIZE }), enabled: !!user });
  const stats = useQuery({ queryKey: ['funding', 'stats'], queryFn: fundingService.stats, enabled: !!user });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FundValues>({ resolver: zodResolver(fundSchema) });

  const start = useMutation({
    mutationFn: (amount: number) => fundingService.initiate(amount),
    // Redirect to the real Stripe Checkout page returned by the backend.
    onSuccess: (r) => { window.location.href = r.gatewayUrl; },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  // After Stripe redirects back, the backend re-verifies the session with Stripe and we show the
  // status it stored. Nothing in the URL is trusted as proof of payment.
  useEffect(() => {
    const status = params.get('status');
    const tranId = params.get('tran_id');
    if (!user || handled.current || !status || !tranId) return;
    handled.current = true;
    (async () => {
      try {
        const p = status === 'canceled' ? await fundingService.cancel(tranId) : await fundingService.confirm(tranId);
        if (p.paymentStatus === 'success') toast.success(`Payment of ${formatMoney(p.amount, p.currency)} confirmed. Thank you for your support!`);
        else if (p.paymentStatus === 'canceled') toast.info('Payment canceled. You were not charged.');
        else if (p.paymentStatus === 'pending') toast.info('Payment is still being verified. Refresh in a moment.');
        else toast.error('Payment failed or could not be verified. You were not recorded as paid.');
      } catch (e) {
        toast.error(getErrorMessage(e));
      }
      void qc.invalidateQueries({ queryKey: ['funding'] });
      void qc.invalidateQueries({ queryKey: ['stats'] });
      router.replace('/dashboard/funding');
    })();
  }, [params, user, qc, router]);

  if (!user) return null;
  const canFund = user.status === 'active';

  return (
    <>
      <PageHeader title="Funding" description="Contributions that keep LifeFlow running. Only verified payments count toward the total."
        action={<Button disabled={!canFund} onClick={() => setOpen(true)}><HandCoins className="h-4 w-4" /> Give Fund</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Total verified funding</p>{stats.isLoading ? <Skeleton className="mt-1 h-8 w-32" /> : <p className="text-3xl font-semibold text-brand-800">{formatMoney(stats.data?.totalAmount ?? 0, stats.data?.currency)}</p>}</CardContent></Card>
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Successful contributions</p>{stats.isLoading ? <Skeleton className="mt-1 h-8 w-16" /> : <p className="text-3xl font-semibold">{stats.data?.count ?? 0}</p>}</CardContent></Card>
      </div>
      {!canFund && <p className="mb-4 text-sm font-medium text-destructive">Blocked accounts cannot send funding.</p>}

      {list.isLoading ? <TableSkeleton /> : list.isError ? <ErrorState message={getErrorMessage(list.error)} onRetry={() => list.refetch()} /> : list.data!.data.length === 0 ? (
        <EmptyState title="No funding yet" description="Be the first to contribute." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border bg-white shadow-soft">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="bg-brand-50 text-xs font-semibold text-brand-900"><tr><th className="px-4 py-3">Donor</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Transaction</th></tr></thead>
              <tbody className="divide-y">
                {list.data!.data.map((f) => (
                  <tr key={f.id} className="hover:bg-brand-50/40">
                    <td className="px-4 py-3 font-medium">{f.userName} {f.isDemo && <Badge tone="gray" className="ml-1">Demo</Badge>}</td>
                    <td className="px-4 py-3">{formatMoney(f.amount, f.currency)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(f.date)}</td>
                    <td className="px-4 py-3"><PaymentStatusBadge status={f.paymentStatus} /></td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{f.transactionId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data!.meta?.totalPages ?? 1} onChange={setPage} />
        </>
      )}

      <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
        <DialogContent>
          <form onSubmit={handleSubmit((v) => start.mutate(v.amount))} className="grid gap-4" noValidate>
            <DialogHeader>
              <DialogTitle>Give fund</DialogTitle>
              <DialogDescription>You will be redirected to Stripe’s secure checkout page to complete the payment.</DialogDescription>
            </DialogHeader>
            <Field label={`Amount (${stats.data?.currency ?? 'USD'})`} error={errors.amount?.message} htmlFor="amount" hint="Minimum 1">
              <Input id="amount" type="number" inputMode="decimal" step="0.01" min="1" placeholder="10" {...register('amount')} aria-invalid={!!errors.amount} />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" loading={start.isPending}>Continue to payment</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function FundingPage() {
  return <Suspense fallback={<TableSkeleton />}><FundingContent /></Suspense>;
}
