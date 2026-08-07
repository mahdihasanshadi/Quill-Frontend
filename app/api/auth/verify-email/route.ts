export async function POST(req: Request) {
  const res = await fetch(`${process.env.BACKEND_URL}/auth/verify-email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: await req.text(),
  });

  return new Response(await res.text(), {
    status: res.status,
    headers: { 'content-type': 'application/json' },
  });
}
