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
    /**
     * `suppressHydrationWarning` on these two elements only.
     *
     * Browser extensions write their own attributes onto <html> and <body> before React
     * hydrates — Grammarly adds `data-gr-ext-installed` and `data-new-gr-c-s-check-loaded`,
     * password managers and theme switchers do the same thing. The server markup cannot
     * possibly contain them, so React reports an attribute mismatch for a page that is
     * perfectly correct.
     *
     * This is the narrow, documented fix: it silences the warning for the attributes of these
     * two elements and nothing else. Children still hydrate normally, so a genuine mismatch
     * inside the app is still reported. Do not spread this onto app components to quieten a
     * warning — there it would be hiding a real bug.
     */
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="bg-ink text-bone antialiased" suppressHydrationWarning>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
