'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { LocationSelect } from '@/components/location-select';
import { donationSchema, type DonationValues } from '@/schemas';
import { BLOOD_GROUPS } from '@/lib/constants';
import type { User } from '@/types';

interface Props {
  user: User;
  /** Requester shown read-only; for admin edits this is the original requester. */
  requesterName: string;
  requesterEmail: string;
  defaultValues?: Partial<DonationValues>;
  submitLabel: string;
  onSubmit: (values: DonationValues) => Promise<void>;
}

export function DonationForm({ requesterName, requesterEmail, defaultValues, submitLabel, onSubmit }: Props) {
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<DonationValues>({
    resolver: zodResolver(donationSchema),
    defaultValues: { recipientDistrict: '', recipientUpazila: '', bloodGroup: undefined, ...defaultValues },
  });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-2xl border bg-white p-5 shadow-soft sm:p-7" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Requester name" htmlFor="rn"><Input id="rn" value={requesterName} readOnly disabled /></Field>
        <Field label="Requester email" htmlFor="re"><Input id="re" value={requesterEmail} readOnly disabled /></Field>
        <Field label="Recipient name" error={errors.recipientName?.message} htmlFor="recipient"><Input id="recipient" {...register('recipientName')} aria-invalid={!!errors.recipientName} /></Field>
        <Field label="Blood group" error={errors.bloodGroup?.message} htmlFor="bg">
          <Select id="bg" defaultValue={defaultValues?.bloodGroup ?? ''} {...register('bloodGroup')} aria-invalid={!!errors.bloodGroup}>
            <option value="" disabled>Select blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </Select>
        </Field>
        <LocationSelect
          idPrefix="rec"
          districtLabel="Recipient district"
          upazilaLabel="Recipient upazila"
          district={watch('recipientDistrict')}
          upazila={watch('recipientUpazila')}
          onChange={(d, u) => { setValue('recipientDistrict', d, { shouldValidate: !!errors.recipientDistrict }); setValue('recipientUpazila', u, { shouldValidate: !!errors.recipientUpazila }); }}
          errors={{ district: errors.recipientDistrict?.message, upazila: errors.recipientUpazila?.message }}
        />
        <Field label="Hospital name" error={errors.hospitalName?.message} htmlFor="hospital"><Input id="hospital" {...register('hospitalName')} aria-invalid={!!errors.hospitalName} /></Field>
        <Field label="Full address" error={errors.fullAddress?.message} htmlFor="addr"><Input id="addr" {...register('fullAddress')} aria-invalid={!!errors.fullAddress} /></Field>
        <Field label="Donation date" error={errors.donationDate?.message} htmlFor="date"><Input id="date" type="date" min={today} {...register('donationDate')} aria-invalid={!!errors.donationDate} /></Field>
        <Field label="Donation time" error={errors.donationTime?.message} htmlFor="time"><Input id="time" type="time" {...register('donationTime')} aria-invalid={!!errors.donationTime} /></Field>
      </div>
      <Field label="Request message" error={errors.requestMessage?.message} htmlFor="msg" hint="Explain why blood is needed and how donors can reach the attendant.">
        <Textarea id="msg" rows={5} {...register('requestMessage')} aria-invalid={!!errors.requestMessage} />
      </Field>
      <Button type="submit" size="lg" loading={isSubmitting}>{submitLabel}</Button>
    </form>
  );
}
