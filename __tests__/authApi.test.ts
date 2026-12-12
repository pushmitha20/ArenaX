import { authApi, AuthError, authErrorMessage } from '../src/features/auth/api/authApi';
const rawUser = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily@example.com',
  password: 'secret',
  bank: { cardNumber: 'secret-card' },
};
const tokens = { accessToken: 'test-access', refreshToken: 'test-refresh' };
const originalFetch = global.fetch;
const fetchMock = jest.fn();
function response(body: unknown, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}
beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});
afterAll(() => {
  global.fetch = originalFetch;
});
it('maps login response and strips tokens and secrets from the user', async () => {
  fetchMock.mockResolvedValue(response({ ...rawUser, ...tokens }));
  const result = await authApi.login({ username: 'emilys', password: 'emilyspass' });
  expect(result.tokens).toEqual(tokens);
  expect(result.user).toEqual({
    id: 1,
    username: 'emilys',
    firstName: 'Emily',
    lastName: 'Johnson',
    email: 'emily@example.com',
  });
  expect(fetchMock).toHaveBeenCalledWith(
    'https://dummyjson.com/auth/login',
    expect.objectContaining({
      method: 'POST',
      credentials: 'omit',
      body: JSON.stringify({ username: 'emilys', password: 'emilyspass', expiresInMins: 30 }),
    }),
  );
});
it('validates /me and strips sensitive provider fields', async () => {
  fetchMock.mockResolvedValue(response(rawUser));
  const user = await authApi.me(tokens.accessToken);
  expect(user).not.toHaveProperty('password');
  expect(user).not.toHaveProperty('bank');
  expect(fetchMock).toHaveBeenCalledWith(
    'https://dummyjson.com/auth/me',
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: 'Bearer test-access' }),
    }),
  );
});
it('posts refresh tokens and validates rotation', async () => {
  fetchMock.mockResolvedValue(response(tokens));
  expect(await authApi.refresh('test-old-refresh')).toEqual(tokens);
  expect(fetchMock).toHaveBeenCalledWith(
    'https://dummyjson.com/auth/refresh',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ refreshToken: 'test-old-refresh', expiresInMins: 30 }),
    }),
  );
});
it('submits simulated registration without confirmation and discards echoed password', async () => {
  fetchMock.mockResolvedValue(response({ ...rawUser, id: 209 }, 201));
  const values = {
    firstName: 'Emily',
    lastName: 'Johnson',
    username: 'emilys',
    email: 'emily@example.com',
    password: 'password123',
    confirmPassword: 'password123',
  };
  expect(await authApi.register(values)).not.toHaveProperty('password');
  const body = JSON.parse(fetchMock.mock.calls[0][1].body);
  expect(body).not.toHaveProperty('confirmPassword');
  expect(fetchMock.mock.calls[0][0]).toBe('https://dummyjson.com/users/add');
});
it.each([400, 401])('handles incorrect login credentials (%s)', async (status) => {
  fetchMock.mockResolvedValue(response({ message: 'raw secret message' }, status));
  await expect(authApi.login({ username: 'x', password: 'x' })).rejects.toMatchObject({
    kind: 'credentials',
    message:
      'Incorrect username or password. DummyJSON registration is simulated, so newly registered credentials cannot sign in. Select "Use public demo credentials", then tap "Sign In".',
  });
});
it('distinguishes explicit authentication rejection from server failure', async () => {
  fetchMock.mockResolvedValueOnce(response({}, 401)).mockResolvedValueOnce(response({}, 503));
  await expect(authApi.me('test-access')).rejects.toMatchObject({ kind: 'unauthorized' });
  await expect(authApi.me('test-access')).rejects.toMatchObject({ kind: 'server' });
});
it('sanitizes network errors and malformed responses', async () => {
  fetchMock.mockRejectedValueOnce(new Error('transport includes credentials'));
  await expect(authApi.me('test-access')).rejects.toMatchObject({ kind: 'network' });
  fetchMock.mockResolvedValueOnce(response({ accessToken: 'secret' }));
  await expect(authApi.login({ username: 'x', password: 'x' })).rejects.toMatchObject({
    kind: 'response',
  });
  fetchMock.mockResolvedValueOnce({
    ok: true,
    json: async () => {
      throw new Error('raw body');
    },
  });
  await expect(authApi.me('test-access')).rejects.toMatchObject({ kind: 'response' });
  expect(authErrorMessage(new Error('raw secret'))).not.toContain('raw secret');
  expect(authErrorMessage(new AuthError('network', 'Connection unavailable'))).toBe(
    'Connection unavailable',
  );
});
it('aborts requests after 15 seconds', async () => {
  jest.useFakeTimers();
  try {
    fetchMock.mockImplementation(
      (_url, options: RequestInit) =>
        new Promise((_resolve, reject) => {
          options.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const result = expect(authApi.me('test-access')).rejects.toMatchObject({ kind: 'network' });
    await jest.advanceTimersByTimeAsync(15000);
    await result;
  } finally {
    jest.useRealTimers();
  }
});
