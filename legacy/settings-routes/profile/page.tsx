import { ProfileScreen } from '@/src/features/profile/presentation/profile-screen';
import { profileCopy } from '@/src/features/profile/presentation/copy';

export default function ProfileSettingsPage() {
  return (
    <main className="container flex flex-col items-center gap-6 py-16">
      <h1 className="font-serif text-3xl font-semibold">{profileCopy.heading}</h1>
      <ProfileScreen />
    </main>
  );
}
