'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from 'motion/react';
import { ChevronDown, ChevronUp, Flag, Heart, MessageSquare, Share2, X } from 'lucide-react';

import { ReportDialog, type ReportReason } from '@/components/report-dialog';
import { useVotes } from '@/lib/use-votes';
import { cn } from '@/lib/utils';
import type { Trip } from '@/lib/trips';

/**
 * The reel: browsing and judging in one surface.
 *
 * They were two views doing the same job — one showed trips one at a time, the other asked you
 * to rate them one at a time. Merged, the gesture carries both meanings and the axis decides
 * which:
 *
 *   horizontal  → a verdict. Right loves it, left passes, both write the vote and advance.
 *   vertical    → just moving on. Next or previous trip, no opinion recorded.
 *
 * Dragging past the threshold commits; releasing short of it springs back, so a hesitant swipe
 * is never read as a vote. Buttons and arrow keys do everything the gestures do, because a
 * drag-only interface is unusable with a keyboard and hostile on a trackpad.
 */

const COMMIT_X = 110; // px before a horizontal drag counts as a verdict
const COMMIT_Y = 120;

type Verdict = 'loved' | 'passed' | null;

export function ReelView({ trips }: { trips: Trip[] }) {
  const [index, setIndex] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [tally, setTally] = useState({ loved: 0, passed: 0 });
  const [reporting, setReporting] = useState(false);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);
  const busy = useRef(false);

  const { set } = useVotes();

  const visible = trips.filter((t) => !hidden.has(t.id));
  const n = visible.length;
  const trip = visible[((index % n) + n) % n];
  const nextTrip = visible[((index + 1) % n + n) % n];

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // The card leans into the drag, and the verdict badges fade in as you commit.
  const rotate = useTransform(x, [-320, 0, 320], [-14, 0, 14]);
  const loveOpacity = useTransform(x, [30, COMMIT_X], [0, 1]);
  const passOpacity = useTransform(x, [-COMMIT_X, -30], [1, 0]);
  const nextScale = useTransform(x, [-320, 0, 320], [1, 0.94, 1]);
  const nextOpacity = useTransform(x, [-320, 0, 320], [1, 0.55, 1]);

  // Live hint text, so the gesture teaches itself the first time it is used.
  const [hint, setHint] = useState<Verdict>(null);
  useMotionValueEvent(x, 'change', (v) => {
    setHint(v > 40 ? 'loved' : v < -40 ? 'passed' : null);
  });

  const reset = useCallback(() => {
    x.set(0);
    y.set(0);
    busy.current = false;
  }, [x, y]);

  /** Fling the card out, record the vote, then bring the next one in. */
  const commit = useCallback(
    async (dir: 'left' | 'right') => {
      if (busy.current || !trip) return;
      busy.current = true;

      const loved = dir === 'right';
      set(trip.id, loved ? 1 : -1);
      setVerdict(loved ? 'loved' : 'passed');
      setTally((t) => ({
        loved: t.loved + (loved ? 1 : 0),
        passed: t.passed + (loved ? 0 : 1),
      }));

      await animate(x, loved ? 640 : -640, { type: 'spring', stiffness: 260, damping: 30 });
      setIndex((i) => i + 1);
      setVerdict(null);
      reset();
    },
    [reset, set, trip, x],
  );

  /** Move on without an opinion. */
  const step = useCallback(
    async (dir: -1 | 1) => {
      if (busy.current) return;
      busy.current = true;
      await animate(y, dir === 1 ? -520 : 520, { type: 'spring', stiffness: 300, damping: 34 });
      setIndex((i) => i + dir);
      reset();
    },
    [reset, y],
  );

  // Keyboard parity with the gestures.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (reporting) return;
      if (e.key === 'ArrowRight') void commit('right');
      if (e.key === 'ArrowLeft') void commit('left');
      if (e.key === 'ArrowDown') void step(1);
      if (e.key === 'ArrowUp') void step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commit, step, reporting]);

  const onReport = (reason: ReportReason) => {
    if (!trip) return;
    setHidden((h) => new Set(h).add(trip.id));
    setReporting(false);
    setToast('Thanks — that trip is hidden and a moderator will review it.');
    window.setTimeout(() => setToast(null), 4200);
    reset();
  };

  if (!trip) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-center">
        <div>
          <p className="text-[19px] font-semibold">That is everything for now.</p>
          <p className="mt-2 text-[15px] text-neutral-400">
            You have judged every trip in the gallery.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[460px]">
        {/* the next trip, visible behind — so the reel reads as a stack, not a slideshow */}
        {nextTrip && nextTrip.id !== trip.id && (
          <motion.div
            aria-hidden
            style={{ scale: nextScale, opacity: nextOpacity }}
            className="absolute inset-x-0 top-3 -z-10"
          >
            <Card trip={nextTrip} inert />
          </motion.div>
        )}

        <motion.div
          drag
          dragElastic={0.55}
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          style={{ x, y, rotate }}
          onDragEnd={(_, info) => {
            const { offset, velocity } = info;
            const horizontal = Math.abs(offset.x) > Math.abs(offset.y);

            if (horizontal && (Math.abs(offset.x) > COMMIT_X || Math.abs(velocity.x) > 600)) {
              void commit(offset.x > 0 ? 'right' : 'left');
              return;
            }
            if (!horizontal && (Math.abs(offset.y) > COMMIT_Y || Math.abs(velocity.y) > 600)) {
              void step(offset.y < 0 ? 1 : -1);
              return;
            }
            // short of the threshold — spring home, no verdict
            animate(x, 0, { type: 'spring', stiffness: 400, damping: 32 });
            animate(y, 0, { type: 'spring', stiffness: 400, damping: 32 });
          }}
          className="relative cursor-grab touch-none active:cursor-grabbing"
        >
          <Card trip={trip} />

          {/* verdict stamps, driven by the drag itself */}
          <motion.span
            style={{ opacity: loveOpacity }}
            className="pointer-events-none absolute left-6 top-6 rotate-[-12deg] rounded-xl border-4 border-teal bg-teal/15 px-4 py-1.5 text-[22px] font-extrabold tracking-[0.08em] text-teal backdrop-blur-sm"
          >
            LOVED
          </motion.span>
          <motion.span
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute right-6 top-6 rotate-[12deg] rounded-xl border-4 border-clay bg-clay/15 px-4 py-1.5 text-[22px] font-extrabold tracking-[0.08em] text-clay backdrop-blur-sm"
          >
            PASS
          </motion.span>
        </motion.div>
      </div>

      {/* ---------------------------------------------------- controls */}
      <div className="mt-4 flex items-center justify-center gap-2.5 sm:mt-5 sm:gap-3">
        <button
          type="button"
          onClick={() => void step(-1)}
          aria-label="Previous trip"
          className="inline-flex size-11 items-center justify-center rounded-full border border-white/12 text-neutral-300 hover:bg-white/7"
        >
          <ChevronUp className="size-5" aria-hidden />
        </button>

        <button
          type="button"
          onClick={() => void commit('left')}
          aria-label={`Pass on ${trip.title}`}
          className="inline-flex size-16 items-center justify-center rounded-full border border-clay/50 bg-clay/10 text-clay transition-colors hover:bg-clay/20"
        >
          <X className="size-6" aria-hidden />
        </button>

        <button
          type="button"
          onClick={() => setReporting(true)}
          aria-label={`Report ${trip.title}`}
          className="inline-flex size-11 items-center justify-center rounded-full border border-white/12 text-neutral-400 hover:bg-white/7 hover:text-bone"
        >
          <Flag className="size-4" aria-hidden />
        </button>

        <button
          type="button"
          onClick={() => void commit('right')}
          aria-label={`Love ${trip.title}`}
          className="inline-flex size-16 items-center justify-center rounded-full border border-teal/60 bg-teal/15 text-teal transition-colors hover:bg-teal/25"
        >
          <Heart className="size-7" aria-hidden />
        </button>

        <button
          type="button"
          onClick={() => void step(1)}
          aria-label="Next trip"
          className="inline-flex size-11 items-center justify-center rounded-full border border-white/12 text-neutral-300 hover:bg-white/7"
        >
          <ChevronDown className="size-5" aria-hidden />
        </button>
      </div>

      <p className="mt-3 h-5 text-center text-[13px] text-faint" aria-live="polite">
        {hint === 'loved'
          ? 'Release to love it'
          : hint === 'passed'
            ? 'Release to pass'
            : 'Swipe sideways to vote · up and down to browse'}
      </p>

      <div className="mt-3 flex items-center gap-4 text-[13px] text-neutral-400">
        <span>
          <strong className="text-teal">{tally.loved}</strong> loved
        </span>
        <span aria-hidden>·</span>
        <span>
          <strong className="text-clay">{tally.passed}</strong> passed
        </span>
        <span aria-hidden>·</span>
        <Link href="/leaderboard" className="underline-offset-4 hover:underline">
          Leaderboard
        </Link>
      </div>

      {reporting && (
        <ReportDialog
          tripTitle={trip.title}
          onClose={() => setReporting(false)}
          onSubmit={(reason) => onReport(reason)}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/14 bg-surface/95 px-5 py-3 text-[14px] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md"
        >
          {toast}
        </div>
      )}

      {verdict && <span className="sr-only" role="status">{verdict}</span>}
    </div>
  );
}

/* --------------------------------------------------------------- card */

function Card({ trip, inert }: { trip: Trip; inert?: boolean }) {
  return (
    <article
      className={cn(
        'overflow-hidden rounded-[22px] border border-white/10 bg-surface lift',
        inert && 'pointer-events-none',
      )}
    >
      <div
        className="dither relative h-[330px] sm:h-[440px]"
        style={{ background: trip.gradient }}
      >
        <img src={trip.image} alt="" className="size-full object-cover" draggable={false} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        <span className="absolute left-4 top-4 rounded-full border border-white/16 bg-ink/60 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
          {trip.countryCode} · {trip.region}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-bone px-3 py-1.5 text-xs font-semibold text-ink">
          {trip.days} days
        </span>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <h2 className="text-balance text-[25px] font-bold leading-[1.1] tracking-[-0.03em]">
            {trip.title}
          </h2>
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-neutral-300">
            {trip.blurb}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4">
        <span
          className="inline-flex size-7 items-center justify-center rounded-full text-[11px] font-bold text-ink"
          style={{ background: trip.sun }}
        >
          {trip.author.initial}
        </span>
        <span className="text-[14px]">{trip.author.name}</span>

        <div className="flex-1" />

        <span className="inline-flex items-center gap-1.5 text-[13px] text-neutral-400">
          <MessageSquare className="size-4" aria-hidden />
          {trip.comments}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[13px] text-teal">
          <Heart className="size-4" aria-hidden />
          {trip.upvotes - trip.downvotes}
        </span>

        {!inert && (
          <Link
            href={`/trip/${trip.slug}`}
            className="inline-flex min-h-9 items-center rounded-full border border-white/14 px-3.5 text-[13px] font-medium hover:bg-white/7"
          >
            Open
          </Link>
        )}
        {!inert && (
          <button
            type="button"
            aria-label={`Share ${trip.title}`}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/12 text-neutral-300 hover:bg-white/7"
          >
            <Share2 className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </article>
  );
}
