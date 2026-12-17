'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, CircleDollarSign, ClipboardList, Droplets, MapPin, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { RequestTable } from '@/components/request-table';
import { BloodBadge, RoleBadge } from '@/components/status-badge';
import { EmptyState, ErrorState, PageHeader, TableSkeleton } from '@/components/states';
import { useAuth } from '@/contexts/auth-context';
import { donationService, statsService } from '@/services';
import { formatMoney, getErrorMessage } from '@/lib/utils';
import type { User } from '@/types';

const STATUS_COLORS: Record<string, string> = { pending: '#f59e0b', inprogress: '#0ea5e9', done: '#10b981', canceled: '#c8153f' };

function StatCard({ icon: Icon, label, value, loading }: { icon: typeof Users; label: string; value: string; loading: boolean }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-brand-700"><Icon className="h-6 w-6" /></span>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          {loading ? <Skeleton className="mt-1 h-7 w-24" /> : <p className="text-2xl font-semibold">{value}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function StaffDashboard({ user }: { user: User }) {
  const q = useQuery({ queryKey: ['stats', 'dashboard'], queryFn: statsService.dashboard });
  const s = q.data;
  const statusData = s ? Object.entries(s.byStatus).map(([name, value]) => ({ name, value })) : [];

  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(' ')[0]}`} description={user.role === 'admin' ? 'Platform overview and activity.' : 'Request activity across the platform.'} action={<RoleBadge role={user.role} />} />
      {q.isError && <ErrorState message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Total donors / users" value={(s?.totalUsers ?? 0).toLocaleString()} loading={q.isLoading} />
        <StatCard icon={CircleDollarSign} label="Total funding (verified)" value={formatMoney(s?.totalFunding ?? 0, s?.currency)} loading={q.isLoading} />
        <StatCard icon={ClipboardList} label="Blood donation requests" value={(s?.totalRequests ?? 0).toLocaleString()} loading={q.isLoading} />
      </div>
      {s && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Requests by blood group</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={s.byBloodGroup}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="group" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" name="Requests" fill="#a50f33" radius={[6, 6, 0, 0]} /></BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Requests by status</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {statusData.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
                  </Pie>
                  <Tooltip /><Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Last six months</CardTitle></CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={s.monthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" />
                  <YAxis yAxisId="l" allowDecimals={false} /><YAxis yAxisId="r" orientation="right" />
                  <Tooltip /><Legend />
                  <Line yAxisId="l" type="monotone" dataKey="requests" name="Requests" stroke="#a50f33" strokeWidth={2} />
                  <Line yAxisId="r" type="monotone" dataKey="funding" name={`Funding (${s.currency})`} stroke="#0ea5e9" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link href="/dashboard/all-blood-donation-request">Manage all requests <ArrowRight className="h-4 w-4" /></Link></Button>
        {user.role === 'admin' && <Button asChild variant="outline"><Link href="/dashboard/all-users">Manage users</Link></Button>}
      </div>
    </>
  );
}

function DonorDashboard({ user }: { user: User }) {
  const recent = useQuery({ queryKey: ['donations', 'mine', 'recent'], queryFn: () => donationService.listMine({ page: 1, limit: 3 }) });
  const mine = useQuery({ queryKey: ['stats', 'me'], queryFn: statsService.mine });
  const items = recent.data?.data ?? [];

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(' ')[0]}`} description="Here is what is happening with your donation requests." action={<Button asChild><Link href="/dashboard/create-donation-request">New request</Link></Button>} />
      <Card className="mb-6">
        <CardContent className="flex flex-wrap items-center gap-x-8 gap-y-3 p-5 text-sm">
          <BloodBadge group={user.bloodGroup} />
          <span><span className="text-muted-foreground">Name </span><b>{user.name}</b></span>
          <span><span className="text-muted-foreground">Email </span><b>{user.email}</b></span>
          <span className="flex items-center gap-1"><MapPin className="h-4 w-4 text-brand-700" />{user.upazila}, {user.district}</span>
        </CardContent>
      </Card>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(['pending', 'inprogress', 'done', 'canceled'] as const).map((k) => (
          <Card key={k}><CardContent className="p-4">
            <p className="text-xs capitalize text-muted-foreground">{k === 'inprogress' ? 'In progress' : k}</p>
            {mine.isLoading ? <Skeleton className="mt-1 h-7 w-10" /> : <p className="text-2xl font-semibold">{mine.data?.byStatus[k] ?? 0}</p>}
          </CardContent></Card>
        ))}
      </div>
      <h2 className="mb-3 font-sans text-lg font-semibold">Your three most recent requests</h2>
      {recent.isLoading ? <TableSkeleton rows={3} /> : recent.isError ? <ErrorState message={getErrorMessage(recent.error)} onRetry={() => recent.refetch()} /> : items.length === 0 ? (
        <EmptyState title="You have not made any requests yet" description="When you or your family need blood, create a request and donors will be able to respond." action={<Button asChild><Link href="/dashboard/create-donation-request"><Droplets className="h-4 w-4" /> Create a request</Link></Button>} />
      ) : (
        <>
          <RequestTable requests={items} user={user} />
          <Button asChild variant="soft" className="mt-4"><Link href="/dashboard/my-donation-requests">View my all requests <ArrowRight className="h-4 w-4" /></Link></Button>
        </>
      )}
    </>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === 'donor' ? <DonorDashboard user={user} /> : <StaffDashboard user={user} />;
}
