'use client';

import { ChevronDown, ChevronUp } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useVotes } from '@/lib/use-votes';

/**
 * Up/down vote with the score between them.
 *
 * The vote is held in a store shared by every screen, so judging a trip in the swipe view and
 * voting on it in the grid are the same act — the leaderboard reorders off the same number.
 */
export function VoteBar({
  tripId,
  upvotes,
  downvotes,
  size = 'sm',
}: {
  tripId: string;
  upvotes: number;
  downvotes: number;
  size?: 'sm' | 'lg';
}) {
  const { voteFor, cast } = useVotes();
  const v = voteFor(tripId);
  const score = upvotes - downvotes + v;

  const btn = (active: boolean, tone: 'up' | 'down') =>
    cn(
      'inline-flex items-center justify-center rounded-full transition-colors',
      size === 'lg' ? 'h-10 w-11' : 'h-[30px] w-[34px]',
      active
        ? tone === 'up'
          ? 'bg-teal text-ink'
          : 'bg-clay text-ink'
        : 'text-neutral-400 hover:text-bone',
    );

  return (
    <div
      className={cn(
        'flex items-center gap-0.5 rounded-full border border-white/10 bg-white/5',
        size === 'lg' ? 'p-1' : 'p-[3px]',
      )}
    >
      <button
        type="button"
        onClick={() => cast(tripId, 1)}
        aria-label="Upvote this trip"
        aria-pressed={v === 1}
        className={btn(v === 1, 'up')}
      >
        <ChevronUp className={size === 'lg' ? 'size-5' : 'size-4'} aria-hidden />
      </button>

      <strong
        className={cn(
          'text-center tabular-nums',
          size === 'lg' ? 'min-w-11 text-lg' : 'min-w-9 text-sm',
        )}
      >
        {score}
      </strong>

      <button
        type="button"
        onClick={() => cast(tripId, -1)}
        aria-label="Downvote this trip"
        aria-pressed={v === -1}
        className={btn(v === -1, 'down')}
      >
        <ChevronDown className={size === 'lg' ? 'size-5' : 'size-4'} aria-hidden />
      </button>
    </div>
  );
}
