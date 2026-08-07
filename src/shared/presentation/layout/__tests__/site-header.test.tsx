import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionProvider } from '@/src/features/auth/application/session-context';
import { SiteHeader } from '../site-header';

function renderHeader() {
  return render(
    <SessionProvider>
      <SiteHeader />
    </SessionProvider>,
  );
}

const privateProfile = {
  id: '1',
  email: 'alice@example.com',
  username: 'alice',
  displayName: 'Alice',
  bio: null,
  avatarUrl: null,
  emailVerifiedAt: '2026-01-01',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

beforeEach(() => {
  global.fetch = jest.fn();
});

describe('SiteHeader', () => {
  it('shows Log in / Sign up when unauthenticated', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: { code: 'INVALID_REFRESH_TOKEN', message: 'nope' } }),
    });

    renderHeader();

    expect(await screen.findByRole('link', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign up' })).toBeInTheDocument();
  });

  it('shows the display name and a Log out control when authenticated, and logging out reverts to logged-out state', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { accessToken: 'tok', expiresIn: 900 } }),
      })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: privateProfile }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { loggedOut: true } }) });

    const user = userEvent.setup();
    renderHeader();

    expect(await screen.findByText('Hi, Alice')).toBeInTheDocument();
    const logoutButton = screen.getByRole('button', { name: 'Log out' });

    await user.click(logoutButton);

    await waitFor(() => expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument());
    expect(screen.queryByText('Hi, Alice')).not.toBeInTheDocument();
  });
});
