import { notFound } from 'next/navigation';

import { TripRenderer } from '@/components/trip-renderer';
import { DEFAULT_THEME } from '@/lib/theme';
import { getTrip } from '@/lib/trips';

export default async function TripPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const trip = getTrip(slug);
  if (!trip) notFound();

  // Published posts carry their own theme; until the API serves it, the default stands in.
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <TripRenderer trip={trip} theme={DEFAULT_THEME} />
    </main>
  );
}
