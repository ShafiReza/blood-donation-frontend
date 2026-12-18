import { Logo } from '@/components/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-950 p-10 text-white lg:flex">
        <div aria-hidden className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-brand-700/40 blur-3xl" />
        <Logo light />
        <div className="relative">
          <p className="font-display text-4xl font-semibold leading-tight text-balance">One donation. Up to three lives.</p>
          <p className="mt-4 max-w-md text-brand-200">Create your donor profile once. When a family nearby needs your blood group, you will be the first they can find.</p>
        </div>
        <p className="relative text-xs text-brand-300">Blood donation is safe for most healthy adults. Always follow your clinic’s guidance.</p>
      </aside>
      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-lg">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {children}
        </div>
      </main>
    </div>
  );
}
