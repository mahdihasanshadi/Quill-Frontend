'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ApiError, PrivateProfile, PublicUser } from '../domain/types';
import {
  AuthRequestError,
  fetchCurrentUser,
  loginUser,
  logoutSession,
  refreshSession,
} from '../infrastructure/auth-api';

export type SessionUser = PublicUser | PrivateProfile;

interface SessionState {
  status: 'loading' | 'authenticated' | 'unauthenticated';
  user: SessionUser | null;
  accessToken: string | null;
}

type LoginResult = { ok: true } | { ok: false; error: ApiError };

interface SessionContextValue extends SessionState {
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  /**
   * Authenticated fetch for BFF calls made mid-session. Sends the in-memory
   * access token; on a 401 it silently refreshes once, retries with the new
   * token, and if the refresh itself fails, drops the session to
   * unauthenticated (the refresh route also clears the middleware hint
   * cookie, so the two signals stay in sync).
   */
  authedFetch: (url: string, init?: RequestInit) => Promise<Response>;
  /** Merge fresh profile fields into the session user (e.g. after a PATCH). */
  updateUser: (user: SessionUser) => void;
}

const UNKNOWN_ERROR: ApiError = { code: 'UNKNOWN', message: 'Something went wrong.' };

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Silent refresh on mount uses plain useState/useEffect rather than
 * TanStack Query's useMutation -- see the email-verification screen's
 * regression test for why: an effect-fired useMutation call loses track of
 * itself across React Strict Mode's dev-only mount->cleanup->remount cycle.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SessionState>({
    status: 'loading',
    user: null,
    accessToken: null,
  });
  const hasAttemptedSilentRefresh = useRef(false);
  // authedFetch reads the token through a ref so long-lived callbacks never
  // close over a stale one.
  const accessTokenRef = useRef<string | null>(null);

  const applyState = useCallback((next: SessionState) => {
    accessTokenRef.current = next.accessToken;
    setState(next);
  }, []);

  useEffect(() => {
    if (hasAttemptedSilentRefresh.current) return;
    hasAttemptedSilentRefresh.current = true;

    (async () => {
      try {
        const { accessToken } = await refreshSession();
        const user = await fetchCurrentUser(accessToken);
        applyState({ status: 'authenticated', user, accessToken });
      } catch {
        applyState({ status: 'unauthenticated', user: null, accessToken: null });
      }
    })();
  }, [applyState]);

  const login = useCallback(
    async (email: string, password: string): Promise<LoginResult> => {
      try {
        const result = await loginUser({ email, password });
        applyState({
          status: 'authenticated',
          user: result.user,
          accessToken: result.accessToken,
        });
        return { ok: true };
      } catch (error) {
        const apiError = error instanceof AuthRequestError ? error.apiError : UNKNOWN_ERROR;
        return { ok: false, error: apiError };
      }
    },
    [applyState],
  );

  const logout = useCallback(async () => {
    await logoutSession().catch(() => {
      // Idempotent server-side regardless -- clear local state either way.
    });
    applyState({ status: 'unauthenticated', user: null, accessToken: null });
  }, [applyState]);

  const authedFetch = useCallback(
    async (url: string, init?: RequestInit): Promise<Response> => {
      const request = (token: string | null) =>
        fetch(url, {
          ...init,
          headers: { ...init?.headers, ...(token ? { authorization: `Bearer ${token}` } : {}) },
        });

      const first = await request(accessTokenRef.current);
      if (first.status !== 401) return first;

      try {
        const { accessToken } = await refreshSession();
        accessTokenRef.current = accessToken;
        setState((prev) => ({ ...prev, accessToken }));
        return await request(accessToken);
      } catch {
        applyState({ status: 'unauthenticated', user: null, accessToken: null });
        return first;
      }
    },
    [applyState],
  );

  const updateUser = useCallback((user: SessionUser) => {
    setState((prev) => ({ ...prev, user }));
  }, []);

  return (
    <SessionContext.Provider value={{ ...state, login, logout, authedFetch, updateUser }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return ctx;
}
