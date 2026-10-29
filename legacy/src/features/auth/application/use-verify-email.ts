import { useState } from 'react';
import type { ApiError, VerifyEmailResult } from '../domain/types';
import { AuthRequestError, verifyEmail } from '../infrastructure/auth-api';

type VerifyEmailState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'success'; data: VerifyEmailResult }
  | { status: 'error'; error: ApiError };

const UNKNOWN_ERROR: ApiError = { code: 'UNKNOWN', message: 'Something went wrong.' };

/**
 * Plain React state rather than TanStack Query's useMutation: this fires once
 * from an effect on mount, not from a user click. useMutation's observer can
 * lose track of an in-flight call across React Strict Mode's dev-only
 * mount->cleanup->remount cycle, leaving the UI stuck "pending" forever —
 * reproduced while building this screen. useMutation is the right tool for
 * click-triggered actions (see use-signup.ts); it isn't for this pattern.
 */
export function useVerifyEmail() {
  const [state, setState] = useState<VerifyEmailState>({ status: 'idle' });

  async function verify(token: string) {
    setState({ status: 'pending' });
    try {
      const data = await verifyEmail(token);
      setState({ status: 'success', data });
    } catch (error) {
      const apiError = error instanceof AuthRequestError ? error.apiError : UNKNOWN_ERROR;
      setState({ status: 'error', error: apiError });
    }
  }

  return { ...state, verify };
}
