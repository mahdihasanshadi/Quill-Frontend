'use client';

import Link from 'next/link';
import { useSession } from '@/src/features/auth/application/session-context';
import { authCopy } from '@/src/features/auth/presentation/copy';
import { Button } from '@/src/shared/presentation/components/ui/button';

export function SiteHeader() {
  const { status, user, logout } = useSession();
  const { brand, loginCta, signupCta, logoutCta, greeting } = authCopy.header;

  return (
    <header className="border-b">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="font-serif text-xl font-semibold">
          {brand}
        </Link>

        <nav className="flex items-center gap-4">
          {status === 'authenticated' && user && (
            <>
              <Link
                href="/settings/profile"
                className="text-sm text-muted-foreground hover:underline"
              >
                {greeting(user.displayName)}
              </Link>
              <Button variant="ghost" size="sm" onClick={() => logout()}>
                {logoutCta}
              </Button>
            </>
          )}

          {status === 'unauthenticated' && (
            <>
              <Link href="/login" className="text-sm hover:underline">
                {loginCta}
              </Link>
              <Button asChild size="sm">
                <Link href="/signup">{signupCta}</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
