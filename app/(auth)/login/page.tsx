import { LoginForm } from '@/src/features/auth/presentation/login-form';
import { authCopy } from '@/src/features/auth/presentation/copy';

export default function LoginPage({
  searchParams,
}: {
  searchParams: { returnTo?: string };
}) {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-6 py-24">
      <h1 className="font-serif text-3xl font-semibold">{authCopy.login.heading}</h1>
      <LoginForm returnTo={searchParams.returnTo ?? null} />
    </main>
  );
}
