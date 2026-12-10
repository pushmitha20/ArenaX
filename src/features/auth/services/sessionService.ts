import { Platform } from 'react-native';
import { secureSession } from '../../../shared/storage/secureSession';
import { authApi, AuthError, type SessionTokens } from '../api/authApi';
import type { LoginValues } from '../validation/authSchemas';

export function createSessionService(
  api = authApi,
  storage = secureSession,
  memoryOnly = Platform.OS === 'web',
) {
  let memoryTokens: SessionTokens | null = null;
  let tail: Promise<unknown> = Promise.resolve();
  // Serialize storage mutations: a late refresh must never resurrect a logout.
  function serial<T>(operation: () => Promise<T>): Promise<T> {
    const next = tail.then(operation, operation);
    tail = next.catch(() => undefined);
    return next;
  }
  const read = () => (memoryOnly ? Promise.resolve(memoryTokens) : storage.read());
  const write = async (tokens: SessionTokens) => {
    if (memoryOnly) memoryTokens = tokens;
    else await storage.write(tokens);
  };
  const clear = async () => {
    memoryTokens = null;
    if (!memoryOnly) await storage.clear();
  };

  return {
    login: (values: LoginValues) =>
      serial(async () => {
        const { tokens } = await api.login(values);
        // Validate the token with /me before exposing any authenticated screen.
        const user = await api.me(tokens.accessToken);
        await write(tokens);
        return user;
      }),
    restore: () =>
      serial(async () => {
        const tokens = await read();
        if (!tokens) return null;
        try {
          return await api.me(tokens.accessToken);
        } catch (error) {
          if (!(error instanceof AuthError) || error.kind !== 'unauthorized') throw error;
        }
        try {
          const refreshed = await api.refresh(tokens.refreshToken);
          await write(refreshed);
          return await api.me(refreshed.accessToken);
        } catch (error) {
          // Only an explicit auth rejection invalidates saved credentials.
          // Network, service and storage failures preserve them for retry.
          if (!(error instanceof AuthError) || error.kind !== 'unauthorized') throw error;
          await clear();
          return null;
        }
      }),
    logout: () => serial(clear),
  };
}

export type SessionService = ReturnType<typeof createSessionService>;
