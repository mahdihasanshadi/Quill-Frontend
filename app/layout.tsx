import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { SiteNav } from '@/components/site-nav';

import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: 'Quill — trip journals',
  description:
    'Build a trip journal out of real pieces — days, routes, galleries, hard-won tips — then show it off.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-ink text-bone antialiased">
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
