'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/input';
import { LocationSelect } from '@/components/location-select';
import { Avatar } from '@/components/avatar';
import { useAuth } from '@/contexts/auth-context';
import { uploadService } from '@/services';
import { registerSchema, type RegisterValues } from '@/schemas';
import { BLOOD_GROUPS } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';

const MAX_BYTES = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading, register: registerUser } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { district: '', upazila: '', bloodGroup: undefined },
  });

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [loading, user, router]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function onPick(f?: File) {
    if (!f) return;
    if (!TYPES.includes(f.type)) return void toast.error('Choose a JPEG, PNG, WebP or GIF image');
    if (f.size > MAX_BYTES) return void toast.error('Image must be 2 MB or smaller');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  const onSubmit = async (v: RegisterValues) => {
    try {
      const image = file ? await uploadService.avatar(file) : undefined;
      await registerUser({ name: v.name, email: v.email, password: v.password, image, bloodGroup: v.bloodGroup, district: v.district, upazila: v.upazila });
      toast.success('Account created. Welcome to LifeFlow!');
      router.replace('/dashboard');
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not create your account'));
    }
  };

  return (
    <>
      <h1 className="text-3xl font-semibold text-brand-950">Join as a donor</h1>
      <p className="mt-2 text-sm text-muted-foreground">Already registered? <Link className="font-semibold text-primary underline" href="/login">Log in</Link></p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <div className="flex items-center gap-4">
          <Avatar name={watch('name') || 'You'} src={preview} className="h-16 w-16 text-lg" />
          <div>
            <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><ImagePlus className="h-4 w-4" /> {file ? 'Change photo' : 'Add a photo'}</Button>
            <p className="mt-1 text-xs text-muted-foreground">Optional. JPEG, PNG, WebP or GIF, up to 2 MB.</p>
            <input ref={fileRef} type="file" accept={TYPES.join(',')} className="sr-only" aria-label="Profile photo" onChange={(e) => onPick(e.target.files?.[0])} />
          </div>
        </div>
        <Field label="Full name" error={errors.name?.message} htmlFor="name"><Input id="name" autoComplete="name" {...register('name')} aria-invalid={!!errors.name} /></Field>
        <Field label="Email" error={errors.email?.message} htmlFor="email"><Input id="email" type="email" autoComplete="email" {...register('email')} aria-invalid={!!errors.email} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message} htmlFor="password" hint="At least 8 characters"><Input id="password" type="password" autoComplete="new-password" {...register('password')} aria-invalid={!!errors.password} /></Field>
          <Field label="Confirm password" error={errors.confirmPassword?.message} htmlFor="confirm"><Input id="confirm" type="password" autoComplete="new-password" {...register('confirmPassword')} aria-invalid={!!errors.confirmPassword} /></Field>
        </div>
        <Field label="Blood group" error={errors.bloodGroup?.message} htmlFor="bg">
          <Select id="bg" defaultValue="" {...register('bloodGroup')} aria-invalid={!!errors.bloodGroup}>
            <option value="" disabled>Select blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <LocationSelect
            idPrefix="reg"
            district={watch('district')}
            upazila={watch('upazila')}
            onChange={(d, u) => { setValue('district', d, { shouldValidate: !!errors.district }); setValue('upazila', u, { shouldValidate: !!errors.upazila }); }}
            errors={{ district: errors.district?.message, upazila: errors.upazila?.message }}
          />
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Create account</Button>
      </form>
    </>
  );
}
