import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';
import { forwardCookieHeader, withForwardedSetCookie } from '@/src/shared/infrastructure/api/refresh-cookie-proxy';

export async function POST(req: Request) {
  const backendRes = await backendFetch('/auth/refresh', {
    method: 'POST',
    headers: forwardCookieHeader(req),
  });

  const response = new Response(await backendRes.text(), {
    status: backendRes.status,
    headers: { 'content-type': 'application/json' },
  });

  return withForwardedSetCookie(response, backendRes);
}
