import { backendFetch } from '@/src/shared/infrastructure/api/backend-fetch';

export async function POST(req: Request) {
  const authorization = req.headers.get('authorization');

  const backendRes = await backendFetch('/uploads/presign', {
    method: 'POST',
    headers: {
      ...(authorization ? { authorization } : {}),
      'content-type': 'application/json',
    },
    body: await req.text(),
  });

  return new Response(await backendRes.text(), {
    status: backendRes.status,
    headers: { 'content-type': 'application/json' },
  });
}
