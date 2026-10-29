import { Leaderboard } from '@/components/leaderboard';
import { TRIPS } from '@/lib/trips';

export const metadata = { title: 'Leaderboard — Quill' };

export default function LeaderboardPage() {
  return <Leaderboard trips={TRIPS} />;
}
