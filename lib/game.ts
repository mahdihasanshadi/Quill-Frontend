'use client';

import { COUNTRIES, haversine, type Country } from '@/lib/countries';
import { TRIPS, type Trip, type TripLocation } from '@/lib/trips';

/* ------------------------------------------------------------------ dates */

/** YYYY-MM-DD in the player's own timezone — the puzzle turns over at their midnight. */
export function today(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

/** Deterministic hash, so every player gets the same puzzle without a server telling them. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/* ----------------------------------------------------------- the puzzle */

export type Puzzle = {
  date: string;
  number: number;
  round: number;
  trip: Trip;
  location: TripLocation;
};

const EPOCH = Date.UTC(2026, 0, 1);

/** Photographs in a day's session. */
export const ROUNDS = 5;

/**
 * Guesses per photograph.
 *
 * Three, not five. A session is now five rounds, and five guesses each would be twenty-five
 * country searches for one day's play — long enough that people quit mid-session, which is
 * worse than losing a round. Three keeps a round tense and the whole session near two minutes.
 */
export const MAX_GUESSES = 3;

export function dayNumber(date = today()): number {
  return Math.floor((new Date(`${date}T00:00:00Z`).getTime() - EPOCH) / 86_400_000) + 1;
}

/**
 * The day's five photographs.
 *
 * Seeded off the date so every player gets the same session without a server, and drawn
 * without replacement so the same place never appears twice in one sitting.
 */
export function puzzlesFor(date = today()): Puzzle[] {
  const pool = TRIPS.flatMap((trip) => trip.locations.map((location) => ({ trip, location })));
  const remaining = [...pool];
  const out: Puzzle[] = [];
  const number = dayNumber(date);

  for (let round = 0; round < Math.min(ROUNDS, pool.length); round++) {
    const idx = hash(`${date}:${round}`) % remaining.length;
    const pick = remaining.splice(idx, 1)[0]!;
    out.push({ date, number, round: round + 1, trip: pick.trip, location: pick.location });
  }
  return out;
}

/** Distance bands, used for both the on-screen hint and the shareable grid. */
export const BANDS = [
  { max: 250, square: '🟩', label: 'Within 250 km' },
  { max: 1000, square: '🟨', label: 'Within 1,000 km' },
  { max: 3000, square: '🟧', label: 'Within 3,000 km' },
  { max: Infinity, square: '⬜', label: 'Further than 3,000 km' },
] as const;

export const bandFor = (km: number) => BANDS.find((b) => km <= b.max)!;

export type Guess = {
  country: Country;
  km: number;
  bearing: number;
  correct: boolean;
};

export function makeGuess(puzzle: Puzzle, country: Country): Guess {
  const target = { lat: puzzle.location.lat, lng: puzzle.location.lng };
  return {
    country,
    km: haversine(country, target),
    bearing: 0, // filled by the component, which owns the arrow
    correct: country.code === puzzle.location.countryCode,
  };
}

export const searchCountries = (q: string): Country[] => {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  return COUNTRIES.filter((c) => c.name.toLowerCase().includes(needle)).slice(0, 6);
};

/**
 * The shareable result.
 *
 * Deliberately spoiler-free: squares and a guess count, never the place. A share that gives the
 * answer away is one nobody can post.
 */
export type RoundResult = { squares: string[]; won: boolean };

export function shareGrid(number: number, rounds: RoundResult[]): string {
  const solved = rounds.filter((r) => r.won).length;
  const rows = rounds
    .map((r) => r.squares.join('') + '⬛'.repeat(Math.max(0, MAX_GUESSES - r.squares.length)))
    .join('\n');
  return `Quill · Where in the world? #${number}\n${solved}/${rounds.length} found\n\n${rows}`;
}

/* ------------------------------------------------- streaks (local only) */

export type PlayRecord = {
  lastPlayed: string | null;
  streak: number;
  best: number;
  played: number;
  won: number;
  /** Finished sessions by date, so a refresh cannot hand out a second attempt. */
  results: Record<string, { rounds: RoundResult[]; solved: number }>;
};

const KEY = 'quill.play.v1';

const EMPTY: PlayRecord = {
  lastPlayed: null,
  streak: 0,
  best: 0,
  played: 0,
  won: 0,
  results: {},
};

export function loadPlay(): PlayRecord {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = { ...EMPTY, ...(JSON.parse(raw) as PlayRecord) };

    /**
     * Drop anything that is not the current shape.
     *
     * This store predates rounds: sessions used to be saved as `{ guesses, won }` for a single
     * puzzle, and a record written then has no `rounds` array. Reading one crashed the page on
     * load — the browser had the old data, the new code assumed the new shape, and nothing in
     * between checked. Whatever is left over, the player gets a working game today; the worst
     * case is one forgotten day.
     */
    const results: PlayRecord['results'] = {};
    for (const [date, value] of Object.entries(parsed.results ?? {})) {
      if (value && Array.isArray((value as { rounds?: unknown }).rounds)) {
        results[date] = value;
      }
    }

    return { ...parsed, results };
  } catch {
    // Private windows and blocked storage both land here; the game still plays, it just
    // forgets. Losing a streak is better than a blank screen.
    return EMPTY;
  }
}

function save(record: PlayRecord) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(record));
  } catch {
    /* nothing to do — see loadPlay */
  }
}

function yesterdayOf(date: string): string {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return today(d);
}

/** Called once, when a whole session of rounds is finished. */
export function recordSession(date: string, rounds: RoundResult[]): PlayRecord {
  const prev = loadPlay();
  if (prev.results[date]) return prev; // already recorded; never double-count

  // A streak counts consecutive days *played*, not days won — punishing a hard session with a
  // broken streak is how daily games lose the people who were enjoying them.
  const continued = prev.lastPlayed === yesterdayOf(date);
  const streak = continued ? prev.streak + 1 : 1;
  const solved = rounds.filter((r) => r.won).length;

  const next: PlayRecord = {
    lastPlayed: date,
    streak,
    best: Math.max(prev.best, streak),
    // Counted per photograph, not per session, so the overall percentage means "places found".
    played: prev.played + rounds.length,
    won: prev.won + solved,
    results: { ...prev.results, [date]: { rounds, solved } },
  };
  save(next);
  return next;
}

export const squaresFor = (guesses: Guess[]): string[] =>
  guesses.map((g) => (g.correct ? '🎯' : bandFor(g.km).square));

/** A streak only survives if you played yesterday — otherwise today starts a new one. */
export function liveStreak(record: PlayRecord, date = today()): number {
  if (!record.lastPlayed) return 0;
  if (record.lastPlayed === date) return record.streak;
  if (record.lastPlayed === yesterdayOf(date)) return record.streak;
  return 0;
}

/* --------------------------------------------------------------- seasons */

export type Season = {
  name: string;
  index: number;
  endsOn: Date;
  daysLeft: number;
  progress: number;
};

const SEASON_NAMES = ['Thaw', 'High Sun', 'Long Shadow', 'Deep Winter'];

/**
 * Quarterly seasons.
 *
 * The point is the reset: a leaderboard that never clears is unwinnable for anyone who arrives
 * late, which is everyone, eventually.
 */
export function currentSeason(now = new Date()): Season {
  const q = Math.floor(now.getMonth() / 3);
  const start = new Date(now.getFullYear(), q * 3, 1);
  const end = new Date(now.getFullYear(), q * 3 + 3, 1);
  const span = end.getTime() - start.getTime();
  const done = now.getTime() - start.getTime();
  return {
    name: SEASON_NAMES[q]!,
    index: q + 1,
    endsOn: end,
    daysLeft: Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000)),
    progress: Math.min(1, Math.max(0, done / span)),
  };
}

/* --------------------------------------------------------------- experts */

export type Expert = {
  countryCode: string;
  author: Trip['author'];
  score: number;
  trips: number;
  /** How far ahead of the runner-up — a thin margin is a title worth challenging. */
  margin: number;
};

/**
 * Who holds each country.
 *
 * Scored on the author's total across their trips in that country, so the title goes to a body
 * of work rather than one lucky post — and it can change hands, which is the entire point.
 */
export function expertsByCountry(trips: Trip[]): Expert[] {
  const byCountry = new Map<string, Map<string, { author: Trip['author']; score: number; trips: number }>>();

  for (const trip of trips) {
    const countries = new Set(trip.locations.map((l) => l.countryCode));
    const score = trip.upvotes - trip.downvotes;
    for (const code of countries) {
      const authors = byCountry.get(code) ?? new Map();
      const prev = authors.get(trip.author.handle);
      authors.set(trip.author.handle, {
        author: trip.author,
        score: (prev?.score ?? 0) + score,
        trips: (prev?.trips ?? 0) + 1,
      });
      byCountry.set(code, authors);
    }
  }

  const out: Expert[] = [];
  for (const [countryCode, authors] of byCountry) {
    const ranked = [...authors.values()].sort((a, b) => b.score - a.score);
    const top = ranked[0];
    if (!top) continue;
    out.push({
      countryCode,
      author: top.author,
      score: top.score,
      trips: top.trips,
      margin: top.score - (ranked[1]?.score ?? 0),
    });
  }
  return out.sort((a, b) => b.score - a.score);
}

export const expertFor = (trips: Trip[], countryCode: string) =>
  expertsByCountry(trips).find((e) => e.countryCode === countryCode);
