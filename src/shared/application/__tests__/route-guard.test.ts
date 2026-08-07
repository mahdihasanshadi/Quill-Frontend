import { decideRoute } from '../route-guard';

describe('decideRoute', () => {
  describe('unauthenticated (no session hint)', () => {
    it('redirects /my-posts to login carrying the original path as returnTo', () => {
      expect(decideRoute('/my-posts', false)).toEqual({
        type: 'redirect-to-login',
        returnTo: '/my-posts',
      });
    });

    it('redirects nested protected paths and preserves the full path', () => {
      expect(decideRoute('/write/abc123', false)).toEqual({
        type: 'redirect-to-login',
        returnTo: '/write/abc123',
      });
      expect(decideRoute('/settings/profile', false)).toEqual({
        type: 'redirect-to-login',
        returnTo: '/settings/profile',
      });
    });

    it('allows the auth screens', () => {
      expect(decideRoute('/login', false)).toEqual({ type: 'allow' });
      expect(decideRoute('/signup', false)).toEqual({ type: 'allow' });
      expect(decideRoute('/signup/check-email', false)).toEqual({ type: 'allow' });
    });

    it('allows public routes', () => {
      expect(decideRoute('/', false)).toEqual({ type: 'allow' });
      expect(decideRoute('/verify-email', false)).toEqual({ type: 'allow' });
    });

    it('does not treat a prefix-similar route as protected', () => {
      expect(decideRoute('/my-posts-are-great', false)).toEqual({ type: 'allow' });
      expect(decideRoute('/writeups', false)).toEqual({ type: 'allow' });
    });
  });

  describe('authenticated (session hint present)', () => {
    it('allows protected routes', () => {
      expect(decideRoute('/my-posts', true)).toEqual({ type: 'allow' });
      expect(decideRoute('/write', true)).toEqual({ type: 'allow' });
    });

    it('bounces the auth screens to home', () => {
      expect(decideRoute('/login', true)).toEqual({ type: 'redirect-home' });
      expect(decideRoute('/signup', true)).toEqual({ type: 'redirect-home' });
    });

    it('does not bounce /verify-email — a logged-in user may still need to verify', () => {
      expect(decideRoute('/verify-email', true)).toEqual({ type: 'allow' });
    });
  });
});
