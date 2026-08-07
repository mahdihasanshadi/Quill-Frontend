import type { Metadata } from 'next';
import { Inter, Source_Serif_4 } from 'next/font/google';
import { SessionProvider } from '@/src/features/auth/application/session-context';
import { QueryProvider } from '@/src/shared/presentation/providers/query-provider';
import { SiteHeader } from '@/src/shared/presentation/layout/site-header';
import './globals.css';

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const serif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Quill',
  description: 'A place to write and read.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${serif.variable}`}>
        <QueryProvider>
          <SessionProvider>
            <SiteHeader />
            {children}
          </SessionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
