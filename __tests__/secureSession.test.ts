import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { secureSession } from '../src/shared/storage/secureSession';

jest.mock('expo-secure-store', () => ({
  isAvailableAsync: jest.fn(),
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'when-unlocked-device-only',
}));
const tokens = { accessToken: 'test-access', refreshToken: 'test-refresh' };
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(SecureStore.isAvailableAsync).mockResolvedValue(true);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
  jest.mocked(SecureStore.setItemAsync).mockResolvedValue(undefined);
  jest.mocked(SecureStore.deleteItemAsync).mockResolvedValue(undefined);
});
it('refuses insecure fallback when native encrypted storage is unavailable', async () => {
  jest.mocked(SecureStore.isAvailableAsync).mockResolvedValue(false);
  await expect(secureSession.write(tokens)).rejects.toThrow('supported Android or iOS');
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});
it('writes and reads an atomic encrypted token pair with device-only accessibility', async () => {
  await secureSession.write(tokens);
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
    'arenax.session.v2',
    JSON.stringify(tokens),
    {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    },
  );
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue(JSON.stringify(tokens));
  expect(await secureSession.read()).toEqual(tokens);
  await secureSession.clear();
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('arenax.session.v2');
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('arenax.session.v1');
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});
it.each(['not json', '{"accessToken":"only-one-token"}', 'null'])(
  'clears corrupted session data: %s',
  async (raw) => {
    jest.mocked(SecureStore.getItemAsync).mockResolvedValue(raw);
    expect(await secureSession.read()).toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
  },
);
it('returns null for an empty keychain', async () => {
  expect(await secureSession.read()).toBeNull();
});
it('sanitizes native storage errors', async () => {
  jest
    .mocked(SecureStore.setItemAsync)
    .mockRejectedValue(new Error('native error containing secret'));
  await expect(secureSession.write(tokens)).rejects.toThrow(
    'Could not access secure session storage.',
  );
});
it('surfaces failed deletion while attempting every credential key', async () => {
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('device locked'));
  await expect(secureSession.clear()).rejects.toThrow('Could not clear saved credentials');
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
});
