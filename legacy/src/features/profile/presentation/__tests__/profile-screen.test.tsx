import { StrictMode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionProvider } from '@/src/features/auth/application/session-context';
import { SiteHeader } from '@/src/shared/presentation/layout/site-header';
import { ProfileScreen } from '../profile-screen';

const profile = {
  id: '1',
  email: 'alice@example.com',
  username: 'alice',
  displayName: 'Alice',
  bio: 'Old bio',
  avatarUrl: null,
  emailVerifiedAt: '2026-01-01',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
};

type RouteHandler = (init?: RequestInit) => { status: number; body: unknown } | Promise<{ status: number; body: unknown }>;

/** URL-keyed fetch router — immune to call-ordering, unlike mockResolvedValueOnce chains. */
function mockFetchRoutes(routes: Record<string, RouteHandler>) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const key = `${init?.method ?? 'GET'} ${url}`;
    const handler = routes[key];
    if (!handler) throw new Error(`No mock route for: ${key}`);
    const { status, body } = await handler(init);
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => body,
    };
  }) as unknown as typeof fetch;
  return calls;
}

const sessionRoutes: Record<string, RouteHandler> = {
  'POST /api/auth/refresh': () => ({
    status: 200,
    body: { data: { accessToken: 'tok-1', expiresIn: 900 } },
  }),
  'GET /api/users/me': () => ({ status: 200, body: { data: profile } }),
};

function renderScreen(extraRoutes: Record<string, RouteHandler> = {}) {
  const calls = mockFetchRoutes({ ...sessionRoutes, ...extraRoutes });
  render(
    <StrictMode>
      <SessionProvider>
        <SiteHeader />
        <ProfileScreen />
      </SessionProvider>
    </StrictMode>,
  );
  return calls;
}

describe('ProfileScreen', () => {
  it('loads the profile on mount and populates the fields', async () => {
    renderScreen();

    expect(await screen.findByLabelText('Display name')).toHaveValue('Alice');
    expect(screen.getByLabelText('Bio')).toHaveValue('Old bio');
  });

  it('shows a load-failed state when the profile fetch errors', async () => {
    renderScreen({
      'GET /api/users/me': () => ({
        status: 500,
        body: { error: { code: 'UNKNOWN', message: 'boom' } },
      }),
    });

    expect(
      await screen.findByText('Could not load your profile. Try reloading the page.'),
    ).toBeInTheDocument();
  });

  it('saves trimmed values, sends null for an emptied bio, and updates the header greeting', async () => {
    const calls = renderScreen({
      'PATCH /api/users/me': (init) => {
        const sent = JSON.parse(String(init?.body));
        return {
          status: 200,
          body: { data: { ...profile, displayName: sent.displayName, bio: sent.bio } },
        };
      },
    });

    const user = userEvent.setup();
    const nameInput = await screen.findByLabelText('Display name');

    await user.clear(nameInput);
    await user.type(nameInput, '  Alice Cooper  ');
    await user.clear(screen.getByLabelText('Bio'));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Profile saved.')).toBeInTheDocument();

    const patch = calls.find((c) => c.init?.method === 'PATCH');
    expect(JSON.parse(String(patch?.init?.body))).toEqual({
      displayName: 'Alice Cooper',
      bio: null,
      avatarUrl: null,
    });

    expect(screen.getByText('Hi, Alice Cooper')).toBeInTheDocument();
  });

  it('blocks an empty display name client-side without a PATCH', async () => {
    const calls = renderScreen();
    const user = userEvent.setup();

    await user.clear(await screen.findByLabelText('Display name'));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Display name is required.')).toBeInTheDocument();
    expect(calls.some((c) => c.init?.method === 'PATCH')).toBe(false);
  });

  it('rejects a non-image avatar file client-side without calling presign', async () => {
    const calls = renderScreen();
    // applyAccept: false — the OS file dialog's filter is advisory (a user can
    // pick "All files"), so the component's own type check must still fire.
    const user = userEvent.setup({ applyAccept: false });
    await screen.findByLabelText('Display name');

    const file = new File(['<svg/>'], 'evil.svg', { type: 'image/svg+xml' });
    await user.upload(screen.getByLabelText('Avatar'), file);

    expect(
      await screen.findByText('Avatar must be a JPEG, PNG, WebP or GIF image.'),
    ).toBeInTheDocument();
    expect(calls.some((c) => c.url === '/api/uploads/presign')).toBe(false);
  });

  it('shows the upload-failed banner when the bucket PUT fails, and keeps the old avatar', async () => {
    const calls = renderScreen({
      'POST /api/uploads/presign': () => ({
        status: 201,
        body: {
          data: {
            uploadUrl: 'https://bucket.example/put-here',
            publicUrl: 'https://cdn.example/new-avatar.png',
            expiresInSeconds: 300,
            key: 'avatars/1/x.png',
          },
        },
      }),
      'PUT https://bucket.example/put-here': () => ({ status: 500, body: {} }),
      'PATCH /api/users/me': (init) => ({
        status: 200,
        body: { data: { ...profile, ...JSON.parse(String(init?.body)) } },
      }),
    });

    const user = userEvent.setup();
    await screen.findByLabelText('Display name');

    const file = new File(['png-bytes'], 'me.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Avatar'), file);

    expect(
      await screen.findByText(
        'The image upload did not complete. Your other changes were not affected.',
      ),
    ).toBeInTheDocument();

    // A subsequent save must not carry the failed upload's URL.
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await screen.findByText('Profile saved.');
    const patch = calls.find((c) => c.init?.method === 'PATCH');
    expect(JSON.parse(String(patch?.init?.body)).avatarUrl).toBeNull();
  });

  it('uploads a valid avatar to the presigned URL and saves its public URL', async () => {
    const calls = renderScreen({
      'POST /api/uploads/presign': () => ({
        status: 201,
        body: {
          data: {
            uploadUrl: 'https://bucket.example/put-here',
            publicUrl: 'https://cdn.example/new-avatar.png',
            expiresInSeconds: 300,
            key: 'avatars/1/x.png',
          },
        },
      }),
      'PUT https://bucket.example/put-here': () => ({ status: 200, body: {} }),
      'PATCH /api/users/me': (init) => ({
        status: 200,
        body: { data: { ...profile, ...JSON.parse(String(init?.body)) } },
      }),
    });

    const user = userEvent.setup();
    await screen.findByLabelText('Display name');

    const file = new File(['png-bytes'], 'me.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText('Avatar'), file);

    await waitFor(() =>
      expect(calls.some((c) => c.url === 'https://bucket.example/put-here')).toBe(true),
    );

    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await screen.findByText('Profile saved.');

    const patch = calls.find((c) => c.init?.method === 'PATCH');
    expect(JSON.parse(String(patch?.init?.body)).avatarUrl).toBe(
      'https://cdn.example/new-avatar.png',
    );
  });

  it('retries once through a silent refresh when the PATCH hits a 401 (expired token)', async () => {
    let patchAttempts = 0;
    const calls = renderScreen({
      'PATCH /api/users/me': (init) => {
        patchAttempts += 1;
        if (patchAttempts === 1) {
          return { status: 401, body: { error: { code: 'UNAUTHORIZED', message: 'nope' } } };
        }
        return {
          status: 200,
          body: { data: { ...profile, ...JSON.parse(String(init?.body)) } },
        };
      },
    });

    const user = userEvent.setup();
    await screen.findByLabelText('Display name');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Profile saved.')).toBeInTheDocument();
    expect(patchAttempts).toBe(2);
    // The retry's refresh call, beyond the mount-time silent refresh.
    expect(calls.filter((c) => c.url === '/api/auth/refresh').length).toBeGreaterThanOrEqual(2);
  });
});
