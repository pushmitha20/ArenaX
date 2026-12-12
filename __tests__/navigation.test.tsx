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
const otherUser = {
  id: 2,
  username: 'michaelw',
  firstName: 'Michael',
  lastName: 'Williams',
  email: 'michael@example.com',
};
const otherTokens = { accessToken: 'other-access', refreshToken: 'other-refresh' };
const simulatedUser = {
  id: 209,
  username: 'pushmitha.simulated',
  firstName: 'Pushmitha',
  lastName: 'Test',
  email: 'pushmitha@example.test',
};
const simulatedPassword = 'registration-only-password';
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
async function fillDemoRegistration() {
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Try demo registration' }));
  await screen.findByText('Demo registration');
  for (const [label, value] of [
    ['First name', simulatedUser.firstName],
    ['Last name', simulatedUser.lastName],
    ['Username', simulatedUser.username],
    ['Email address', simulatedUser.email],
    ['Password', simulatedPassword],
    ['Confirm password', simulatedPassword],
  ])
    fireEvent.changeText(screen.getByLabelText(label!), value!);
}
async function registerSuccessfully(registrationResponse: unknown = simulatedUser) {
  await fillDemoRegistration();
  fetchMock.mockResolvedValueOnce(response(registrationResponse, 201));
  fireEvent.press(screen.getByRole('button', { name: 'Submit demo registration' }));
  await screen.findByText('Demo registration complete');
}
async function logOutFromProfile() {
  fireEvent.press(screen.getByLabelText('Profile and appearance'));
  await screen.findByText('Your corner.');
  fireEvent.press(screen.getByRole('button', { name: 'Log out' }));
  fireEvent.press(screen.getByRole('button', { name: 'Confirm logout' }));
  await screen.findByText('Welcome to ArenaX');
}
it('keeps simulated registration and rejected login signed out until explicit demo sign-in', async () => {
  const store = renderApplication();
  await registerSuccessfully();
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
  expect(secureSession.write).not.toHaveBeenCalled();

  fireEvent.changeText(screen.getByLabelText('Username'), simulatedUser.username);
  fireEvent.changeText(screen.getByLabelText('Password'), simulatedPassword);
  fetchMock.mockResolvedValueOnce(response({ message: 'Invalid credentials' }, 400));
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('Incorrect username or password.');
  expect(
    screen.getByText('No permanent account was created. Sign in with the public demo account.'),
  ).toBeTruthy();
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(screen.queryByText('Find your next favourite.')).toBeNull();
  expect(screen.getByLabelText('Username').props.value).toBe(simulatedUser.username);
  expect(screen.getByLabelText('Password').props.value).toBe(simulatedPassword);
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    'https://dummyjson.com/users/add',
    'https://dummyjson.com/auth/login',
  ]);
  expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toMatchObject({
    username: simulatedUser.username,
    password: simulatedPassword,
  });

  fireEvent.press(screen.getByRole('button', { name: 'Use demo credentials' }));
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Username').props.value).toBe(user.username);
  expect(screen.queryByText(/Incorrect username or password/)).toBeNull();
  fetchMock
    .mockResolvedValueOnce(response({ ...user, ...tokens }))
    .mockResolvedValueOnce(response(user));
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('WELCOME, Emily');
  expect(store.getState().auth).toMatchObject({
    status: 'authenticated',
    user: {
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
  });
  // Provider secrets are stripped even when /me echoes them.
  expect(store.getState().auth.user).not.toHaveProperty('password');
  expect(secureSession.write).toHaveBeenCalledTimes(1);
  expect(secureSession.write).toHaveBeenCalledWith(tokens);
  await waitFor(() => expect(store.getState().favourites.status).toBe('ready'));
  expect(store.getState().favourites.ownerId).toBe(String(user.id));
  expect(await AsyncStorage.getItem(`@arenax/favourites/v1/${simulatedUser.id}`)).toBeNull();

  fireEvent.press(screen.getByLabelText('Profile and appearance'));
  await screen.findByText('Emily Johnson');
  expect(screen.getByText('@emilys')).toBeTruthy();
  expect(screen.getByText('Account ID: 1')).toBeTruthy();
  expect(screen.getByText(user.email)).toBeTruthy();
  expect(screen.getByLabelText('Profile initials: EJ')).toBeTruthy();
  expect(screen.queryByText(/Pushmitha/)).toBeNull();
});
it('ignores session-like registration fields even when its ID and username match the demo account', async () => {
  const store = renderApplication();
  await registerSuccessfully({
    ...simulatedUser,
    id: user.id,
    username: user.username,
    accessToken: 'simulated-access',
    refreshToken: 'simulated-refresh',
  });
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await login();
  expect(screen.getByText('WELCOME, Emily')).toBeTruthy();
  expect(store.getState().auth.user).toMatchObject({
    id: user.id,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
  });
  expect(secureSession.write).toHaveBeenCalledWith(tokens);
  expect(JSON.stringify(store.getState().auth)).not.toContain('simulated-');
});
it("switches authenticated identities and keeps each account's favourites isolated", async () => {
  const store = renderApplication();
  await login();
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Add Arsenal to favourites' })).toBeEnabled(),
  );
  fireEvent.press(screen.getByRole('button', { name: 'Add Arsenal to favourites' }));
  await waitFor(() => expect(store.getState().favourites.savedRevision).toBe(1));
  await logOutFromProfile();
  expect(store.getState().auth.user).toBeNull();
  expect(store.getState().favourites).toMatchObject({ ownerId: null, teams: [] });
  expect(secureSession.clear).toHaveBeenCalled();

  fireEvent.changeText(screen.getByLabelText('Username'), otherUser.username);
  fireEvent.changeText(screen.getByLabelText('Password'), 'michaelwpass');
  fetchMock
    .mockResolvedValueOnce(response({ ...otherUser, ...otherTokens }))
    .mockResolvedValueOnce(response(otherUser));
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('WELCOME, Michael');
  expect(screen.queryByText('WELCOME, Emily')).toBeNull();
  expect(store.getState().auth.user).toEqual(otherUser);
  await waitFor(() => expect(store.getState().favourites.status).toBe('ready'));
  expect(store.getState().favourites).toMatchObject({ ownerId: '2', teams: [] });
  fireEvent.press(screen.getByRole('button', { name: 'Add Chelsea to favourites' }));
  await waitFor(() => expect(store.getState().favourites.savedRevision).toBe(1));
  fireEvent.press(screen.getByLabelText('Profile and appearance'));
  await screen.findByText('Michael Williams');
  expect(screen.getByText('@michaelw')).toBeTruthy();
  expect(screen.getByText('Account ID: 2')).toBeTruthy();
  expect(screen.getByText(otherUser.email)).toBeTruthy();
  expect(screen.queryByText('Emily Johnson')).toBeNull();
  await logOutFromProfile();

  await login();
  expect(screen.getByText('WELCOME, Emily')).toBeTruthy();
  await waitFor(() => expect(store.getState().favourites.status).toBe('ready'));
  expect(store.getState().favourites.ownerId).toBe('1');
  expect(store.getState().favourites.teams.map((team) => team.name)).toEqual(['Arsenal']);
  const firstSaved = JSON.parse((await AsyncStorage.getItem('@arenax/favourites/v1/1'))!);
  const secondSaved = JSON.parse((await AsyncStorage.getItem('@arenax/favourites/v1/2'))!);
  expect(firstSaved.teams.map((team: { name: string }) => team.name)).toEqual(['Arsenal']);
  expect(secondSaved.teams.map((team: { name: string }) => team.name)).toEqual(['Chelsea']);
});
it('restores the token owner through /me consistently in Home, Profile and favourites', async () => {
  jest.mocked(secureSession.read).mockResolvedValue(otherTokens);
  fetchMock.mockResolvedValueOnce(response(otherUser));
  await AsyncStorage.setItem(
    '@arenax/favourites/v1/1',
    JSON.stringify({ version: 1, teams: [{ id: '133604', name: 'Arsenal' }] }),
  );
  await AsyncStorage.setItem(
    '@arenax/favourites/v1/2',
    JSON.stringify({ version: 1, teams: [{ id: '133610', name: 'Chelsea' }] }),
  );
  const store = renderApplication();
  await screen.findByText('WELCOME, Michael');
  expect(store.getState().auth.user).toEqual(otherUser);
  expect(fetchMock).toHaveBeenCalledWith(
    'https://dummyjson.com/auth/me',
    expect.objectContaining({
      headers: expect.objectContaining({ Authorization: `Bearer ${otherTokens.accessToken}` }),
    }),
  );
  expect(fetchMock.mock.calls.some(([url]) => url === 'https://dummyjson.com/auth/login')).toBe(
    false,
  );
  expect(secureSession.write).not.toHaveBeenCalled();
  await waitFor(() => expect(store.getState().favourites.status).toBe('ready'));
  expect(store.getState().favourites).toMatchObject({
    ownerId: '2',
    teams: [{ name: 'Chelsea' }],
  });
  fireEvent.press(screen.getByLabelText('Profile and appearance'));
  await screen.findByText('Michael Williams');
  expect(screen.getByText('@michaelw')).toBeTruthy();
  expect(screen.getByText('Account ID: 2')).toBeTruthy();
  expect(screen.queryByText('Emily Johnson')).toBeNull();
});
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
  expect(screen.getByText('Sign in with an existing DummyJSON account.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Create an account' })).toBeNull();
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  fireEvent.press(screen.getByRole('button', { name: 'Hide password' }));
  fireEvent.press(screen.getByRole('button', { name: 'Use public demo credentials' }));
  fetchMock.mockResolvedValueOnce(response({ message: 'Invalid credentials' }, 400));
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('Incorrect username or password.');
  expect(screen.queryByText('Demo registration complete')).toBeNull();
  expect(screen.queryByText(/No permanent account/)).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(store.getState().auth.status).toBe('signedOut');
});
it.each([
  [
    'network failure',
    () => Promise.reject(new Error('raw transport secret')),
    'Could not connect to DummyJSON. Check your internet connection and try again.',
  ],
  [
    'server failure',
    async () => response({ message: 'raw server secret' }, 503),
    'DummyJSON is temporarily unavailable. Please try again later.',
  ],
  [
    'malformed response',
    async () => response({ accessToken: 'incomplete-response' }),
    'DummyJSON returned an unexpected response. Please try again.',
  ],
] as const)(
  'preserves genuine %s feedback without suggesting registration caused it',
  async (_kind, result, message) => {
    const store = renderApplication();
    await screen.findByText('Welcome to ArenaX');
    fireEvent.press(screen.getByRole('button', { name: 'Use public demo credentials' }));
    fetchMock.mockImplementationOnce(result);
    fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
    await screen.findByText(message);
    expect(screen.queryByText('Incorrect username or password.')).toBeNull();
    expect(screen.queryByText('Demo registration complete')).toBeNull();
    expect(screen.queryByText(/No permanent account/)).toBeNull();
    expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
    expect(secureSession.write).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  },
);
it('explains simulation before submission and keeps rejected registration on its form', async () => {
  const store = renderApplication();
  await fillDemoRegistration();
  expect(
    screen.getByText(
      'Registration is simulated. No permanent account is created, so these credentials cannot sign in.',
    ),
  ).toBeTruthy();
  expect(screen.queryByText('Create your account')).toBeNull();
  fetchMock.mockResolvedValueOnce(response({ message: 'raw failure' }, 503));
  fireEvent.press(screen.getByRole('button', { name: 'Submit demo registration' }));
  await screen.findByText('DummyJSON is temporarily unavailable. Please try again later.');
  expect(screen.getByText('Demo registration')).toBeTruthy();
  expect(screen.queryByText('Demo registration complete')).toBeNull();
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0][0]).toBe('https://dummyjson.com/users/add');
});
it('keeps dismissed registration guidance out of later credential errors', async () => {
  const store = renderApplication();
  await registerSuccessfully();
  fireEvent.press(screen.getByRole('button', { name: 'Dismiss success notification' }));
  fireEvent.changeText(screen.getByLabelText('Username'), simulatedUser.username);
  fireEvent.changeText(screen.getByLabelText('Password'), simulatedPassword);
  fetchMock.mockResolvedValueOnce(response({ message: 'Invalid credentials' }, 401));
  fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
  await screen.findByText('Incorrect username or password.');
  expect(screen.queryByText('Demo registration complete')).toBeNull();
  expect(screen.queryByText(/No permanent account/)).toBeNull();
  expect(store.getState().auth).toMatchObject({ status: 'signedOut', user: null });
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(screen.getByLabelText('Username').props.value).toBe(simulatedUser.username);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});
it('validates registration and explains the successful simulated response on Login', async () => {
  const store = renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Try demo registration' }));
  await screen.findByText('Demo registration');
  fireEvent.changeText(screen.getByLabelText('First name'), 'Alex');
  fireEvent.changeText(screen.getByLabelText('Last name'), 'Morgan');
  fireEvent.changeText(screen.getByLabelText('Username'), 'alex.morgan');
  fireEvent.changeText(screen.getByLabelText('Email address'), 'bad-email');
  fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
  fireEvent.changeText(screen.getByLabelText('Confirm password'), 'different');
  fireEvent.press(screen.getByRole('button', { name: 'Submit demo registration' }));
  await screen.findByText('Enter a valid email address.');
  await screen.findByText('Passwords must match.');
  expect(fetchMock).not.toHaveBeenCalled();
  fireEvent.changeText(screen.getByLabelText('Email address'), 'alex@example.com');
  fireEvent.changeText(screen.getByLabelText('Confirm password'), 'password123');
  fetchMock.mockResolvedValueOnce(
    response({ id: 209, username: 'alex.morgan', firstName: 'Alex', lastName: 'Morgan' }, 201),
  );
  fireEvent.press(screen.getByRole('button', { name: 'Submit demo registration' }));
  await screen.findByText('Demo registration complete');
  expect(
    screen.getByText('No permanent account was created. Sign in with the public demo account.'),
  ).toBeTruthy();
  expect(store.getState().auth.status).toBe('signedOut');
  expect(secureSession.write).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it('dismisses the registration success banner without showing it again on return', async () => {
  renderApplication();
  await registerSuccessfully();
  fireEvent.press(screen.getByRole('button', { name: 'Dismiss success notification' }));
  expect(screen.queryByText('Demo registration complete')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Try demo registration' }));
  await screen.findByText('Demo registration');
  fireEvent.press(screen.getByRole('button', { name: 'Back to sign in' }));
  await screen.findByText('Welcome to ArenaX');
  expect(screen.queryByText('Demo registration complete')).toBeNull();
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
  expect(screen.queryByText('Demo registration complete')).toBeNull();
  expect(screen.getByRole('button', { name: 'Use public demo credentials' })).toBeTruthy();
});
it('starts both registration passwords hidden and toggles them independently', async () => {
  renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Try demo registration' }));
  await screen.findByText('Demo registration');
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
    expect(screen.getByRole('button', { name: 'Add Arsenal to favourites' })).toBeEnabled(),
  );
  fireEvent.press(screen.getByRole('button', { name: 'Add Arsenal to favourites' }));
  expect(screen.queryByText('Behind the badge.')).toBeNull();
  expect(store.getState().favourites.teams).toHaveLength(1);
  fireEvent.press(screen.getByRole('button', { name: 'View Arsenal, English Premier League' }));
  await screen.findByText('At a glance');
  fireEvent.press(
    screen.getByRole('button', { name: 'Remove Arsenal from favourites', selected: true }),
  );
  expect(store.getState().favourites.teams).toHaveLength(0);
  fireEvent.press(
    screen.getByRole('button', { name: 'Add Arsenal to favourites', selected: false }),
  );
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
it.each([
  ['NBA', hawks],
  [
    'NFL',
    {
      ...arsenal,
      idTeam: '100001',
      strTeam: 'NFL fixture team',
      strLeague: 'NFL',
      strSport: 'American Football',
    },
  ],
  [
    'NHL',
    {
      ...arsenal,
      idTeam: '100002',
      strTeam: 'NHL fixture team',
      strLeague: 'NHL',
      strSport: 'Ice Hockey',
    },
  ],
  [
    'IPL',
    {
      ...arsenal,
      idTeam: '100003',
      strTeam: 'IPL fixture team',
      strLeague: 'Indian Premier League',
      strSport: 'Cricket',
    },
  ],
] as const)(
  'loads the selected %s league and derives its displayed count from the response',
  async (label, fixture) => {
    renderApplication();
    await login();
    expect(screen.getByRole('button', { name: 'Premier League', selected: true })).toBeTruthy();
    expect(screen.getByText('2 available teams')).toBeTruthy();
    fetchMock.mockResolvedValueOnce(jsonResponse({ teams: [fixture] }));
    fireEvent.press(screen.getByRole('button', { name: label }));
    await screen.findByRole('button', { name: `View ${fixture.strTeam}, ${fixture.strLeague}` });
    expect(screen.getByRole('button', { name: label, selected: true })).toBeTruthy();
    expect(screen.getByText(`${fixture.strLeague} / ${fixture.strSport}`)).toBeTruthy();
    expect(screen.getByText('1 available team')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'View Arsenal, English Premier League' }),
    ).toBeNull();
    const [request] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
    const url = new URL(typeof request === 'string' ? request : request.url);
    expect(url.pathname).toContain('search_all_teams.php');
    expect(url.searchParams.get('l')).toBe(fixture.strLeague);
  },
);
it('retains search text while hiding stale teams and counts during an uncached league change', async () => {
  renderApplication();
  await login();
  fireEvent.changeText(screen.getByLabelText('Smart Search'), 'a');
  await screen.findByText('2 of 2 teams match your search');
  let finishLeague!: (value: Response) => void;
  fetchMock.mockReturnValueOnce(
    new Promise<Response>((resolve) => {
      finishLeague = resolve;
    }),
  );
  fireEvent.press(screen.getByRole('button', { name: 'NBA' }));
  await screen.findByLabelText('Loading teams');
  expect(screen.getByLabelText('Smart Search').props.value).toBe('a');
  expect(screen.queryByRole('button', { name: 'View Arsenal, English Premier League' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'View Chelsea, English Premier League' })).toBeNull();
  expect(screen.queryByText('2 of 2 teams match your search')).toBeNull();
  expect(screen.queryByText('No teams found')).toBeNull();
  await act(async () => {
    finishLeague(jsonResponse({ teams: [hawks] }));
  });
  await screen.findByRole('button', { name: 'View Atlanta Hawks, NBA' });
  expect(screen.getByText('1 of 1 teams match your search')).toBeTruthy();
  expect(screen.getByLabelText('Smart Search').props.value).toBe('a');
});
it('recovers the selected league through explicit retry after a network failure', async () => {
  renderApplication();
  await login();
  fetchMock.mockRejectedValueOnce(new Error('offline fixture'));
  fireEvent.press(screen.getByRole('button', { name: 'NBA' }));
  await screen.findByText('Teams could not load');
  expect(screen.getByRole('button', { name: 'NBA', selected: true })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'View Arsenal, English Premier League' })).toBeNull();
  fetchMock.mockResolvedValueOnce(jsonResponse({ teams: [hawks] }));
  fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByRole('button', { name: 'View Atlanta Hawks, NBA' });
  expect(screen.getByText('1 available team')).toBeTruthy();
});
it('keeps registration disabled during a pending request and prevents duplicate submissions', async () => {
  renderApplication();
  await screen.findByText('Welcome to ArenaX');
  fireEvent.press(screen.getByRole('button', { name: 'Try demo registration' }));
  await screen.findByText('Demo registration');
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
  const register = screen.getByRole('button', { name: 'Submit demo registration' });
  fireEvent.press(register);
  fireEvent.press(register);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  expect(screen.getByRole('button', { name: 'Submit demo registration' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Back to sign in' })).toBeDisabled();
  await act(async () => {
    resolve(response({ id: 209, username: 'alex.morgan' }, 201));
  });
  await screen.findByText('Demo registration complete');
});
