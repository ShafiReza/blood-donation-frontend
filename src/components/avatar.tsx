import { cn, initials } from '@/lib/utils';

export function Avatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={cn('h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-brand-100', className)} referrerPolicy="no-referrer" />;
  }
  return (
    <span aria-label={name} className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800', className)}>
      {initials(name) || '?'}
    </span>
  );
}
