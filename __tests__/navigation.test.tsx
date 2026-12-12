import AsyncStorage from '@react-native-async-storage/async-storage';
import { sportsApi } from '../src/features/sports/api/sportsApi';
import { arsenal, chelsea, hawks, emirates, jsonResponse } from './fixtures/sports';
import { Provider } from 'react-redux';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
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
const stores: ReturnType<typeof createAppStore>[] = [];
beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  fetchMock.mockReset();
  fetchMock.mockImplementation(async (input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('search_all_teams.php'))
      return jsonResponse({ teams: url.includes('NBA') ? [hawks] : [arsenal, chelsea] });
    if (url.includes('lookupteam.php')) return jsonResponse({ teams: [arsenal] });
    if (url.includes('lookupvenue.php')) return jsonResponse({ venues: [emirates] });
    throw new Error('Unexpected test request');
  });
  global.fetch = fetchMock;
  jest.mocked(secureSession.read).mockResolvedValue(null);
  jest.mocked(secureSession.write).mockResolvedValue(undefined);
  jest.mocked(secureSession.clear).mockResolvedValue(undefined);
});
afterEach(async () => {
  cleanup();
  stores.splice(0).forEach((store) => store.dispatch(sportsApi.util.resetApiState()));
  await new Promise((resolve) => setTimeout(resolve, 0));
});
afterAll(() => {
  global.fetch = originalFetch;
});
function renderApplication() {
  const appStore = createAppStore();
  stores.push(appStore);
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
async function registerSuccessfully() {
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
  fetchMock.mockResolvedValueOnce(
    response({ id: 209, username: 'alex.morgan', firstName: 'Alex', lastName: 'Morgan' }, 201),
  );
  fireEvent.press(screen.getByRole('button', { name: 'Register' }));
  await screen.findByText('Registration successful!');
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
  await screen.findByText(
    'Incorrect username or password. DummyJSON registration is simulated, so newly registered credentials cannot sign in. Select "Use public demo credentials", then tap "Sign In".',
  );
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
  await screen.findByText('Registration successful!');
  expect(
    screen.getByText(
      'This is a demo registration. Sign in with our public test account to start exploring ArenaX.',
    ),
  ).toBeTruthy();
  expect(store.getState().auth.status).toBe('signedOut');
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it('dismisses the registration success banner without showing it again on return', async () => {
  renderApplication();
  await registerSuccessfully();
  fireEvent.press(screen.getByRole('button', { name: 'Dismiss success notification' }));
  expect(screen.queryByText('Registration successful!')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
  await screen.findByText('Create your account');
  fireEvent.press(screen.getByRole('button', { name: 'Back to sign in' }));
  await screen.findByText('Welcome to ArenaX');
  expect(screen.queryByText('Registration successful!')).toBeNull();
});
it('fills the public demo from the success banner while keeping its password masked', async () => {
  renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  await registerSuccessfully();
  fireEvent.press(screen.getByRole('button', { name: 'Use demo credentials' }));
  expect(screen.getByLabelText('Username').props.value).toBe('emilys');
  expect(screen.getByLabelText('Password').props.value).toBe('emilyspass');
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  expect(screen.queryByText('Registration successful!')).toBeNull();
  expect(screen.getByRole('button', { name: 'Use public demo credentials' })).toBeTruthy();
});
it('starts both registration passwords hidden and toggles them independently', async () => {
  renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
  await screen.findByText('Create your account');
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  expect(screen.getByLabelText('Confirm password').props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  expect(screen.getByLabelText('Confirm password').props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Show confirm password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  expect(screen.getByLabelText('Confirm password').props.secureTextEntry).toBe(false);
  fireEvent.press(screen.getByRole('button', { name: 'Hide password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  expect(screen.getByLabelText('Confirm password').props.secureTextEntry).toBe(false);
  fireEvent.press(screen.getByRole('button', { name: 'Hide confirm password' }));
  expect(screen.getByLabelText('Confirm password').props.secureTextEntry).toBe(true);
});
it('synchronizes saved teams across Home, Details and Favourites, then logs out safely', async () => {
  const store = renderApplication();
  await login();
  expect(store.getState().auth.status).toBe('authenticated');
  expect(screen.getByText('WELCOME, Emily')).toBeTruthy();
  await screen.findByRole('button', { name: 'View Arsenal, English Premier League' });
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Save Arsenal to favourites' })).toBeEnabled(),
  );
  fireEvent.press(screen.getByRole('button', { name: 'Save Arsenal to favourites' }));
  expect(screen.queryByText('Behind the badge.')).toBeNull();
  expect(store.getState().favourites.teams).toHaveLength(1);
  fireEvent.press(screen.getByRole('button', { name: 'View Arsenal, English Premier League' }));
  await screen.findByText('At a glance');
  fireEvent.press(screen.getByRole('button', { name: 'Remove Arsenal from favourites' }));
  expect(store.getState().favourites.teams).toHaveLength(0);
  fireEvent.press(screen.getByRole('button', { name: 'Save Arsenal to favourites' }));
  fireEvent.press(screen.getByRole('button', { name: 'Go back' }));
  await screen.findByText('Find your next favourite.');
  expect(screen.getByRole('button', { name: 'Remove Arsenal from favourites' })).toBeTruthy();
  const requestsBeforeFavourites = fetchMock.mock.calls.length;
  fireEvent.press(screen.getByLabelText('Favourite teams'));
  await screen.findByText('1 saved team');
  expect(fetchMock).toHaveBeenCalledTimes(requestsBeforeFavourites);
  fireEvent.press(screen.getByRole('button', { name: 'View Arsenal, English Premier League' }));
  await screen.findByText('Behind the badge.');
  fireEvent.press(screen.getByLabelText('Profile and appearance'));
  await screen.findByText('Your corner.');
  expect(screen.getByText('Emily Johnson')).toBeTruthy();
  expect(screen.getByText('@emilys')).toBeTruthy();
  expect(screen.getByText('emily@example.com')).toBeTruthy();
  expect(screen.getByLabelText('Profile initials: EJ')).toBeTruthy();
  expect(store.getState().auth.user).toMatchObject({
    id: 1,
    firstName: 'Emily',
    email: 'emily@example.com',
  });
  await waitFor(() => expect(store.getState().favourites.saving).toBe(false));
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
  expect(await AsyncStorage.getItem('@arenax/favourites/v1/1')).toContain('Arsenal');
});
it('debounces local search, clears no-match results and preserves query across cached league changes', async () => {
  renderApplication();
  await login();
  await screen.findByRole('button', { name: 'View Chelsea, English Premier League' });
  const input = screen.getByLabelText('Smart Search');
  const initialRequests = fetchMock.mock.calls.length;
  fireEvent.changeText(input, 'A');
  fireEvent.changeText(input, ' ARS ');
  expect(screen.getByLabelText('Smart Search').props.value).toBe(' ARS ');
  expect(screen.getByRole('button', { name: 'View Chelsea, English Premier League' })).toBeTruthy();
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });
  await waitFor(() =>
    expect(
      screen.queryByRole('button', { name: 'View Chelsea, English Premier League' }),
    ).toBeNull(),
  );
  expect(fetchMock).toHaveBeenCalledTimes(initialRequests);
  fireEvent.changeText(input, 'nonexistent');
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });
  await screen.findByText('No teams found');
  fireEvent.press(screen.getByRole('button', { name: 'Clear Search' }));
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });
  await screen.findByRole('button', { name: 'View Chelsea, English Premier League' });
  fireEvent.changeText(input, 'hawks');
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });
  await screen.findByText('No teams found');
  fireEvent.press(screen.getByRole('button', { name: 'NBA' }));
  await screen.findByRole('button', { name: 'View Atlanta Hawks, NBA' });
  expect(screen.getByLabelText('Smart Search').props.value).toBe('hawks');
  expect(screen.queryByRole('button', { name: 'View Arsenal, English Premier League' })).toBeNull();
  const withNba = fetchMock.mock.calls.length;
  fireEvent.press(screen.getByRole('button', { name: 'Premier League' }));
  await screen.findByText('No teams found');
  fireEvent.press(screen.getByRole('button', { name: 'NBA' }));
  await screen.findByRole('button', { name: 'View Atlanta Hawks, NBA' });
  expect(fetchMock).toHaveBeenCalledTimes(withNba);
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
  await screen.findByText('Registration successful!');
});
