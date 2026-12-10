import * as SecureStore from 'expo-secure-store';
import { AuthError, tokensSchema, type SessionTokens } from '../../features/auth/api/authApi';

const TOKEN_KEY = 'arenax.session.v2';
const LEGACY_KEY = 'arenax.session.v1';

async function requireSecureStorage() {
  if (!(await SecureStore.isAvailableAsync())) {
    throw new AuthError(
      'storage',
      'Secure session storage requires a supported Android or iOS device.',
    );
  }
}

// One encrypted entry makes token rotation atomic. Never use AsyncStorage.
async function storageOperation<T>(operation: () => Promise<T>): Promise<T> {
  try {
    await requireSecureStorage();
    return await operation();
  } catch (error) {
    if (error instanceof AuthError) throw error;
    throw new AuthError('storage', 'Could not access secure session storage. Please try again.');
  }
}

export const secureSession = {
  async read(): Promise<SessionTokens | null> {
    return storageOperation(async () => {
      const raw = await SecureStore.getItemAsync(TOKEN_KEY);
      if (raw === null) return null;
      let value: unknown;
      try {
        value = JSON.parse(raw);
      } catch {
        value = null;
      }
      const parsed = tokensSchema.safeParse(value);
      if (parsed.success) return parsed.data;
      // Corruption is local invalid data, not a network authentication failure.
      await secureSession.clear();
      return null;
    });
  },
  async write(tokens: SessionTokens): Promise<void> {
    return storageOperation(async () => {
      const parsed = tokensSchema.safeParse(tokens);
      if (!parsed.success)
        throw new AuthError(
          'storage',
          'Could not save this session securely. Please sign in again.',
        );
      await SecureStore.setItemAsync(TOKEN_KEY, JSON.stringify(parsed.data), {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    });
  },
  async clear(): Promise<void> {
    return storageOperation(async () => {
      const results = await Promise.allSettled([
        SecureStore.deleteItemAsync(TOKEN_KEY),
        SecureStore.deleteItemAsync(LEGACY_KEY),
      ]);
      if (results.some((result) => result.status === 'rejected')) {
        throw new AuthError(
          'storage',
          'Could not clear saved credentials. Please retry logout before closing the app.',
        );
      }
    });
  },
};
