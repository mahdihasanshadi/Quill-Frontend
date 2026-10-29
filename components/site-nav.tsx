'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe2, LayoutGrid, Plus, Trophy } from 'lucide-react';

import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/', label: 'Gallery', Icon: LayoutGrid },
  { href: '/leaderboard', label: 'Leaderboard', Icon: Trophy },
  { href: '/atlas', label: 'My atlas', Icon: Globe2 },
];

/**
 * One row at every width.
 *
 * On a phone the three nav pills and the labelled CTA pushed this to three stacked rows and ate
 * a fifth of the screen, so below `sm` the nav becomes icons and the CTA loses its label — the
 * bar keeps its height, and the content starts where it should.
 */
export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-ink/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 sm:gap-5 sm:px-10">
        <Link
          href="/"
          className="shrink-0 text-[19px] font-extrabold tracking-[-0.04em] sm:text-[22px]"
        >
          Quill<span className="text-clay">.</span>
        </Link>

        <nav aria-label="Main" className="flex min-w-0 gap-1 sm:gap-1.5">
          {LINKS.map(({ href, label, Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                aria-label={label}
                title={label}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border transition-colors',
                  // icon-only square below sm, label from sm up
                  'size-10 justify-center sm:size-auto sm:px-3.5 sm:py-1.5',
                  'text-[13px] font-medium',
                  active
                    ? 'border-transparent bg-white/10 text-bone'
                    : 'border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-bone',
                )}
              >
                <Icon className="size-4 shrink-0 sm:hidden" aria-hidden />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        <Link
          href="/builder"
          aria-label="Start a new trip"
          className="inline-flex size-10 shrink-0 items-center justify-center gap-2 rounded-full bg-clay font-semibold text-ink shadow-[0_8px_24px_-8px_rgba(226,103,74,0.8)] transition-colors hover:bg-clay-bright sm:size-auto sm:min-h-11 sm:rounded-xl sm:px-5 sm:text-[15px]"
        >
          <Plus className="size-4 shrink-0" aria-hidden />
          <span className="hidden sm:inline">New trip</span>
        </Link>

        <Link
          href="/atlas"
          aria-label="Your profile"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber to-clay font-bold text-ink"
        >
          N
        </Link>
      </div>
    </header>
  );
}
