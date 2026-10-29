export function backendFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${process.env.BACKEND_URL}${path}`, init);
}
