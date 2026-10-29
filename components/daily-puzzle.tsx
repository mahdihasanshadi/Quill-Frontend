'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Check, Copy, Flame, Navigation, Search } from 'lucide-react';

import { bearing, type Country } from '@/lib/countries';
import {
  MAX_GUESSES,
  bandFor,
  currentSeason,
  liveStreak,
  loadPlay,
  makeGuess,
  puzzleFor,
  recordResult,
  searchCountries,
  shareGrid,
  today,
  type Guess,
  type PlayRecord,
} from '@/lib/game';
import { cn } from '@/lib/utils';

/**
 * Where in the world? — one photo from a real trip, five guesses.
 *
 * The whole point is that the answer is somebody's actual journal entry, so the reveal credits
 * the author and links to their trip: the game hands its traffic back to the people who made
 * the content it runs on.
 */
export function DailyPuzzle() {
  const date = today();
  const puzzle = useMemo(() => puzzleFor(date), [date]);
  const season = useMemo(() => currentSeason(), []);

  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [query, setQuery] = useState('');
  const [done, setDone] = useState<'won' | 'lost' | null>(null);
  const [record, setRecord] = useState<PlayRecord | null>(null);
  const [copied, setCopied] = useState(false);

  // Restore today's finished game, so a refresh cannot hand out a second attempt.
  useEffect(() => {
    const r = loadPlay();
    setRecord(r);
    const existing = r.results[date];
    if (existing) setDone(existing.won ? 'won' : 'lost');
  }, [date]);

  const results = searchCountries(query).filter(
    (c) => !guesses.some((g) => g.country.code === c.code),
  );

  const submit = (country: Country) => {
    if (done) return;
    const guess = makeGuess(puzzle, country);
    guess.bearing = bearing(country, { lat: puzzle.location.lat, lng: puzzle.location.lng });

    const next = [...guesses, guess];
    setGuesses(next);
    setQuery('');

    if (guess.correct) {
      setDone('won');
      setRecord(recordResult(date, next, true));
    } else if (next.length >= MAX_GUESSES) {
      setDone('lost');
      setRecord(recordResult(date, next, false));
    }
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(
        `${shareGrid(puzzle, guesses, done === 'won')}\n\nquill.app/play`,
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const streak = record ? liveStreak(record, date) : 0;
  const alreadyPlayed = Boolean(record?.results[date]) && guesses.length === 0;

  return (
    <div className="mx-auto max-w-2xl">
      <header className="pb-6 pt-8 sm:pt-12">
        <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            Puzzle #{puzzle.number} · Season {season.index}, {season.name}
          </p>
          {streak > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/30 bg-amber/10 px-2.5 py-1 text-[12px] font-semibold text-amber">
              <Flame className="size-3.5" aria-hidden />
              {streak} day{streak === 1 ? '' : 's'}
            </span>
          )}
        </div>
        <h1 className="text-[38px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[52px]">
          Where in the world<span className="text-clay">?</span>
        </h1>
        <p className="mt-3 text-[16px] text-neutral-400">
          One photograph from someone&apos;s trip. {MAX_GUESSES} guesses. Each one tells you how
          far off you were, and which way to go.
        </p>
      </header>

      {/* the photograph */}
      <div className="dither relative h-[280px] overflow-hidden rounded-[20px] border border-white/10 sm:h-[400px]">
        <img
          src={puzzle.trip.image}
          alt="Somewhere in the world"
          className={cn(
            'size-full object-cover transition-all duration-700',
            // Before the answer is known the image is pushed toward abstraction — enough to
            // read the landscape, not enough to read a street sign.
            !done && 'scale-105 saturate-[0.75] contrast-[1.15]',
          )}
        />
        {!done && <div className="absolute inset-0 bg-ink/15" />}
      </div>

      {/* ------------------------------------------------- guessing */}
      {!done && !alreadyPlayed && (
        <div className="mt-5">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results[0]) submit(results[0]);
              }}
              placeholder={`Guess a country — ${MAX_GUESSES - guesses.length} left`}
              aria-label="Guess a country"
              autoComplete="off"
              className="w-full rounded-2xl border border-white/12 bg-white/[0.04] py-4 pl-11 pr-4 text-[16px] outline-none placeholder:text-neutral-600 focus:border-white/30"
            />
          </label>

          {results.length > 0 && (
            <ul className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-surface">
              {results.map((c) => (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => submit(c)}
                    className="w-full px-4 py-3 text-left text-[15px] hover:bg-white/7"
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ------------------------------------------------- guess log */}
      {guesses.length > 0 && (
        <ol className="mt-5 flex flex-col gap-2">
          {guesses.map((g, i) => {
            const band = bandFor(g.km);
            return (
              <motion.li
                key={`${g.country.code}-${i}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border px-4 py-3.5',
                  g.correct ? 'border-teal/50 bg-teal/12' : 'border-white/10 bg-white/[0.03]',
                )}
              >
                <span className="text-[15px] font-semibold">{g.country.name}</span>
                <div className="flex-1" />

                {g.correct ? (
                  <span className="text-[14px] font-semibold text-teal">Exactly right</span>
                ) : (
                  <>
                    <span className="text-[14px] tabular-nums text-neutral-300">
                      {g.km.toLocaleString()} km
                    </span>
                    <Navigation
                      className="size-4 text-clay"
                      style={{ transform: `rotate(${g.bearing}deg)` }}
                      aria-label={`Bearing ${Math.round(g.bearing)} degrees`}
                    />
                    <span
                      className="size-3.5 rounded-sm"
                      style={{
                        background:
                          band.square === '🟩'
                            ? '#2A9D8F'
                            : band.square === '🟨'
                              ? '#E4C65B'
                              : band.square === '🟧'
                                ? '#E8A05C'
                                : '#3f3f3f',
                      }}
                      aria-label={band.label}
                    />
                  </>
                )}
              </motion.li>
            );
          })}
        </ol>
      )}

      {/* ------------------------------------------------- the reveal */}
      {(done || alreadyPlayed) && (
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 overflow-hidden rounded-[20px] border border-white/10 bg-surface lift"
        >
          <div className="p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
              {done === 'won' ? 'You got it' : done === 'lost' ? 'The answer' : 'Today’s answer'}
            </p>
            <h2 className="mt-2 text-[26px] font-bold tracking-[-0.03em]">
              {puzzle.location.placeName}
            </h2>
            <p className="mt-1 text-[15px] text-neutral-400">
              from{' '}
              <Link href={`/trip/${puzzle.trip.slug}`} className="text-bone underline-offset-4 hover:underline">
                {puzzle.trip.title}
              </Link>{' '}
              by {puzzle.trip.author.name}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/trip/${puzzle.trip.slug}`}
                className="inline-flex min-h-11 items-center rounded-xl bg-bone px-4 text-[14px] font-semibold text-ink hover:bg-neutral-200"
              >
                Read the trip
              </Link>
              <button
                type="button"
                onClick={copyResult}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/14 px-4 text-[14px] font-medium hover:bg-white/7"
              >
                {copied ? <Check className="size-4 text-teal" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                {copied ? 'Copied' : 'Share result'}
              </button>
            </div>

            {record && (
              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/8 pt-4 text-center">
                <Stat value={liveStreak(record, date)} label="day streak" />
                <Stat value={record.best} label="best streak" />
                <Stat
                  value={record.played ? `${Math.round((record.won / record.played) * 100)}%` : '—'}
                  label="solved"
                />
              </div>
            )}

            <p className="mt-5 text-[13px] text-faint">
              A new photograph every day. Season {season.index} ends in {season.daysLeft} days.
            </p>
          </div>
        </motion.section>
      )}
    </div>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <p className="text-[24px] font-extrabold tabular-nums">{value}</p>
      <p className="mt-0.5 text-[12px] text-faint">{label}</p>
    </div>
  );
}
