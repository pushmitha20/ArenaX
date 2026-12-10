import { createAppStore } from '../src/app/store';
import { sportsApi } from '../src/features/sports/api/sportsApi';
import { arsenal, emirates, jsonResponse } from './fixtures/sports';
const originalFetch = global.fetch;
const fetchMock = jest.fn();
let store: ReturnType<typeof createAppStore>;
beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
  store = createAppStore();
});
afterEach(async () => {
  store.dispatch(sportsApi.util.resetApiState());
  global.fetch = originalFetch;
  // Drain Redux auto-batch's pending RN animation frame before Jest teardown.
  await new Promise((resolve) => setTimeout(resolve, 0));
});
it('fetches Details independently without a Home cache and caches only normalized data', async () => {
  fetchMock.mockResolvedValueOnce(jsonResponse({ teams: [arsenal] }));
  const result = await store.dispatch(sportsApi.endpoints.getTeam.initiate('133604'));
  expect(result.data?.name).toBe('Arsenal');
  expect(fetchMock.mock.calls[0][0].url).toBe(
    'https://www.thesportsdb.com/api/v1/json/123/lookupteam.php?id=133604',
  );
  expect(result.data).not.toHaveProperty('strTeam');
  expect(
    sportsApi.endpoints.getTeamsByLeague.select('English Premier League')(store.getState())
      .isUninitialized,
  ).toBe(true);
});
it('shares a cached league result without issuing duplicate requests', async () => {
  fetchMock.mockResolvedValueOnce(jsonResponse({ teams: [arsenal, arsenal] }));
  const first = await store.dispatch(
    sportsApi.endpoints.getTeamsByLeague.initiate('English Premier League'),
  );
  const second = await store.dispatch(
    sportsApi.endpoints.getTeamsByLeague.initiate('English Premier League'),
  );
  expect(first.data).toHaveLength(1);
  expect(second.data).toHaveLength(1);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it('returns null for a missing team and rejects invalid IDs before requesting', async () => {
  fetchMock.mockResolvedValueOnce(jsonResponse({ teams: null }));
  expect((await store.dispatch(sportsApi.endpoints.getTeam.initiate('999999'))).data).toBeNull();
  expect(
    (await store.dispatch(sportsApi.endpoints.getTeam.initiate('invalid'))).error,
  ).toMatchObject({ kind: 'invalid' });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
it('normalizes provider schema failures and supports an explicit retry', async () => {
  fetchMock
    .mockResolvedValueOnce(jsonResponse({ unexpected: [] }))
    .mockResolvedValueOnce(jsonResponse({ teams: [arsenal] }));
  const bad = await store.dispatch(
    sportsApi.endpoints.getTeamsByLeague.initiate('English Premier League'),
  );
  expect(bad.error).toMatchObject({ kind: 'response' });
  const retry = await store.dispatch(
    sportsApi.endpoints.getTeamsByLeague.initiate('English Premier League', { forceRefetch: true }),
  );
  expect(retry.data?.[0]?.name).toBe('Arsenal');
});
it('keeps cached teams after a failed background refresh', async () => {
  fetchMock
    .mockResolvedValueOnce(jsonResponse({ teams: [arsenal] }))
    .mockRejectedValueOnce(new Error('offline'));
  await store.dispatch(sportsApi.endpoints.getTeamsByLeague.initiate('English Premier League'));
  const refresh = await store.dispatch(
    sportsApi.endpoints.getTeamsByLeague.initiate('English Premier League', { forceRefetch: true }),
  );
  expect(refresh.data?.[0]?.name).toBe('Arsenal');
  expect(refresh.error).toMatchObject({ kind: 'network' });
});
it('implements the verified search, league-list and venue endpoints', async () => {
  fetchMock
    .mockResolvedValueOnce(jsonResponse({ teams: [arsenal] }))
    .mockResolvedValueOnce(
      jsonResponse({ leagues: [{ idLeague: '4328', strLeague: 'English Premier League' }] }),
    )
    .mockResolvedValueOnce(jsonResponse({ venues: [emirates] }));
  expect(
    (await store.dispatch(sportsApi.endpoints.searchTeams.initiate('Arsenal'))).data,
  ).toHaveLength(1);
  expect((await store.dispatch(sportsApi.endpoints.getLeagues.initiate())).data?.[0]?.name).toBe(
    'English Premier League',
  );
  expect(
    (await store.dispatch(sportsApi.endpoints.getVenue.initiate('15528'))).data?.capacity,
  ).toBe(60338);
});
