'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CircleDollarSign, FilePlus2, HeartHandshake, LayoutDashboard, ListChecks, LogOut, Users, UserCircle, ClipboardList } from 'lucide-react';
import { Logo } from '@/components/logo';
import { Avatar } from '@/components/avatar';
import { RoleBadge } from '@/components/status-badge';
import { useAuth } from '@/contexts/auth-context';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

interface Item { href: string; label: string; icon: typeof LayoutDashboard; roles: Role[] }

const items: Item[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'volunteer', 'donor'] },
  { href: '/dashboard/profile', label: 'Profile', icon: UserCircle, roles: ['admin', 'volunteer', 'donor'] },
  { href: '/dashboard/my-donation-requests', label: 'My Donation Requests', icon: ListChecks, roles: ['admin', 'donor'] },
  { href: '/dashboard/create-donation-request', label: 'Create Donation Request', icon: FilePlus2, roles: ['admin', 'donor'] },
  { href: '/dashboard/all-users', label: 'All Users', icon: Users, roles: ['admin'] },
  { href: '/dashboard/all-blood-donation-request', label: 'All Blood Donation Requests', icon: ClipboardList, roles: ['admin', 'volunteer'] },
  { href: '/dashboard/funding', label: 'Funding', icon: CircleDollarSign, roles: ['admin', 'volunteer', 'donor'] },
];

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <div className="flex h-full flex-col bg-brand-950 text-brand-100">
      <div className="px-5 py-5"><Logo light /></div>
      <div className="mx-3 mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
        <Avatar name={user.name} src={user.image} className="h-10 w-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <RoleBadge role={user.role} />
        </div>
      </div>
      <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto px-3">
        {items.filter((i) => i.roles.includes(user.role)).map((i) => {
          const active = pathname === i.href;
          return (
            <Link
              key={i.href}
              href={i.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors', active ? 'bg-white text-brand-900' : 'hover:bg-white/10 hover:text-white')}
            >
              <i.icon className="h-4 w-4 shrink-0" />
              {i.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10"><HeartHandshake className="h-4 w-4" /> Public site</Link>
        <button onClick={() => void logout()} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/10"><LogOut className="h-4 w-4" /> Log out</button>
      </div>
    </div>
  );
}
