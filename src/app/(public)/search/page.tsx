'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Mail, MapPin, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Select } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar } from '@/components/avatar';
import { BloodBadge } from '@/components/status-badge';
import { LocationSelect } from '@/components/location-select';
import { EmptyState, ErrorState, PageHeader } from '@/components/states';
import { Pagination } from '@/components/pagination';
import { userService } from '@/services';
import { BLOOD_GROUPS } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';

interface Criteria { bloodGroup: string; district: string; upazila: string }

export default function SearchDonorsPage() {
  const [form, setForm] = useState<Criteria>({ bloodGroup: '', district: '', upazila: '' });
  const [submitted, setSubmitted] = useState<Criteria | null>(null);
  const [page, setPage] = useState(1);

  const q = useQuery({
    queryKey: ['donors', submitted, page],
    queryFn: () => userService.searchDonors({ page, limit: 9, ...submitted! }),
    enabled: submitted !== null,
  });

  return (
    <div className="container py-12">
      <PageHeader title="Search blood donors" description="Find active donors by blood group and location." />
      <form
        className="grid gap-4 rounded-2xl border bg-white p-5 shadow-soft sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setSubmitted({ ...form });
        }}
      >
        <Field label="Blood group" htmlFor="s-bg">
          <Select id="s-bg" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
            <option value="">Any blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </Select>
        </Field>
        <LocationSelect optional idPrefix="s" district={form.district} upazila={form.upazila} onChange={(district, upazila) => setForm({ ...form, district, upazila })} />
        <Button type="submit" size="lg" className="sm:col-span-2 lg:col-span-1"><Search className="h-4 w-4" /> Search donors</Button>
      </form>

      <div className="mt-8">
        {submitted === null ? (
          <EmptyState title="Start with a search" description="Choose a blood group, a district, or both, then press “Search donors” to see matching people." />
        ) : q.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>
        ) : q.isError ? (
          <ErrorState message={getErrorMessage(q.error)} onRetry={() => q.refetch()} />
        ) : q.data!.data.length === 0 ? (
          <EmptyState title="No donors match that search" description="Try a different upazila or leave a field on “Any”." />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{q.data!.meta?.total} donor{q.data!.meta?.total === 1 ? '' : 's'} found</p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {q.data!.data.map((d) => (
                <li key={d.id} className="flex gap-4 rounded-xl border bg-white p-4 shadow-soft">
                  <Avatar name={d.name} src={d.image} className="h-14 w-14 text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2"><p className="truncate font-semibold">{d.name}</p><BloodBadge group={d.bloodGroup} /></div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{d.upazila}, {d.district}</p>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground"><Mail className="h-3.5 w-3.5" />{d.email}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Pagination page={page} totalPages={q.data!.meta?.totalPages ?? 1} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
