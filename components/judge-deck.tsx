'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, X, SkipForward } from 'lucide-react';

import { useVotes } from '@/lib/use-votes';
import type { Trip } from '@/lib/trips';

/**
 * Judge view: one trip at a time, loved or passed.
 *
 * The swipe is the same act as voting — love writes +1, pass writes -1, into the shared vote
 * store the grid and leaderboard read. It is a faster way to cast the vote, not a second,
 * parallel opinion that would have to be reconciled with the first.
 */
export function JudgeDeck({ trips }: { trips: Trip[] }) {
  const [cursor, setCursor] = useState(0);
  const [leaving, setLeaving] = useState<'up' | 'down' | null>(null);
  const [tally, setTally] = useState({ loved: 0, passed: 0 });
  const { set } = useVotes();

  const n = trips.length;
  const deck = [0, 1, 2]
    .map((o) => trips[(cursor + o) % n])
    .filter((t): t is Trip => Boolean(t));
  const top = deck[0];

  const judge = (dir: 'up' | 'down') => {
    if (!top) return;
    set(top.id, dir === 'up' ? 1 : -1);
    setLeaving(dir);
    setTally((t) => ({
      loved: t.loved + (dir === 'up' ? 1 : 0),
      passed: t.passed + (dir === 'down' ? 1 : 0),
    }));
    window.setTimeout(() => {
      setLeaving(null);
      setCursor((c) => (c + 1) % n);
    }, 280);
  };

  if (!deck.length) return null;

  return (
    <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-10">
      <div className="w-full flex-[0_1_440px]">
        <div className="relative h-[520px] sm:h-[560px]">
          {deck
            .map((trip, depth) => ({ trip, depth }))
            .reverse()
            .map(({ trip, depth }) => {
              const isTop = depth === 0;
              return (
                <AnimatePresence key={`${trip.id}-${cursor}`}>
                  <motion.article
                    initial={false}
                    animate={
                      isTop && leaving
                        ? {
                            x: leaving === 'up' ? 460 : -460,
                            rotate: leaving === 'up' ? 18 : -18,
                            opacity: 0,
                          }
                        : { x: 0, rotate: 0, opacity: isTop ? 1 : 0.45 - depth * 0.1, y: depth * 14, scale: 1 - depth * 0.05 }
                    }
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    style={{ zIndex: 10 - depth }}
                    className="absolute inset-x-0 overflow-hidden rounded-[20px] border border-white/10 bg-surface p-3 lift"
                  >
                    <div
                      className="dither relative h-[280px] overflow-hidden rounded-[16px] sm:h-[330px]"
                      style={{ background: trip.gradient }}
                    >
                      <img src={trip.image} alt="" className="size-full object-cover opacity-90" />
                      <span className="absolute left-4 top-4 rounded-full border border-white/16 bg-ink/60 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
                        {trip.countryCode} · {trip.region}
                      </span>

                      {isTop && leaving && (
                        <span
                          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-xl border-4 px-5 py-2 text-[26px] font-extrabold tracking-[0.08em] ${
                            leaving === 'up'
                              ? 'border-teal bg-teal/10 text-teal'
                              : 'border-clay bg-clay/10 text-clay'
                          }`}
                        >
                          {leaving === 'up' ? 'LOVED' : 'PASSED'}
                        </span>
                      )}
                    </div>

                    <div className="px-3 pb-2 pt-5">
                      <h2 className="text-[24px] font-bold leading-[1.1] tracking-[-0.03em]">
                        <Link href={`/trip/${trip.slug}`} className="hover:text-clay">
                          {trip.title}
                        </Link>
                      </h2>
                      <p className="mt-2.5 text-[15px] leading-relaxed text-neutral-400">{trip.blurb}</p>
                      <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                          {trip.days} days
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                          {trip.author.name}
                        </span>
                        <span className="rounded-full border border-teal/30 bg-teal/10 px-3 py-1.5 text-teal">
                          {trip.upvotes - trip.downvotes} up
                        </span>
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              );
            })}
        </div>

        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => judge('down')}
            aria-label={top ? `Pass on ${top.title}` : 'Pass'}
            className="inline-flex size-16 items-center justify-center rounded-full border border-clay/50 bg-white/4 text-clay transition-colors hover:bg-clay/15"
          >
            <X className="size-6" aria-hidden />
          </button>

          <button
            type="button"
            onClick={() => setCursor((c) => (c + 1) % n)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 text-[13px] text-neutral-300 hover:bg-white/10"
          >
            <SkipForward className="size-4" aria-hidden />
            Skip
          </button>

          <button
            type="button"
            onClick={() => judge('up')}
            aria-label={top ? `Love ${top.title}` : 'Love'}
            className="inline-flex size-16 items-center justify-center rounded-full border border-teal/60 bg-teal/15 text-teal transition-colors hover:bg-teal/25"
          >
            <Heart className="size-7" aria-hidden />
          </button>
        </div>
      </div>

      <aside className="w-full flex-[0_1_300px] rounded-[20px] border border-white/10 bg-surface p-5 lift sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">This session</p>
        <div className="mb-5 mt-3.5 flex items-baseline gap-2.5">
          <span className="text-[44px] font-extrabold tracking-[-0.04em]">
            {tally.loved + tally.passed}
          </span>
          <span className="text-[15px] text-neutral-400">trips judged</span>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between rounded-[14px] border border-teal/25 bg-teal/10 px-3.5 py-3">
            <span className="text-sm">Loved</span>
            <strong className="text-[17px] text-teal">{tally.loved}</strong>
          </div>
          <div className="flex items-center justify-between rounded-[14px] border border-clay/25 bg-clay/10 px-3.5 py-3">
            <span className="text-sm">Passed</span>
            <strong className="text-[17px] text-clay">{tally.passed}</strong>
          </div>
        </div>

        <p className="mt-5 text-[13px] leading-relaxed text-faint">
          Every love is an upvote and every pass is a downvote — the same score the leaderboard
          ranks on.
        </p>

        <Link
          href="/leaderboard"
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-white/14 text-[15px] font-semibold hover:bg-white/7"
        >
          See the leaderboard
        </Link>
      </aside>
    </div>
  );
}
