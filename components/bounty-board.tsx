'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Plus, TrendingUp } from 'lucide-react';

import { COUNTRIES } from '@/lib/countries';
import { countriesVisited, TRIPS } from '@/lib/trips';
import { cn } from '@/lib/utils';

type Bounty = {
  id: string;
  place: string;
  countryCode: string;
  note: string;
  wants: number;
  askedBy: string;
  claimed?: { by: string; slug: string };
};

const SEED: Bounty[] = [
  { id: 'b1', place: 'Georgia', countryCode: 'GE', note: 'Tbilisi to Svaneti overland, with the marshrutka timings written down properly.', wants: 184, askedBy: 'Priya' },
  { id: 'b2', place: 'Kyrgyzstan', countryCode: 'KG', note: 'Song-Kul on horseback — is it worth doing without a guide?', wants: 147, askedBy: 'Tomás' },
  { id: 'b3', place: 'Oman', countryCode: 'OM', note: 'Wadi camping with a normal car, not a 4x4.', wants: 121, askedBy: 'Hana' },
  { id: 'b4', place: 'Namibia', countryCode: 'NA', note: 'Self-drive Sossusvlei with kids under ten.', wants: 96, askedBy: 'Daniel' },
  { id: 'b5', place: 'Laos', countryCode: 'LA', note: 'The slow boat down the Mekong — two days, where to break it.', wants: 88, askedBy: 'Marte' },
  { id: 'b6', place: 'Peru', countryCode: 'PE', note: 'Anything that is not the Inca Trail.', wants: 203, askedBy: 'Sofía', claimed: { by: 'Mei Watanabe', slug: 'night-buses-and-konbini' } },
];

/**
 * The wanted board.
 *
 * This exists to fix the cold-start problem from the other direction. Every gallery starts with
 * holes in it, and a hole is invisible — nobody opens a travel site and notices that Georgia is
 * missing. Listing the gaps as claimable requests turns absence into a visible, winnable target,
 * and tells writers exactly what an audience is already waiting to read.
 */
export function BountyBoard() {
  const [bounties, setBounties] = useState<Bounty[]>(SEED);
  const [wanted, setWanted] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [place, setPlace] = useState('');
  const [note, setNote] = useState('');

  const covered = useMemo(() => new Set(countriesVisited(TRIPS)), []);

  const toggleWant = (id: string) =>
    setWanted((w) => {
      const next = new Set(w);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const add = () => {
    const match = COUNTRIES.find((c) => c.name.toLowerCase() === place.trim().toLowerCase());
    if (!place.trim()) return;
    setBounties((b) => [
      {
        id: `b-${Date.now()}`,
        place: match?.name ?? place.trim(),
        countryCode: match?.code ?? '??',
        note: note.trim() || 'No detail given.',
        wants: 1,
        askedBy: 'You',
      },
      ...b,
    ]);
    setWanted((w) => new Set(w).add(`b-${Date.now()}`));
    setPlace('');
    setNote('');
    setAdding(false);
  };

  const sorted = [...bounties].sort(
    (a, b) => b.wants + (wanted.has(b.id) ? 1 : 0) - (a.wants + (wanted.has(a.id) ? 1 : 0)),
  );

  return (
    <main className="mx-auto max-w-4xl px-4 pb-24 sm:px-10">
      <header className="flex flex-wrap items-end gap-4 pb-6 pt-8 sm:pb-8 sm:pt-12">
        <div className="min-w-0 flex-[999_1_360px]">
          <p className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            Trips people are waiting for
          </p>
          <h1 className="text-[38px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[52px]">
            Wanted<span className="text-clay">.</span>
          </h1>
          <p className="mt-3 max-w-xl text-[16px] text-neutral-400">
            Nobody has written these up yet. Claim one, publish it, and it is yours — with an
            audience that asked for it before you started.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAdding((a) => !a)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-clay px-5 text-[15px] font-semibold text-ink hover:bg-clay-bright"
        >
          <Plus className="size-4" aria-hidden />
          Request a trip
        </button>
      </header>

      {adding && (
        <div className="mb-6 rounded-[20px] border border-white/10 bg-surface p-5 lift">
          <label className="block">
            <span className="mb-1.5 block text-[12px] text-neutral-400">Where?</span>
            <input
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              list="bounty-countries"
              placeholder="Country or region"
              className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-[15px] outline-none placeholder:text-neutral-600 focus:border-white/30"
            />
            <datalist id="bounty-countries">
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.name} />
              ))}
            </datalist>
          </label>

          <label className="mt-3 block">
            <span className="mb-1.5 block text-[12px] text-neutral-400">
              What do you actually want to know?
            </span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="The more specific, the more likely someone writes it."
              className="w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-[15px] outline-none placeholder:text-neutral-600 focus:border-white/30"
            />
          </label>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-white/14 text-[14px] hover:bg-white/7"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={add}
              disabled={!place.trim()}
              className="inline-flex min-h-11 flex-[1.4] items-center justify-center rounded-xl bg-bone text-[14px] font-semibold text-ink disabled:bg-white/10 disabled:text-neutral-500"
            >
              Post request
            </button>
          </div>
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {sorted.map((b) => {
          const iWant = wanted.has(b.id);
          const count = b.wants + (iWant ? 1 : 0);
          const gap = !covered.has(b.countryCode);

          return (
            <li
              key={b.id}
              className="flex flex-wrap items-start gap-4 rounded-[20px] border border-white/10 bg-surface p-4 lift sm:p-5"
            >
              <div className="min-w-0 flex-[999_1_280px]">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <h2 className="text-[19px] font-bold tracking-[-0.02em]">{b.place}</h2>
                  {gap && !b.claimed && (
                    <span className="rounded-full border border-clay/40 bg-clay/12 px-2.5 py-1 text-[11px] font-semibold text-clay">
                      Nobody has posted here
                    </span>
                  )}
                  {b.claimed && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-teal/12 px-2.5 py-1 text-[11px] font-semibold text-teal">
                      <Check className="size-3" aria-hidden />
                      Claimed
                    </span>
                  )}
                </div>

                <p className="text-[15px] leading-relaxed text-neutral-300">{b.note}</p>
                <p className="mt-2 text-[13px] text-faint">
                  asked by {b.askedBy}
                  {b.claimed && (
                    <>
                      {' · written by '}
                      <Link
                        href={`/trip/${b.claimed.slug}`}
                        className="text-neutral-300 underline-offset-4 hover:underline"
                      >
                        {b.claimed.by}
                      </Link>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWant(b.id)}
                  aria-pressed={iWant}
                  className={cn(
                    'inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-[14px] font-semibold tabular-nums transition-colors',
                    iWant
                      ? 'border-transparent bg-amber text-ink'
                      : 'border-white/14 text-neutral-200 hover:bg-white/7',
                  )}
                >
                  <TrendingUp className="size-4" aria-hidden />
                  {count}
                </button>

                {!b.claimed && (
                  <Link
                    href="/builder"
                    className="inline-flex min-h-11 items-center rounded-xl bg-bone px-4 text-[14px] font-semibold text-ink hover:bg-neutral-200"
                  >
                    Claim it
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
