import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';
import { withForwardedSetCookie } from '@/src/shared/infrastructure/api/refresh-cookie-proxy';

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

  return withForwardedSetCookie(response, backendRes);
}
