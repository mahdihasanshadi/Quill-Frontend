/**
 * A presence-only hint cookie for middleware auth-gating. The real credentials
 * are the in-memory access token and the httpOnly refresh cookie scoped to
 * Path=/api/auth -- neither is visible to middleware on a page navigation, so
 * this is the only signal it can gate on. It carries no token and grants
 * nothing: a stale hint just means the page's first API call 401s and the
 * client handles it.
 *
 * SameSite=Lax, not Strict: with Strict, a logged-in user following an
 * external link to a protected page would not send the hint and would bounce
 * to login for no reason.
 */
export const SESSION_HINT_COOKIE = 'quill_session';

/** Mirrors the backend refresh token's 7-day lifetime. Drift is benign. */
const SESSION_HINT_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export function setSessionHintCookie(response: Response): void {
  response.headers.append(
    'set-cookie',
    `${SESSION_HINT_COOKIE}=1; Path=/; Max-Age=${SESSION_HINT_MAX_AGE_SECONDS}; HttpOnly; Secure; SameSite=Lax`,
  );
}

export function clearSessionHintCookie(response: Response): void {
  response.headers.append(
    'set-cookie',
    `${SESSION_HINT_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
  );
}
