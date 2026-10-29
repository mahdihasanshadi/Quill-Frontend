import Link from 'next/link';
import { authCopy } from '@/src/features/auth/presentation/copy';

export default function CheckEmailPage() {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-4 py-24 text-center">
      <h1 className="font-serif text-3xl font-semibold">{authCopy.checkEmail.heading}</h1>
      <p className="max-w-[65ch] text-muted-foreground">{authCopy.checkEmail.body}</p>
      <Link href="/login" className="text-sm text-primary underline-offset-4 hover:underline">
        {authCopy.checkEmail.loginCta}
      </Link>
    </main>
  );
}
