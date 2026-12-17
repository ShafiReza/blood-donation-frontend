'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AlertTriangle, Menu } from 'lucide-react';
import { SidebarContent } from '@/components/sidebar';
import { Logo } from '@/components/logo';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  // Auth is restored from the stored JWT / session cookie before this check runs,
  // so refreshing any private route keeps the user logged in.
  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen">
        <Skeleton className="hidden h-screen w-64 rounded-none lg:block" />
        <div className="flex-1 space-y-4 p-8"><Skeleton className="h-10 w-1/3" /><Skeleton className="h-64" /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-50/40">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block"><SidebarContent /></aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-brand-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%]"><SidebarContent onNavigate={() => setOpen(false)} /></aside>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-white/90 px-4 backdrop-blur lg:hidden">
          <button aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-muted"><Menu className="h-5 w-5" /></button>
          <Logo />
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          {user.status === 'blocked' && (
            <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-red-50 p-4 text-sm text-red-900">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <p>Your account is blocked. You can browse, but you cannot create donation requests, respond to requests or send funding. Contact <Link className="underline" href="/#contact">support</Link> if this is a mistake.</p>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
