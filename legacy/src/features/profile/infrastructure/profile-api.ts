import type { ApiError, PrivateProfile } from '@/src/features/auth/domain/types';
import type { PresignInput, PresignedUpload, UpdateProfileInput } from '../domain/types';

type AuthedFetch = (url: string, init?: RequestInit) => Promise<Response>;

export class ProfileRequestError extends Error {
  constructor(public readonly apiError: ApiError) {
    super(apiError.message);
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok) throw new ProfileRequestError(json.error as ApiError);
  return json.data as T;
}

export function fetchProfile(authedFetch: AuthedFetch): Promise<PrivateProfile> {
  return authedFetch('/api/users/me').then(parseJson<PrivateProfile>);
}

export function updateProfile(
  authedFetch: AuthedFetch,
  input: UpdateProfileInput,
): Promise<PrivateProfile> {
  return authedFetch('/api/users/me', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  }).then(parseJson<PrivateProfile>);
}

export function presignUpload(
  authedFetch: AuthedFetch,
  input: PresignInput,
): Promise<PresignedUpload> {
  return authedFetch('/api/uploads/presign', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  }).then(parseJson<PresignedUpload>);
}

/**
 * The one fetch that deliberately bypasses the BFF: image bytes go straight
 * to the bucket via the presigned URL — the whole point of presigning is
 * that uploads never pass through either API (backend infrastructure.md).
 */
export async function uploadToBucket(upload: PresignedUpload, file: File): Promise<void> {
  const res = await fetch(upload.uploadUrl, {
    method: 'PUT',
    headers: { 'content-type': file.type },
    body: file,
  });

  if (!res.ok) {
    throw new ProfileRequestError({
      code: 'UPLOAD_FAILED',
      message: 'The image upload did not complete.',
    });
  }
}
