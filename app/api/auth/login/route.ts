import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';
import { withForwardedSetCookie } from '@/src/shared/infrastructure/api/refresh-cookie-proxy';
import { setSessionHintCookie } from '@/src/shared/infrastructure/api/session-hint';

export async function POST(req: Request) {
  const backendRes = await backendFetch('/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: await req.text(),
  });

  const response = new Response(await backendRes.text(), {
    status: backendRes.status,
    headers: { 'content-type': 'application/json' },
  });

  if (backendRes.ok) setSessionHintCookie(response);

  return withForwardedSetCookie(response, backendRes);
}
