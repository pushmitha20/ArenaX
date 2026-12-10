import * as SecureStore from 'expo-secure-store';
import { secureSession } from '../src/shared/storage/secureSession';

jest.mock('expo-secure-store', () => ({
  isAvailableAsync: jest.fn(),
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

it('does not write credentials when secure storage is unavailable', async () => {
  jest.mocked(SecureStore.isAvailableAsync).mockResolvedValue(false);
  await expect(secureSession.write('test-only-token')).rejects.toThrow('supported Android or iOS');
  expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
});

it('uses native encrypted storage for the session lifecycle', async () => {
  jest.mocked(SecureStore.isAvailableAsync).mockResolvedValue(true);
  jest.mocked(SecureStore.getItemAsync).mockResolvedValue('test-only-token');
  await secureSession.write('test-only-token');
  expect(await secureSession.read()).toBe('test-only-token');
  await secureSession.clear();
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('arenax.session.v1', 'test-only-token');
  expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('arenax.session.v1');
});
