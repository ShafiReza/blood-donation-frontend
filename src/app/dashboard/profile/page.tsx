'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ImagePlus, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/input';
import { Avatar } from '@/components/avatar';
import { LocationSelect } from '@/components/location-select';
import { BloodBadge, RoleBadge } from '@/components/status-badge';
import { PageHeader } from '@/components/states';
import { useAuth } from '@/contexts/auth-context';
import { uploadService, userService } from '@/services';
import { profileSchema, type ProfileValues } from '@/schemas';
import { BLOOD_GROUPS } from '@/lib/constants';
import { getErrorMessage } from '@/lib/utils';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    if (user) reset({ name: user.name, bloodGroup: user.bloodGroup as ProfileValues['bloodGroup'], district: user.district, upazila: user.upazila });
  }, [user, reset]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  if (!user) return null;

  function pick(f?: File) {
    if (!f) return;
    if (!TYPES.includes(f.type)) return void toast.error('Choose a JPEG, PNG, WebP or GIF image');
    if (f.size > 2 * 1024 * 1024) return void toast.error('Image must be 2 MB or smaller');
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  const onSubmit = async (v: ProfileValues) => {
    try {
      const image = file ? await uploadService.avatar(file) : undefined;
      const updated = await userService.updateMe({ ...v, ...(image ? { image } : {}) });
      setUser(updated);
      setFile(null);
      setPreview(null);
      setEditing(false);
      toast.success('Profile updated');
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <>
      <PageHeader title="My profile" action={!editing && <Button variant="outline" onClick={() => setEditing(true)}><Pencil className="h-4 w-4" /> Edit profile</Button>} />
      <Card className="max-w-3xl">
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-4">
            <Avatar name={user.name} src={preview ?? user.image} className="h-20 w-20 text-xl" />
            <div>
              <p className="text-xl font-semibold">{user.name}</p>
              <div className="mt-1 flex items-center gap-2"><RoleBadge role={user.role} /><BloodBadge group={user.bloodGroup} /></div>
              {editing && (
                <>
                  <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => fileRef.current?.click()}><ImagePlus className="h-4 w-4" /> Change photo</Button>
                  <input ref={fileRef} type="file" accept={TYPES.join(',')} className="sr-only" aria-label="Profile photo" onChange={(e) => pick(e.target.files?.[0])} />
                </>
              )}
            </div>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
            <Field label="Name" error={errors.name?.message} htmlFor="p-name"><Input id="p-name" disabled={!editing} {...register('name')} aria-invalid={!!errors.name} /></Field>
            <Field label="Email" hint="Email cannot be changed" htmlFor="p-email"><Input id="p-email" value={user.email} readOnly disabled /></Field>
            <Field label="Blood group" error={errors.bloodGroup?.message} htmlFor="p-bg">
              <Select id="p-bg" disabled={!editing} {...register('bloodGroup')}>{BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}</Select>
            </Field>
            <div className="hidden sm:block" />
            {editing ? (
              <LocationSelect idPrefix="prof" district={watch('district') ?? ''} upazila={watch('upazila') ?? ''}
                onChange={(d, u) => { setValue('district', d, { shouldValidate: true }); setValue('upazila', u, { shouldValidate: true }); }}
                errors={{ district: errors.district?.message, upazila: errors.upazila?.message }} />
            ) : (
              <>
                <Field label="District" htmlFor="p-d"><Input id="p-d" value={user.district} disabled readOnly /></Field>
                <Field label="Upazila" htmlFor="p-u"><Input id="p-u" value={user.upazila} disabled readOnly /></Field>
              </>
            )}
            {editing && (
              <div className="flex gap-3 sm:col-span-2">
                <Button type="submit" loading={isSubmitting}>Save changes</Button>
                <Button type="button" variant="outline" onClick={() => { setEditing(false); setFile(null); setPreview(null); reset(); }}>Cancel</Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </>
  );
}
