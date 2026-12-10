import AsyncStorage from '@react-native-async-storage/async-storage';
import { waitFor } from '@testing-library/react-native';
import { createAppStore } from '../src/app/store';
import { authActions } from '../src/features/auth/store/authSlice';
import {
  addFavourite,
  removeFavourite,
  toggleFavourite,
  clearFavourites,
  selectIsFavourite,
} from '../src/features/favourites/store/favouritesSlice';
import {
  loadFavourites,
  saveCurrentFavourites,
} from '../src/features/favourites/store/favouritesThunks';
import {
  createFavouritesStorage,
  favouritesKey,
} from '../src/features/favourites/storage/favouritesStorage';
import { sportsApi } from '../src/features/sports/api/sportsApi';

const team = {
  id: '133604',
  name: 'Arsenal',
  country: 'England',
  league: 'English Premier League',
};
const user = { id: 1, username: 'emilys' };
let stores: ReturnType<typeof createAppStore>[];
const makeStore = (storage = createFavouritesStorage()) => {
  const store = createAppStore(undefined, storage);
  stores.push(store);
  return store;
};
beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  stores = [];
});
afterEach(async () => {
  stores.forEach((store) => store.dispatch(sportsApi.util.resetApiState()));
  await new Promise((resolve) => setTimeout(resolve, 0));
});
async function signIn(store: ReturnType<typeof createAppStore>, id = 1) {
  store.dispatch(authActions.sessionResolved({ ...user, id }));
  await waitFor(() => expect(store.getState().favourites.status).toBe('ready'));
}
it('adds, removes, toggles and prevents duplicates while persisting meaningful changes', async () => {
  const store = makeStore();
  await signIn(store);
  store.dispatch(addFavourite(team));
  store.dispatch(addFavourite(team));
  expect(store.getState().favourites.teams).toHaveLength(1);
  expect(store.getState().favourites.revision).toBe(1);
  expect(selectIsFavourite(store.getState(), team.id)).toBe(true);
  await waitFor(() => expect(store.getState().favourites.savedRevision).toBe(1));
  expect(JSON.parse((await AsyncStorage.getItem(favouritesKey('1')))!)).toMatchObject({
    version: 1,
    teams: [team],
  });
  store.dispatch(removeFavourite(team.id));
  expect(selectIsFavourite(store.getState(), team.id)).toBe(false);
  store.dispatch(toggleFavourite(team));
  store.dispatch(toggleFavourite(team));
  expect(store.getState().favourites.teams).toEqual([]);
  await waitFor(() => expect(store.getState().favourites.savedRevision).toBe(4));
});
it('restores summaries in a fresh store without requiring sports network access', async () => {
  const store = makeStore();
  await signIn(store);
  store.dispatch(addFavourite(team));
  await waitFor(() => expect(store.getState().favourites.savedRevision).toBe(1));
  const restarted = makeStore();
  await signIn(restarted);
  expect(restarted.getState().favourites.teams).toEqual([team]);
});
it('isolates users and retains saved data after logout clears memory', async () => {
  const store = makeStore();
  await signIn(store);
  store.dispatch(addFavourite(team));
  await waitFor(() => expect(store.getState().favourites.savedRevision).toBe(1));
  store.dispatch(authActions.sessionResolved(null));
  store.dispatch(clearFavourites());
  expect(store.getState().favourites.teams).toEqual([]);
  await signIn(store, 2);
  expect(store.getState().favourites.teams).toEqual([]);
  store.dispatch(addFavourite({ id: '134880', name: 'Atlanta Hawks' }));
  await waitFor(() => expect(store.getState().favourites.savedRevision).toBe(1));
  await signIn(store, 1);
  expect(store.getState().favourites.teams).toEqual([team]);
  expect(await AsyncStorage.getItem(favouritesKey('2'))).toContain('Atlanta Hawks');
});
it('never writes initial empty state or permits changes before restoration', async () => {
  let resolve!: (value: (typeof team)[]) => void;
  const storage = {
    read: jest.fn(
      () =>
        new Promise<(typeof team)[]>((done) => {
          resolve = done;
        }),
    ),
    write: jest.fn(async () => undefined),
  };
  const store = makeStore(storage);
  store.dispatch(authActions.sessionResolved(user));
  store.dispatch(addFavourite({ id: '2', name: 'Too early' }));
  expect(storage.write).not.toHaveBeenCalled();
  expect(store.getState().favourites.status).toBe('loading');
  resolve([team]);
  await waitFor(() => expect(store.getState().favourites.status).toBe('ready'));
  expect(store.getState().favourites.teams).toEqual([team]);
  expect(storage.write).not.toHaveBeenCalled();
});
it('ignores a late previous-user hydration result', async () => {
  let resolveFirst!: (value: (typeof team)[]) => void;
  const storage = {
    read: jest
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((done) => {
            resolveFirst = done;
          }),
      )
      .mockResolvedValueOnce([]),
    write: jest.fn(async () => undefined),
  };
  const store = makeStore(storage);
  store.dispatch(authActions.sessionResolved(user));
  store.dispatch(authActions.sessionResolved({ ...user, id: 2 }));
  await waitFor(() => expect(store.getState().favourites.ownerId).toBe('2'));
  resolveFirst([team]);
  await waitFor(() => expect(store.getState().favourites.status).toBe('ready'));
  expect(store.getState().favourites.teams).toEqual([]);
});
it('preserves corrupted saved data until explicit reset and supports recovery', async () => {
  await AsyncStorage.setItem(favouritesKey('1'), '{bad json');
  jest.mocked(AsyncStorage.setItem).mockClear();
  const store = makeStore();
  store.dispatch(authActions.sessionResolved(user));
  await waitFor(() => expect(store.getState().favourites.status).toBe('error'));
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  expect(await AsyncStorage.getItem(favouritesKey('1'))).toBe('{bad json');
  await store.dispatch(loadFavourites('1', true));
  expect(store.getState().favourites.status).toBe('ready');
  expect(store.getState().favourites.teams).toEqual([]);
});
it('surfaces save failures, keeps the visible collection and supports retry', async () => {
  const store = makeStore();
  await signIn(store);
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('disk full'));
  store.dispatch(addFavourite(team));
  await waitFor(() => expect(store.getState().favourites.saveError).toBeTruthy());
  expect(store.getState().favourites.teams).toEqual([team]);
  await store.dispatch(saveCurrentFavourites());
  expect(store.getState().favourites.saveError).toBeNull();
  expect(await AsyncStorage.getItem(favouritesKey('1'))).toContain('Arsenal');
});
it('serializes writes and queues a subsequent read behind them', async () => {
  const storage = createFavouritesStorage();
  await Promise.all([
    storage.write('1', [team]),
    storage.write('1', []),
    storage.write('1', [team]),
  ]);
  expect(await storage.read('1')).toEqual([team]);
});
it('deduplicates stored summaries and strips unsupported fields before writing', async () => {
  const storage = createFavouritesStorage();
  await storage.write('1', [
    { ...team, password: 'must-not-persist', accessToken: 'must-not-persist' } as typeof team,
    team,
  ]);
  expect(await storage.read('1')).toEqual([team]);
  const raw = await AsyncStorage.getItem(favouritesKey('1'));
  expect(raw).not.toContain('must-not-persist');
  expect(JSON.parse(raw!).teams).toHaveLength(1);
});
