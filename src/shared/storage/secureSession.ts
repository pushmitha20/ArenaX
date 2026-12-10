import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'arenax.session.v1';

async function requireSecureStorage() {
  if (!(await SecureStore.isAvailableAsync())) {
    throw new Error('Secure session storage requires a supported Android or iOS device.');
  }
}

// Phase 2's authentication adapter will own token refresh and validation.
// Never fall back to unencrypted AsyncStorage for credentials.
export const secureSession = {
  async read(): Promise<string | null> {
    await requireSecureStorage();
    return SecureStore.getItemAsync(TOKEN_KEY);
  },
  async write(token: string): Promise<void> {
    await requireSecureStorage();
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  async clear(): Promise<void> {
    await requireSecureStorage();
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },
};
