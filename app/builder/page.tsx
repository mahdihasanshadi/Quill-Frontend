import { Builder } from '@/components/builder';
import { TRIPS } from '@/lib/trips';

export const metadata = { title: 'Builder — Quill' };

export default function BuilderPage() {
  return <Builder trip={TRIPS[0]!} />;
}
