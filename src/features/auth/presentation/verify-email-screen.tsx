'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useVerifyEmail } from '../application/use-verify-email';
import { authCopy } from './copy';

export function VerifyEmailScreen({ token }: { token: string | null }) {
  const verify = useVerifyEmail();
  const hasFired = useRef(false);
  const { verifyEmail: copy } = authCopy;

  useEffect(() => {
    if (!token || hasFired.current) return;
    hasFired.current = true;
    verify.verify(token);
    // Fires exactly once per mount — a verification token is single-use, so a
    // second call would just surface a confusing "already used" error.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (!token) {
    return (
      <Screen heading={copy.missingToken.heading} body={copy.missingToken.body}>
        <Link href="/signup" className="text-sm text-primary underline-offset-4 hover:underline">
          {copy.missingToken.signupCta}
        </Link>
      </Screen>
    );
  }

  if (verify.status === 'idle' || verify.status === 'pending') {
    return <Screen heading={copy.verifying.heading} body={copy.verifying.body} />;
  }

  if (verify.status === 'success') {
    return (
      <Screen heading={copy.success.heading} body={copy.success.body}>
        <Link href="/login" className="text-sm text-primary underline-offset-4 hover:underline">
          {copy.success.loginCta}
        </Link>
      </Screen>
    );
  }

  if (verify.error.code === 'RATE_LIMITED') {
    return <Screen heading={copy.rateLimited.heading} body={copy.rateLimited.body} />;
  }

  return (
    <Screen heading={copy.error.heading} body={copy.error.body}>
      <div className="flex gap-4">
        <Link href="/signup" className="text-sm text-primary underline-offset-4 hover:underline">
          {copy.error.signupCta}
        </Link>
        <Link href="/login" className="text-sm text-primary underline-offset-4 hover:underline">
          {copy.error.loginCta}
        </Link>
      </div>
    </Screen>
  );
}

function Screen({
  heading,
  body,
  children,
}: {
  heading: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-4 py-24 text-center">
      <h1 className="font-serif text-3xl font-semibold">{heading}</h1>
      <p className="max-w-[65ch] text-muted-foreground">{body}</p>
      {children}
    </main>
  );
}
