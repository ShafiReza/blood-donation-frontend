import Link from 'next/link';
import { Logo } from '@/components/logo';
import { APP_NAME } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="container grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-brand-200">
            {APP_NAME} connects people who need blood with people who can give it, and funds the volunteers who make those connections happen.
          </p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/donation-requests">Donation requests</Link></li>
            <li><Link className="hover:text-white" href="/search">Search donors</Link></li>
            <li><Link className="hover:text-white" href="/register">Become a donor</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold text-white">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li>support@lifeflow.org</li>
            <li>+880 1700-000000</li>
            <li>Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-brand-300">
        © {new Date().getFullYear()} {APP_NAME}. Blood donation information here is educational and not a substitute for medical advice.
      </div>
    </footer>
  );
}
