'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, Check, Copy, Flame, Navigation, Search } from 'lucide-react';

import { bearing, type Country } from '@/lib/countries';
import {
  MAX_GUESSES,
  ROUNDS,
  bandFor,
  currentSeason,
  dayNumber,
  liveStreak,
  loadPlay,
  makeGuess,
  puzzlesFor,
  recordSession,
  searchCountries,
  shareGrid,
  squaresFor,
  today,
  type Guess,
  type PlayRecord,
  type RoundResult,
} from '@/lib/game';
import { cn } from '@/lib/utils';

/**
 * Where in the world? — five photographs a day, three guesses each.
 *
 * A round ends the moment it is settled, right or wrong, and the reveal names the place and
 * credits the trip it came from: the game hands its traffic back to the people whose content it
 * runs on. Next carries you to the following photograph; after the fifth there is a summary and
 * a spoiler-free grid to post.
 */
export function DailyPuzzle() {
  const date = today();
  const puzzles = useMemo(() => puzzlesFor(date), [date]);
  const season = useMemo(() => currentSeason(), []);
  const number = dayNumber(date);

  const [round, setRound] = useState(0);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [settled, setSettled] = useState<'won' | 'lost' | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [query, setQuery] = useState('');
  const [record, setRecord] = useState<PlayRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [finished, setFinished] = useState(false);

  const puzzle = puzzles[round];
  const isLastRound = round >= puzzles.length - 1;

  // Restore a session already finished today — a refresh must not grant a second attempt.
  useEffect(() => {
    const r = loadPlay();
    setRecord(r);
    // Belt and braces alongside the sanitising in loadPlay: a stored session is only honoured
    // if it actually carries rounds, so no shape of saved data can leave this component
    // rendering a summary over nothing.
    const done = r.results[date];
    if (done && Array.isArray(done.rounds) && done.rounds.length > 0) {
      setResults(done.rounds);
      setFinished(true);
    }
  }, [date]);

  const options = searchCountries(query).filter(
    (c) => !guesses.some((g) => g.country.code === c.code),
  );

  const submit = (country: Country) => {
    if (settled || !puzzle) return;

    const guess = makeGuess(puzzle, country);
    guess.bearing = bearing(country, { lat: puzzle.location.lat, lng: puzzle.location.lng });

    const next = [...guesses, guess];
    setGuesses(next);
    setQuery('');

    if (guess.correct) setSettled('won');
    else if (next.length >= MAX_GUESSES) setSettled('lost');
  };

  /** Bank the round, then either move on or close the session. */
  const advance = () => {
    const banked: RoundResult[] = [
      ...results,
      { squares: squaresFor(guesses), won: settled === 'won' },
    ];
    setResults(banked);
    setGuesses([]);
    setSettled(null);
    setQuery('');

    if (isLastRound) {
      setRecord(recordSession(date, banked));
      setFinished(true);
    } else {
      setRound((r) => r + 1);
    }
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(`${shareGrid(number, results)}\n\nquill.app/play`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const streak = record ? liveStreak(record, date) : 0;
  const solved = results.filter((r) => r.won).length;

  /* ------------------------------------------------- session summary */

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl pb-12">
        <Header number={number} season={season} streak={streak} round={null} />

        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-[20px] border border-white/10 bg-surface p-5 lift sm:p-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            Today&apos;s session
          </p>
          <h2 className="mt-2 text-[34px] font-extrabold tracking-[-0.03em]">
            {solved} of {results.length} found
          </h2>

          <ol className="mt-5 flex flex-col gap-2">
            {results.map((r, i) => {
              const p = puzzles[i];
              return (
                <li
                  key={i}
                  className={cn(
                    'flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3',
                    r.won ? 'border-teal/40 bg-teal/10' : 'border-white/10 bg-white/[0.03]',
                  )}
                >
                  <span className="text-[13px] tabular-nums text-faint">#{i + 1}</span>
                  <span className="text-[15px] font-semibold">{p?.location.placeName}</span>
                  <div className="flex-1" />
                  <span className="font-mono text-[15px] tracking-widest">
                    {r.squares.join('')}
                  </span>
                  {p && (
                    <Link
                      href={`/trip/${p.trip.slug}`}
                      className="text-[13px] text-neutral-400 underline-offset-4 hover:text-bone hover:underline"
                    >
                      the trip
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyResult}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-bone px-4 text-[14px] font-semibold text-ink hover:bg-neutral-200"
            >
              {copied ? <Check className="size-4 text-teal" aria-hidden /> : <Copy className="size-4" aria-hidden />}
              {copied ? 'Copied' : 'Share result'}
            </button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-xl border border-white/14 px-4 text-[14px] font-medium hover:bg-white/7"
            >
              Back to the gallery
            </Link>
          </div>

          {record && (
            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/8 pt-5 text-center">
              <Stat value={streak} label="day streak" />
              <Stat value={record.best} label="best streak" />
              <Stat
                value={record.played ? `${Math.round((record.won / record.played) * 100)}%` : '—'}
                label="found overall"
              />
            </div>
          )}

          <p className="mt-5 text-[13px] text-faint">
            Five new photographs tomorrow. Season {season.index} ends in {season.daysLeft} days.
          </p>
        </motion.section>
      </div>
    );
  }

  if (!puzzle) return null;

  /* ------------------------------------------------------ a round */

  return (
    <div className="mx-auto max-w-2xl pb-12">
      <Header number={number} season={season} streak={streak} round={round + 1} results={results} />

      <div className="dither relative h-[280px] overflow-hidden rounded-[20px] border border-white/10 sm:h-[400px]">
        <img
          key={puzzle.location.placeName}
          src={puzzle.trip.image}
          alt="Somewhere in the world"
          className={cn(
            'size-full object-cover transition-all duration-700',
            // Pushed toward abstraction until the round is settled — enough to read the
            // landscape, not enough to read a street sign.
            !settled && 'scale-105 saturate-[0.75] contrast-[1.15]',
          )}
        />
        {!settled && <div className="absolute inset-0 bg-ink/15" />}
      </div>

      {!settled && (
        <div className="mt-5">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && options[0]) submit(options[0]);
              }}
              placeholder={`Guess a country — ${MAX_GUESSES - guesses.length} left`}
              aria-label="Guess a country"
              autoComplete="off"
              className="w-full rounded-2xl border border-white/12 bg-white/[0.04] py-4 pl-11 pr-4 text-[16px] outline-none placeholder:text-neutral-600 focus:border-white/30"
            />
          </label>

          {options.length > 0 && (
            <ul className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-surface">
              {options.map((c) => (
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

      {guesses.length > 0 && (
        <ol className="mt-4 flex flex-col gap-2">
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

      {/* ------------------------------------------- round reveal + next */}
      {settled && (
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 overflow-hidden rounded-[20px] border border-white/10 bg-surface p-5 lift"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
            {settled === 'won' ? 'You got it' : 'Not this time'}
          </p>
          <h2 className="mt-2 text-[26px] font-bold tracking-[-0.03em]">
            {puzzle.location.placeName}
          </h2>
          <p className="mt-1 text-[15px] text-neutral-400">
            from{' '}
            <Link
              href={`/trip/${puzzle.trip.slug}`}
              className="text-bone underline-offset-4 hover:underline"
            >
              {puzzle.trip.title}
            </Link>{' '}
            by {puzzle.trip.author.name}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {/* No autoFocus here. The Enter that submits the final guess would still be in
                flight when this button mounts and take it with it, skipping the reveal
                entirely — the player never sees the answer they just earned. */}
            <button
              type="button"
              onClick={advance}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-clay px-5 text-[15px] font-semibold text-ink hover:bg-clay-bright"
            >
              {isLastRound ? 'See your result' : `Next photograph (${round + 2} of ${puzzles.length})`}
              <ArrowRight className="size-4" aria-hidden />
            </button>
            <Link
              href={`/trip/${puzzle.trip.slug}`}
              className="inline-flex min-h-12 items-center rounded-xl border border-white/14 px-4 text-[14px] font-medium hover:bg-white/7"
            >
              Read the trip
            </Link>
          </div>
        </motion.section>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- bits */

function Header({
  number,
  season,
  streak,
  round,
  results = [],
}: {
  number: number;
  season: { index: number; name: string; daysLeft: number };
  streak: number;
  round: number | null;
  results?: RoundResult[];
}) {
  return (
    <header className="pb-6 pt-8 sm:pt-12">
      <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
          Puzzle #{number} · Season {season.index}, {season.name}
        </p>
        {streak > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/30 bg-amber/10 px-2.5 py-1 text-[12px] font-semibold text-amber">
            <Flame className="size-3.5" aria-hidden />
            {streak} day{streak === 1 ? '' : 's'}
          </span>
        )}
      </div>

      <h1 className="text-[34px] font-extrabold leading-[0.98] tracking-[-0.04em] sm:text-[52px]">
        Where in the world<span className="text-clay">?</span>
      </h1>

      {round !== null && (
        <div className="mt-4 flex items-center gap-3">
          {/* One pip per round: filled for played, hollow for still to come. */}
          <div className="flex gap-1.5" role="img" aria-label={`Round ${round} of ${ROUNDS}`}>
            {Array.from({ length: ROUNDS }).map((_, i) => {
              const done = results[i];
              return (
                <span
                  key={i}
                  className={cn(
                    'h-2 w-7 rounded-full transition-colors',
                    done?.won
                      ? 'bg-teal'
                      : done
                        ? 'bg-clay/70'
                        : i === round - 1
                          ? 'bg-bone'
                          : 'bg-white/12',
                  )}
                />
              );
            })}
          </div>
          <p className="text-[13px] text-faint">
            Photograph {round} of {ROUNDS} · {MAX_GUESSES} guesses
          </p>
        </div>
      )}
    </header>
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
