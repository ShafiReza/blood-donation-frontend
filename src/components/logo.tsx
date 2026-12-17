import Link from 'next/link';
import { APP_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn('inline-flex items-center gap-2 font-display text-xl font-semibold', light ? 'text-white' : 'text-brand-900', className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill={light ? '#fff' : '#8a0f2e'} />
        <path d="M16 5c-3.6 5-7 8.6-7 13a7 7 0 0 0 14 0c0-4.4-3.4-8-7-13z" fill={light ? '#8a0f2e' : '#fff'} />
      </svg>
      {APP_NAME}
    </Link>
  );
}
