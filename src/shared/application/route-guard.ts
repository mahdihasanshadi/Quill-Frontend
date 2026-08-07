/**
 * Pure auth-gating decision for middleware.ts. Framework-free so it can be
 * unit-tested without mocking NextRequest; middleware.ts is a thin adapter.
 *
 * The signal is the presence-only session-hint cookie (see
 * src/shared/infrastructure/api/session-hint.ts) — the real credentials are
 * invisible to middleware on a page navigation.
 */

/** Routes that require a session. Add new protected routes HERE (CLAUDE.md rule 2). */
export const PROTECTED_ROUTES = ['/my-posts', '/write', '/settings'] as const;

/** Auth screens a logged-in user has no business on — bounced to home. */
export const AUTH_ROUTES = ['/login', '/signup'] as const;

export type RouteDecision =
  | { type: 'allow' }
  | { type: 'redirect-to-login'; returnTo: string }
  | { type: 'redirect-home' };

export function decideRoute(pathname: string, hasSessionHint: boolean): RouteDecision {
  const matches = (routes: readonly string[]) =>
    routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

  if (!hasSessionHint && matches(PROTECTED_ROUTES)) {
    return { type: 'redirect-to-login', returnTo: pathname };
  }

  if (hasSessionHint && matches(AUTH_ROUTES)) {
    return { type: 'redirect-home' };
  }

  return { type: 'allow' };
}
