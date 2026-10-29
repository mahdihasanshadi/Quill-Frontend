import { GalleryViews } from '@/components/gallery-views';
import { TRIPS } from '@/lib/trips';

export default function GalleryPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-10">
      <GalleryViews trips={TRIPS} />
    </main>
  );
}
