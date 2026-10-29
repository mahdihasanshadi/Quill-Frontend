import { Atlas } from '@/components/atlas';
import { TRIPS } from '@/lib/trips';

export const metadata = { title: 'My atlas — Quill' };

export default function AtlasPage() {
  // Every account gets an atlas; this one is the signed-in author's own trips.
  return <Atlas trips={TRIPS} owner={{ name: 'Nadia Rahman', handle: 'nadia' }} />;
}
