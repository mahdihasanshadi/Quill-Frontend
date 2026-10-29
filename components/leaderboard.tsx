'use client';

import Link from 'next/link';
import { useState } from 'react';

import { VoteBar } from '@/components/vote-bar';
import { useVotes } from '@/lib/use-votes';
import { cn } from '@/lib/utils';
import { COUNTRY_NAMES, type Trip } from '@/lib/trips';

const RANGES = [
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'all', label: 'All time' },
] as const;

/**
 * Ranked by score — upvotes minus downvotes — including votes cast in this session, so a trip
 * you just loved in the judge view visibly moves. That is the whole point of ranking off the
 * same number the swipe writes.
 */
export function Leaderboard({ trips }: { trips: Trip[] }) {
  const [range, setRange] = useState<(typeof RANGES)[number]['id']>('week');
  const { all } = useVotes();

  const ranked = [...trips]
    .map((t) => ({ trip: t, score: t.upvotes - t.downvotes + (all.get(t.id) ?? 0) }))
    .sort((a, b) => b.score - a.score);

  const [first, second, third] = ranked;
  const rest = ranked.slice(3);

  type Entry = { trip: Trip; score: number };
  const podium = (
    [
      { entry: second, place: 2, height: 'h-32', tone: 'from-neutral-500/40' },
      { entry: first, place: 1, height: 'h-44', tone: 'from-amber/50' },
      { entry: third, place: 3, height: 'h-24', tone: 'from-clay/40' },
    ] as { entry: Entry | undefined; place: number; height: string; tone: string }[]
  ).filter((p): p is { entry: Entry; place: number; height: string; tone: string } =>
    Boolean(p.entry),
  );

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-10">
      <section className="flex flex-wrap items-end gap-4 pb-6 pt-8 sm:gap-5 sm:pb-8 sm:pt-12">
        <div className="min-w-0 flex-[999_1_420px]">
          <p className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            Ranked by what everybody loved
          </p>
          <h1 className="text-[38px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[52px]">
            Leaderboard<span className="text-clay">.</span>
          </h1>
        </div>

        <div
          role="group"
          aria-label="Time range"
          className="inline-flex gap-0.5 rounded-full border border-white/10 bg-white/5 p-1"
        >
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              aria-pressed={range === r.id}
              className={cn(
                'rounded-full px-4 py-2 text-[13px] font-semibold transition-colors',
                range === r.id ? 'bg-bone text-ink' : 'text-neutral-300 hover:text-bone',
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </section>

      {/* podium */}
      <div className="mb-8 grid grid-cols-3 items-end gap-2 sm:mb-10 sm:gap-4">
        {podium.map(({ entry, place, height, tone }) => (
          <Link
            key={entry.trip.id}
            href={`/trip/${entry.trip.slug}`}
            className="group flex flex-col items-center"
          >
            <div className="dither relative mb-3 aspect-square w-full max-w-[190px] overflow-hidden rounded-[18px] border border-white/10">
              <img
                src={entry.trip.image}
                alt=""
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-2.5 top-2.5 inline-flex size-8 items-center justify-center rounded-full bg-ink/75 text-sm font-extrabold backdrop-blur-sm">
                {place}
              </span>
            </div>

            <p className="line-clamp-2 text-center text-[12px] font-semibold leading-tight sm:text-[15px]">
              {entry.trip.title}
            </p>
            <p className="mt-1 hidden text-[13px] text-faint sm:block">{entry.trip.author.name}</p>

            <div
              className={cn(
                'mt-2 flex w-full items-start justify-center rounded-t-[14px] border-x border-t border-white/10 bg-gradient-to-b to-transparent pt-2 sm:mt-3 sm:pt-3',
                height,
                tone,
              )}
            >
              <span className="text-[17px] font-extrabold tabular-nums sm:text-[22px]">{entry.score}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* the rest */}
      <ol className="flex flex-col gap-3">
        {rest.map((entry, i) => (
          <li
            key={entry.trip.id}
            className="flex flex-wrap items-center gap-3 rounded-[18px] border border-white/10 bg-surface p-3 lift sm:gap-4 sm:pr-5"
          >
            <span className="w-8 text-center text-[17px] font-extrabold tabular-nums text-faint">
              {i + 4}
            </span>

            <div className="dither relative size-16 shrink-0 overflow-hidden rounded-[12px]">
              <img src={entry.trip.image} alt="" className="size-full object-cover" />
            </div>

            <div className="min-w-0 flex-[999_1_240px]">
              <h2 className="truncate text-[17px] font-semibold tracking-[-0.015em]">
                <Link href={`/trip/${entry.trip.slug}`} className="hover:text-clay">
                  {entry.trip.title}
                </Link>
              </h2>
              <p className="mt-0.5 text-[13px] text-faint">
                {entry.trip.author.name} · {COUNTRY_NAMES[entry.trip.countryCode] ?? entry.trip.countryCode} ·{' '}
                {entry.trip.days} days
              </p>
            </div>

            <VoteBar
              tripId={entry.trip.id}
              upvotes={entry.trip.upvotes}
              downvotes={entry.trip.downvotes}
            />
          </li>
        ))}
      </ol>
    </main>
  );
}
