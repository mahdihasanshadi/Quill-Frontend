import { NextResponse, type NextRequest } from 'next/server';

// Route table for auth-gating. Populated per-route as protected screens ship
// (task 1.4 adds the first entry). Every protected route's redirect check lives
// here, not scattered as per-page `useSession()` checks — see CLAUDE.md rule 2.
const PROTECTED_ROUTES: string[] = [];

export function middleware(request: NextRequest) {
  const isProtected = PROTECTED_ROUTES.some((route) =>
    request.nextUrl.pathname.startsWith(route),
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

// Excludes static assets and Next internals; narrowed further as protected
// routes are added to PROTECTED_ROUTES above.
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
