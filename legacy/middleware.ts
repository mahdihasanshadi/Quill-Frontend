import { NextResponse, type NextRequest } from 'next/server';
import { decideRoute } from '@/src/shared/application/route-guard';
import { SESSION_HINT_COOKIE } from '@/src/shared/infrastructure/api/session-hint';

// Auth-gating for protected routes. The route table lives in
// src/shared/application/route-guard.ts (PROTECTED_ROUTES / AUTH_ROUTES) —
// every protected route's redirect check goes through here, never as
// per-page `useSession()` checks (CLAUDE.md rule 2). Keep config.matcher
// below in sync with those tables: the matcher is what stops this running
// on every request, but the decision logic is the source of truth.
export function middleware(request: NextRequest) {
  const decision = decideRoute(
    request.nextUrl.pathname,
    request.cookies.has(SESSION_HINT_COOKIE),
  );

  if (decision.type === 'redirect-to-login') {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('returnTo', decision.returnTo);
    return NextResponse.redirect(loginUrl);
  }

  if (decision.type === 'redirect-home') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/my-posts/:path*', '/write/:path*', '/settings/:path*', '/login', '/signup/:path*'],
};
