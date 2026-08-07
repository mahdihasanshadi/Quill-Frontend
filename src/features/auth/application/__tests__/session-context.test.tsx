import { StrictMode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionProvider, useSession } from '../session-context';

function Probe() {
  const session = useSession();
  return (
    <div>
      <p data-testid="status">{session.status}</p>
      <p data-testid="user">{session.user?.displayName ?? 'none'}</p>
      <button onClick={() => session.login('alice@example.com', 'correct-horse')}>
        login
      </button>
      <button onClick={() => session.logout()}>logout</button>
    </div>
  );
}

function renderProbe() {
  return render(
    <StrictMode>
      <SessionProvider>
        <Probe />
      </SessionProvider>
    </StrictMode>,
  );
}

const publicUser = {
  id: '1',
  email: 'alice@example.com',
  username: 'alice',
  displayName: 'Alice',
  emailVerifiedAt: '2026-01-01T00:00:00.000Z',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const privateProfile = { ...publicUser, bio: null, avatarUrl: null, updatedAt: publicUser.createdAt };

beforeEach(() => {
  global.fetch = jest.fn();
});

describe('SessionProvider silent refresh', () => {
  it('hydrates the session when refresh and /users/me both succeed', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { accessToken: 'tok', expiresIn: 900 } }),
      })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: privateProfile }) });

    renderProbe();

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(screen.getByTestId('user')).toHaveTextContent('Alice');
  });

  it('calls /api/auth/refresh exactly once even under StrictMode', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ error: { code: 'INVALID_REFRESH_TOKEN', message: 'nope' } }),
    });

    renderProbe();

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
    const refreshCalls = (global.fetch as jest.Mock).mock.calls.filter(
      ([url]) => url === '/api/auth/refresh',
    );
    expect(refreshCalls).toHaveLength(1);
  });

  it('goes to unauthenticated with no /users/me call when refresh fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: { code: 'INVALID_REFRESH_TOKEN', message: 'nope' } }),
    });

    renderProbe();

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
    const meCalls = (global.fetch as jest.Mock).mock.calls.filter(([url]) => url === '/api/users/me');
    expect(meCalls).toHaveLength(0);
  });
});

describe('SessionProvider login/logout', () => {
  it('login success sets authenticated state from the login response directly', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: { code: 'INVALID_REFRESH_TOKEN', message: 'nope' } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { accessToken: 'tok', expiresIn: 900, user: publicUser },
        }),
      });

    const user = userEvent.setup();
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));

    await user.click(screen.getByRole('button', { name: 'login' }));

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(screen.getByTestId('user')).toHaveTextContent('Alice');
  });

  it('logout clears state to unauthenticated', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { accessToken: 'tok', expiresIn: 900 } }),
      })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: privateProfile }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ data: { loggedOut: true } }) });

    const user = userEvent.setup();
    renderProbe();
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));

    await user.click(screen.getByRole('button', { name: 'logout' }));

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unauthenticated'));
    expect(screen.getByTestId('user')).toHaveTextContent('none');
  });
});
