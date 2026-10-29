'use client';

import { useSyncExternalStore } from 'react';

/**
 * Votes cast in this browser session.
 *
 * Deliberately a module-level store rather than React context: the grid, the swipe deck and
 * the leaderboard all read it, they are not nested under one provider, and a vote cast in one
 * must be visible in the others immediately. When the backend's `votes` table is wired up this
 * becomes the optimistic layer in front of it — the shape (one direction per trip, 0 meaning
 * withdrawn) already matches the column.
 */
type Direction = 1 | -1 | 0;

const votes = new Map<string, Direction>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** One frozen snapshot per change, so useSyncExternalStore can compare by identity. */
let snapshot: ReadonlyMap<string, Direction> = new Map();
function takeSnapshot() {
  return snapshot;
}

function setVote(tripId: string, direction: Direction) {
  if (direction === 0) votes.delete(tripId);
  else votes.set(tripId, direction);
  snapshot = new Map(votes);
  emit();
}

export function useVotes() {
  const current = useSyncExternalStore(subscribe, takeSnapshot, takeSnapshot);

  return {
    voteFor: (tripId: string): Direction => current.get(tripId) ?? 0,
    /** Casting the same direction twice withdraws it, the way a toggled like does. */
    cast: (tripId: string, direction: 1 | -1) =>
      setVote(tripId, (current.get(tripId) ?? 0) === direction ? 0 : direction),
    /** Used by the swipe deck, where a judgement is never a toggle. */
    set: (tripId: string, direction: Direction) => setVote(tripId, direction),
    all: current,
  };
}
