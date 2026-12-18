import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Fraunces({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

const name = process.env.NEXT_PUBLIC_APP_NAME ?? 'LifeFlow';

export const metadata: Metadata = {
  title: { default: `${name} – Blood Donation & Community Platform`, template: `%s | ${name}` },
  description: 'Find blood donors, post urgent donation requests and support the community with LifeFlow.',
  // Stops Chrome's auto-translate from rewriting React-managed text (which crashes DOM updates).
  other: { google: 'notranslate' },
};

export const viewport: Viewport = { themeColor: '#8a0f2e', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" translate="no" className={`${sans.variable} ${display.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
