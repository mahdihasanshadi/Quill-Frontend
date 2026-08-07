/**
 * The backend scopes its refresh cookie to Path=/auth -- its own path space,
 * meaningless forwarded verbatim since our BFF's auth routes live under
 * /api/auth/*. Forwarding it unmodified would mean the browser never sends
 * the cookie back to our own refresh/logout routes.
 */
const BACKEND_COOKIE_PATH = 'Path=/auth';
const BFF_COOKIE_PATH = 'Path=/api/auth';

export function forwardCookieHeader(req: Request): HeadersInit {
  const cookie = req.headers.get('cookie');
  return cookie ? { cookie } : {};
}

export function withForwardedSetCookie(response: Response, backendRes: Response): Response {
  const setCookie = backendRes.headers.get('set-cookie');
  if (setCookie) {
    response.headers.append('set-cookie', setCookie.replace(BACKEND_COOKIE_PATH, BFF_COOKIE_PATH));
  }
  return response;
}
