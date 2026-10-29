'use client';

import { useState } from 'react';
import { Grid2X2, GalleryHorizontal, Heart } from 'lucide-react';

import Carousel from '@/components/ui/carousel';
import { TripCard } from '@/components/trip-card';
import { JudgeDeck } from '@/components/judge-deck';
import { cn } from '@/lib/utils';
import { COUNTRY_NAMES, type Trip } from '@/lib/trips';

type View = 'grid' | 'reel' | 'judge';

const VIEWS: { id: View; label: string; blurb: string; Icon: typeof Grid2X2 }[] = [
  { id: 'grid', label: 'Grid', blurb: 'Everything, newest first', Icon: Grid2X2 },
  { id: 'reel', label: 'Reel', blurb: 'One at a time, full bleed', Icon: GalleryHorizontal },
  { id: 'judge', label: 'Judge', blurb: 'Love it or pass — your vote either way', Icon: Heart },
];

export function GalleryViews({ trips }: { trips: Trip[] }) {
  const [view, setView] = useState<View>('grid');
  const [country, setCountry] = useState('all');

  const current = VIEWS.find((v) => v.id === view)!;
  const shown = country === 'all' ? trips : trips.filter((t) => t.countryCode === country);

  const countries = ['all', ...Array.from(new Set(trips.map((t) => t.countryCode)))];

  return (
    <>
      <section className="flex flex-wrap items-end gap-4 pb-6 pt-8 sm:gap-5 sm:pb-7 sm:pt-12">
        <div className="min-w-0 flex-[999_1_420px]">
          <p className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            {current.blurb}
          </p>
          <h1 className="text-[38px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[52px]">
            Trip gallery<span className="text-clay">.</span>
          </h1>
        </div>

        <div
          role="group"
          aria-label="Choose a view"
          className="inline-flex gap-0.5 rounded-full border border-white/10 bg-white/5 p-1"
        >
          {VIEWS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              aria-pressed={view === id}
              className={cn(
                'inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors sm:px-4',
                view === id ? 'bg-bone text-ink' : 'text-neutral-300 hover:text-bone',
              )}
            >
              <Icon className="size-3.5" aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </section>

      {view === 'grid' && (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            {countries.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCountry(c)}
                aria-pressed={country === c}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-[13px] transition-colors',
                  country === c
                    ? 'border-transparent bg-clay font-semibold text-ink'
                    : 'border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10',
                )}
              >
                {c === 'all' ? 'Everywhere' : (COUNTRY_NAMES[c] ?? c)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        </>
      )}

      {view === 'reel' && (
        <div className="relative h-full w-full overflow-hidden py-4 sm:py-10">
          <Carousel
            slides={shown.map((t) => ({
              title: t.title,
              button: `${t.days} days · ${t.countryCode}`,
              src: t.image,
            }))}
          />
        </div>
      )}

      {view === 'judge' && <JudgeDeck trips={trips} />}
    </>
  );
}
