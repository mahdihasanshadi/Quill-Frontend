import { DailyPuzzle } from '@/components/daily-puzzle';

export const metadata = { title: 'Where in the world? — Quill' };

export default function PlayPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-10">
      <DailyPuzzle />
    </main>
  );
}
