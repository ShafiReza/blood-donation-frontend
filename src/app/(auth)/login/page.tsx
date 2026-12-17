'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { loginSchema, type LoginValues } from '@/schemas';
import { getErrorMessage } from '@/lib/utils';

const DEMO = [
  { label: 'Admin', email: 'admin@lifeflow.com', password: 'Admin@123456' },
  { label: 'Volunteer', email: 'volunteer@lifeflow.com', password: 'Volunteer@123456' },
  { label: 'Donor', email: 'donor@lifeflow.com', password: 'Donor@123456' },
];

function safeNext(raw: string | null) {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/dashboard';
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const { user, loading, login } = useAuth();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, router, next]);

  const onSubmit = async (v: LoginValues) => {
    try {
      await login(v.email, v.password);
      toast.success('Welcome back!');
      router.replace(next);
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not log you in'));
    }
  };

  return (
    <>
      <h1 className="text-3xl font-semibold text-brand-950">Log in to your account</h1>
      <p className="mt-2 text-sm text-muted-foreground">New here? <Link className="font-semibold text-primary underline" href="/register">Create a donor account</Link></p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <Field label="Email" error={errors.email?.message} htmlFor="email"><Input id="email" type="email" autoComplete="email" {...register('email')} aria-invalid={!!errors.email} /></Field>
        <Field label="Password" error={errors.password?.message} htmlFor="password">
          <div className="relative">
            <Input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className="pr-10" {...register('password')} aria-invalid={!!errors.password} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Log in</Button>
      </form>
      <div className="mt-8 rounded-xl border border-dashed border-brand-200 bg-brand-50/60 p-4">
        <p className="text-sm font-semibold text-brand-900">Demo accounts</p>
        <p className="text-xs text-muted-foreground">Available after running <code>npm run seed</code> on the backend (development only).</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEMO.map((d) => (
            <Button key={d.label} type="button" size="sm" variant="outline" onClick={() => { setValue('email', d.email); setValue('password', d.password); }}>Fill {d.label}</Button>
          ))}
        </div>
      </div>
    </>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
