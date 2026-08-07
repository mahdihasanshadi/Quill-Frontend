import { SignupForm } from '@/src/features/auth/presentation/signup-form';
import { authCopy } from '@/src/features/auth/presentation/copy';

export default function SignupPage() {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-6 py-24">
      <h1 className="font-serif text-3xl font-semibold">{authCopy.signup.heading}</h1>
      <SignupForm />
    </main>
  );
}
