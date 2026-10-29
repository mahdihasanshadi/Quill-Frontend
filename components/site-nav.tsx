'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus } from 'lucide-react';

import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/', label: 'Gallery' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/atlas', label: 'My atlas' },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-6 py-3.5 sm:px-10">
        <Link href="/" className="text-[22px] font-extrabold tracking-[-0.04em]">
          Quill<span className="text-clay">.</span>
        </Link>

        <nav aria-label="Main" className="flex gap-1.5">
          {LINKS.map((l) => {
            const active = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors',
                  active
                    ? 'border-transparent bg-white/10 text-bone'
                    : 'border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-bone',
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        <Link
          href="/builder"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-clay px-5 text-[15px] font-semibold text-ink shadow-[0_8px_24px_-8px_rgba(226,103,74,0.8)] transition-colors hover:bg-clay-bright"
        >
          <Plus className="size-4" aria-hidden />
          New trip
        </Link>

        <Link
          href="/atlas"
          aria-label="Your profile"
          className="inline-flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-amber to-clay font-bold text-ink"
        >
          N
        </Link>
      </div>
    </header>
  );
}
