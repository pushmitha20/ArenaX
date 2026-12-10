import { Provider } from 'react-redux';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createAppStore } from '../src/app/store';
import { RootNavigator } from '../src/app/navigation/RootNavigator';
import { ThemeProvider } from '../src/shared/theme/ThemeProvider';
import { secureSession } from '../src/shared/storage/secureSession';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('../src/shared/storage/secureSession', () => ({
  secureSession: { read: jest.fn(), write: jest.fn(), clear: jest.fn() },
}));
const originalFetch = global.fetch;
const fetchMock = jest.fn();
const user = {
  id: 1,
  username: 'emilys',
  firstName: 'Emily',
  lastName: 'Johnson',
  email: 'emily@example.com',
  password: 'provider-secret',
};
const tokens = { accessToken: 'test-access', refreshToken: 'test-refresh' };
function response(body: unknown, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}
beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  global.fetch = fetchMock;
  jest.mocked(secureSession.read).mockResolvedValue(null);
  jest.mocked(secureSession.write).mockResolvedValue(undefined);
  jest.mocked(secureSession.clear).mockResolvedValue(undefined);
});
afterAll(() => {
  global.fetch = originalFetch;
});
function renderApplication() {
  const appStore = createAppStore();
  render(
    <Provider store={appStore}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>,
  );
  return appStore;
}
async function login() {
  await screen.findByText('Welcome to ArenaX');
  fetchMock
    .mockResolvedValueOnce(response({ ...user, ...tokens }))
    .mockResolvedValueOnce(response(user));
  fireEvent.press(screen.getByRole('button', { name: 'Use public demo credentials' }));
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('Find your next favourite.');
}
it('gates all navigation until saved-session validation completes', async () => {
  let resolve!: (value: typeof tokens | null) => void;
  jest.mocked(secureSession.read).mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const store = renderApplication();
  expect(screen.queryByText('Welcome to ArenaX')).toBeNull();
  expect(screen.queryByText('Find your next favourite.')).toBeNull();
  await act(async () => {
    resolve(null);
  });
  await screen.findByText('Welcome to ArenaX');
  expect(store.getState().auth.initialization).toBe('ready');
});
it('shows retry instead of authenticated screens during an offline restoration', async () => {
  jest.mocked(secureSession.read).mockResolvedValue(tokens);
  fetchMock.mockRejectedValueOnce(new Error('offline'));
  const store = renderApplication();
  await screen.findByText('Session could not be restored');
  expect(store.getState().auth.user).toBeNull();
  expect(secureSession.clear).not.toHaveBeenCalled();
  fetchMock.mockResolvedValueOnce(response(user));
  fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText('Find your next favourite.');
});
it('validates empty login fields without making an API request', async () => {
  const store = renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('Enter your username.');
  await screen.findByText('Enter your password.');
  expect(fetchMock).not.toHaveBeenCalled();
  expect(store.getState().auth.status).toBe('signedOut');
});
it('toggles password visibility and shows incorrect-credential errors', async () => {
  const store = renderApplication();
  await screen.findByText('Welcome to ArenaX');
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  fireEvent.press(screen.getByRole('button', { name: 'Hide password' }));
  fireEvent.press(screen.getByRole('button', { name: 'Use public demo credentials' }));
  fetchMock.mockResolvedValueOnce(response({ message: 'Invalid credentials' }, 400));
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('Incorrect username or password. Please try again.');
  expect(store.getState().auth.status).toBe('signedOut');
});
it('validates registration and explains the successful simulated response on Login', async () => {
  const store = renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
  await screen.findByText('Create your account');
  fireEvent.changeText(screen.getByLabelText('First name'), 'Alex');
  fireEvent.changeText(screen.getByLabelText('Last name'), 'Morgan');
  fireEvent.changeText(screen.getByLabelText('Username'), 'alex.morgan');
  fireEvent.changeText(screen.getByLabelText('Email address'), 'bad-email');
  fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
  fireEvent.changeText(screen.getByLabelText('Confirm password'), 'different');
  fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  await screen.findByText('Enter a valid email address.');
  await screen.findByText('Passwords must match.');
  expect(fetchMock).not.toHaveBeenCalled();
  fireEvent.changeText(screen.getByLabelText('Email address'), 'alex@example.com');
  fireEvent.changeText(screen.getByLabelText('Confirm password'), 'password123');
  fetchMock.mockResolvedValueOnce(
    response({ id: 209, username: 'alex.morgan', firstName: 'Alex', lastName: 'Morgan' }, 201),
  );
  fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  await screen.findByText('Demo registration complete');
  expect(screen.getByText(/No permanent account was created/)).toBeTruthy();
  expect(store.getState().auth.status).toBe('signedOut');
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it('signs in, preserves ID-only detail routes, shows profile and confirms logout', async () => {
  const store = renderApplication();
  await login();
  expect(store.getState().auth.status).toBe('authenticated');
  expect(screen.getByText('WELCOME, Emily Johnson')).toBeTruthy();
  expect(screen.queryByText('Welcome to ArenaX')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Preview team details screen' }));
  await screen.findByText('Team ID: foundation-preview');
  fireEvent.press(screen.getByRole('button', { name: 'Go back' }));
  await screen.findByText('Find your next favourite.');
  fireEvent.press(screen.getByLabelText('Favourite teams'));
  await screen.findByText('Close to the heart.');
  fireEvent.press(screen.getByRole('button', { name: 'Preview team details screen' }));
  await screen.findByText('Team ID: foundation-preview');
  fireEvent.press(screen.getByLabelText('Profile and appearance'));
  await screen.findByText('Your corner.');
  expect(screen.getByText('Emily Johnson')).toBeTruthy();
  expect(screen.getByText('@emilys')).toBeTruthy();
  expect(screen.getByText('emily@example.com')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Log out' }));
  expect(store.getState().auth.status).toBe('authenticated');
  fireEvent.press(screen.getByRole('button', { name: 'Stay signed in' }));
  fireEvent.press(screen.getByRole('button', { name: 'Log out' }));
  fireEvent.press(screen.getByRole('button', { name: 'Confirm logout' }));
  await waitFor(() => expect(store.getState().auth.status).toBe('signedOut'));
  await screen.findByText('Welcome to ArenaX');
  expect(screen.queryByText('Your corner.')).toBeNull();
  expect(screen.queryByText('Find your next favourite.')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Go back' })).toBeNull();
  expect(secureSession.clear).toHaveBeenCalled();
});
it('keeps registration disabled during a pending request and prevents duplicate submissions', async () => {
  renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
  await screen.findByText('Create your account');
  for (const [label, value] of [
    ['First name', 'Alex'],
    ['Last name', 'Morgan'],
    ['Username', 'alex.morgan'],
    ['Email address', 'alex@example.com'],
    ['Password', 'password123'],
    ['Confirm password', 'password123'],
  ])
    fireEvent.changeText(screen.getByLabelText(label!), value!);
  let resolve!: (value: ReturnType<typeof response>) => void;
  fetchMock.mockReturnValueOnce(
    new Promise((done) => {
      resolve = done;
    }),
  );
  const register = screen.getByRole('button', { name: 'Register' });
  fireEvent.press(register);
  fireEvent.press(register);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  expect(screen.getByRole('button', { name: 'Register' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Back to sign in' })).toBeDisabled();
  await act(async () => {
    resolve(response({ id: 209, username: 'alex.morgan' }, 201));
  });
  await screen.findByText('Demo registration complete');
});
