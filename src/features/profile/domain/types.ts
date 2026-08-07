/**
 * Partial on purpose, mirroring the backend's PATCH /users/me contract:
 * omitting a key leaves the field alone, sending `null` clears it. Both are
 * needed to express "remove my bio" vs "don't touch my bio".
 */
export interface UpdateProfileInput {
  displayName?: string;
  bio?: string | null;
  avatarUrl?: string | null;
}

export interface PresignInput {
  kind: 'avatar' | 'cover';
  contentType: string;
  contentLength: number;
}

export interface PresignedUpload {
  uploadUrl: string;
  publicUrl: string;
  expiresInSeconds: number;
  key: string;
}

/** Mirrors the backend's allowlist — no SVG, deliberately (stored-XSS vector). */
export const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** 5 MB, matching what the backend signs into the URL. */
export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
