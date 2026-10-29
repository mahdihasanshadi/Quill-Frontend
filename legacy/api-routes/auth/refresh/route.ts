import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';
import { forwardCookieHeader, withForwardedSetCookie } from '@/src/shared/infrastructure/api/refresh-cookie-proxy';
import { clearSessionHintCookie, setSessionHintCookie } from '@/src/shared/infrastructure/api/session-hint';

export async function POST(req: Request) {
  const backendRes = await backendFetch('/auth/refresh', {
    method: 'POST',
    headers: forwardCookieHeader(req),
  });

  const response = new Response(await backendRes.text(), {
    status: backendRes.status,
    headers: { 'content-type': 'application/json' },
  });

  // Success renews the hint alongside the rotated refresh token; failure means
  // the session is dead, so drop the hint — otherwise a stale hint would keep
  // waving dead sessions through the middleware gate until it expired.
  if (backendRes.ok) setSessionHintCookie(response);
  else clearSessionHintCookie(response);

  return withForwardedSetCookie(response, backendRes);
}
