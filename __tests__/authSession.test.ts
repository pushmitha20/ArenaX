import { authApi, AuthError, type AuthUser } from '../src/features/auth/api/authApi';
import { createSessionService } from '../src/features/auth/services/sessionService';
import { createAppStore } from '../src/app/store';
import {
  logout,
  restoreSession,
  signIn,
  validateSession,
} from '../src/features/auth/store/authThunks';
import { toggleFavourite } from '../src/features/favourites/store/favouritesSlice';
import { userDisplayName, userInitials } from '../src/features/auth/userDisplay';

const user: AuthUser = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily@example.com',
};
const tokens = { accessToken: 'private-test-access', refreshToken: 'private-test-refresh' };
const rotated = { accessToken: 'private-new-access', refreshToken: 'private-new-refresh' };
const credentials = { username: 'emilys', password: 'private-test-password' };
const unauthorized = () => new AuthError('unauthorized', 'Session expired.');
function setup(memoryOnly = false) {
  const api: jest.Mocked<typeof authApi> = {
    login: jest.fn().mockResolvedValue({ user, tokens }),
    me: jest.fn().mockResolvedValue(user),
    refresh: jest.fn().mockResolvedValue(rotated),
    register: jest.fn(),
  };
  let saved: typeof tokens | null = null;
  const storage = {
    read: jest.fn(async () => saved),
    write: jest.fn(async (value: typeof tokens) => {
      saved = value;
    }),
    clear: jest.fn(async () => {
      saved = null;
    }),
  };
  const session = createSessionService(api, storage, memoryOnly);
  const store = createAppStore(session);
  return { api, storage, session, store };
}

it('starts gated, logs in only after /me and secure write, and restores in a fresh store', async () => {
  const { api, storage, store } = setup();
  expect(store.getState().auth.initialization).toBe('idle');
  await store.dispatch(restoreSession());
  await store.dispatch(signIn(credentials));
  expect(store.getState().auth).toMatchObject({
    initialization: 'ready',
    status: 'authenticated',
    user,
  });
  expect(api.me).toHaveBeenCalledWith(tokens.accessToken);
  expect(storage.write).toHaveBeenCalledWith(tokens);
  const restarted = createAppStore(createSessionService(api, storage, false));
  await restarted.dispatch(restoreSession());
  expect(restarted.getState().auth.user).toEqual(user);
  const state = JSON.stringify(store.getState());
  expect(state).not.toContain('private-');
  expect(state).not.toContain('password');
});
it('blocks duplicate login requests', async () => {
  const { api, store } = setup();
  await store.dispatch(restoreSession());
  let resolve!: (value: { user: AuthUser; tokens: typeof tokens }) => void;
  api.login.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const first = store.dispatch(signIn(credentials));
  await store.dispatch(signIn(credentials));
  await Promise.resolve();
  expect(store.getState().auth.status).toBe('signingIn');
  expect(api.login).toHaveBeenCalledTimes(1);
  resolve({ user, tokens });
  await first;
});
it('uses validated /me identity even when the login response contains a different display name', async () => {
  const { api, store } = setup();
  await store.dispatch(restoreSession());
  api.login.mockResolvedValueOnce({
    user: { ...user, firstName: 'Pushmitha', lastName: 'Test' },
    tokens,
  });
  await store.dispatch(signIn(credentials));
  expect(store.getState().auth.user).toEqual(user);
  expect(userDisplayName(store.getState().auth.user)).toBe('Emily Johnson');
  expect(userInitials(store.getState().auth.user)).toBe('EJ');
});
it('does not save tokens or establish a session when /me rejects a successful login response', async () => {
  const { api, store, storage } = setup();
  await store.dispatch(restoreSession());
  api.me.mockRejectedValueOnce(unauthorized());
  await store.dispatch(signIn(credentials));
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
  expect(storage.write).not.toHaveBeenCalled();
  expect(await storage.read()).toBeNull();
  expect(api.login).toHaveBeenCalledTimes(1);
  expect(api.refresh).not.toHaveBeenCalled();
});
it('keeps invalid login signed out with an actionable error', async () => {
  const { api, store } = setup();
  await store.dispatch(restoreSession());
  api.login.mockRejectedValueOnce(new AuthError('credentials', 'Incorrect username or password.'));
  await store.dispatch(signIn(credentials));
  expect(store.getState().auth).toMatchObject({
    user: null,
    status: 'signedOut',
    error: 'Incorrect username or password.',
  });
});
it('does not authenticate when encrypted storage fails', async () => {
  const { storage, store } = setup();
  await store.dispatch(restoreSession());
  storage.write.mockRejectedValueOnce(new AuthError('storage', 'Storage unavailable.'));
  await store.dispatch(signIn(credentials));
  expect(store.getState().auth.status).toBe('signedOut');
  expect(store.getState().auth.user).toBeNull();
});
it('refreshes an expired access token, validates the new token and persists both tokens', async () => {
  const { api, storage, session } = setup();
  await storage.write(tokens);
  api.me.mockRejectedValueOnce(unauthorized());
  expect(await session.restore()).toEqual(user);
  expect(api.refresh).toHaveBeenCalledWith(tokens.refreshToken);
  expect(api.me).toHaveBeenLastCalledWith(rotated.accessToken);
  expect(await storage.read()).toEqual(rotated);
});
it('clears explicitly invalid refresh sessions', async () => {
  const { api, storage, store } = setup();
  await storage.write(tokens);
  api.me.mockRejectedValueOnce(unauthorized());
  api.refresh.mockRejectedValueOnce(unauthorized());
  await store.dispatch(restoreSession());
  expect(store.getState().auth).toMatchObject({
    initialization: 'ready',
    status: 'signedOut',
    user: null,
  });
  expect(await storage.read()).toBeNull();
});
it.each(['network', 'server', 'response'] as const)(
  'preserves stored credentials on a temporary %s failure at startup',
  async (kind) => {
    const { api, storage, store } = setup();
    await storage.write(tokens);
    api.me.mockRejectedValueOnce(new AuthError(kind, 'Please retry.'));
    await store.dispatch(restoreSession());
    expect(store.getState().auth).toMatchObject({
      initialization: 'error',
      user: null,
      failedOperation: 'restore',
    });
    expect(storage.clear).not.toHaveBeenCalled();
    expect(await storage.read()).toEqual(tokens);
    await store.dispatch(restoreSession());
    expect(store.getState().auth.status).toBe('authenticated');
  },
);
it('preserves credentials when refresh cannot reach the server', async () => {
  const { api, storage, session } = setup();
  await storage.write(tokens);
  api.me.mockRejectedValueOnce(unauthorized());
  api.refresh.mockRejectedValueOnce(new AuthError('network', 'Offline.'));
  await expect(session.restore()).rejects.toMatchObject({ kind: 'network' });
  expect(await storage.read()).toEqual(tokens);
  expect(storage.clear).not.toHaveBeenCalled();
});
it('keeps an already validated user during temporary revalidation failure', async () => {
  const { api, store, storage } = setup();
  await store.dispatch(restoreSession());
  await store.dispatch(signIn(credentials));
  api.me.mockRejectedValueOnce(new AuthError('network', 'Offline.'));
  await store.dispatch(validateSession());
  expect(store.getState().auth).toMatchObject({
    status: 'authenticated',
    user,
    error: 'Offline.',
    validating: false,
  });
  expect(storage.clear).not.toHaveBeenCalled();
});
it('clears account state and credentials on logout', async () => {
  const { store, storage } = setup();
  await store.dispatch(restoreSession());
  await store.dispatch(signIn(credentials));
  store.dispatch(toggleFavourite({ id: '133604', name: 'Arsenal' }));
  await store.dispatch(logout());
  expect(store.getState().auth).toMatchObject({
    status: 'signedOut',
    user: null,
    initialization: 'ready',
  });
  expect(store.getState().favourites.teams).toEqual([]);
  expect(await storage.read()).toBeNull();
});
it('blocks navigation after a failed logout and supports retry', async () => {
  const { store, storage } = setup();
  await store.dispatch(restoreSession());
  await store.dispatch(signIn(credentials));
  storage.clear.mockRejectedValueOnce(new AuthError('storage', 'Retry logout.'));
  await store.dispatch(logout());
  expect(store.getState().auth).toMatchObject({
    user: null,
    status: 'signedOut',
    initialization: 'error',
    failedOperation: 'logout',
  });
  await store.dispatch(signIn(credentials));
  expect(store.getState().auth.initialization).toBe('error');
  await store.dispatch(logout());
  expect(store.getState().auth.initialization).toBe('ready');
  expect(await storage.read()).toBeNull();
});
it('serializes an in-flight refresh with logout so it cannot resurrect the session', async () => {
  const { store, storage, api } = setup();
  await store.dispatch(restoreSession());
  await store.dispatch(signIn(credentials));
  api.me.mockRejectedValueOnce(unauthorized());
  let resolve!: (value: typeof tokens) => void;
  api.refresh.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const validation = store.dispatch(validateSession());
  // Allow the queued read, /me rejection and refresh to begin.
  for (let i = 0; i < 10; i++) await Promise.resolve();
  expect(api.refresh).toHaveBeenCalledTimes(1);
  const loggingOut = store.dispatch(logout());
  expect(store.getState().auth.user).toBeNull();
  resolve(rotated);
  await Promise.all([validation, loggingOut]);
  expect(store.getState().auth.status).toBe('signedOut');
  expect(await storage.read()).toBeNull();
});
it('uses memory-only browser sessions that disappear in a fresh service', async () => {
  const { session, storage, api } = setup(true);
  expect(await session.login(credentials)).toEqual(user);
  expect(await session.restore()).toEqual(user);
  expect(storage.write).not.toHaveBeenCalled();
  expect(await createSessionService(api, storage, true).restore()).toBeNull();
  await session.logout();
  expect(await session.restore()).toBeNull();
  expect(storage.clear).not.toHaveBeenCalled();
});
it('handles missing optional profile fields', () => {
  const minimal = { id: 1, username: 'athlete' };
  expect(userDisplayName(minimal)).toBe('athlete');
  expect(userInitials(minimal)).toBe('AT');
  expect(userDisplayName(null)).toBe('ArenaX athlete');
});
