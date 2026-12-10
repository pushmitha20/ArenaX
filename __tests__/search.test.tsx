import { act, renderHook } from '@testing-library/react-native';
import { useDebounce } from '../src/shared/hooks/useDebounce';
import { filterTeams, normalizeSearch } from '../src/features/search/utils/filterTeams';
const teams = [
  { id: '1', name: 'Arsenal', country: 'England', league: 'English Premier League' },
  { id: '2', name: 'Atlanta Hawks', country: 'United States', league: 'NBA' },
];
it('filters partial names, country and league case-insensitively after whitespace normalization', () => {
  expect(normalizeSearch('  ENGLISH   Premier ')).toBe('english premier');
  expect(filterTeams(teams, '  ARS ')).toEqual([teams[0]]);
  expect(filterTeams(teams, 'united   states')).toEqual([teams[1]]);
  expect(filterTeams(teams, ' nba ')).toEqual([teams[1]]);
  expect(filterTeams(teams, '   ')).toBe(teams);
  expect(filterTeams(teams, 'nonexistent')).toEqual([]);
});
it('updates only after 400 ms from the last keystroke', () => {
  jest.useFakeTimers();
  try {
    const { result, rerender, unmount } = renderHook<string, { query: string }>(
      ({ query }) => useDebounce(query),
      {
        initialProps: { query: '' },
      },
    );
    rerender({ query: 'a' });
    act(() => {
      jest.advanceTimersByTime(250);
    });
    rerender({ query: 'ars' });
    act(() => {
      jest.advanceTimersByTime(399);
    });
    expect(result.current).toBe('');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('ars');
    rerender({ query: '' });
    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(result.current).toBe('');
    unmount();
  } finally {
    jest.useRealTimers();
  }
});
it('cancels pending debounce timers when unmounted', () => {
  jest.useFakeTimers();
  try {
    const { rerender, unmount } = renderHook<string, { query: string }>(
      ({ query }) => useDebounce(query),
      {
        initialProps: { query: '' },
      },
    );
    rerender({ query: 'pending' });
    expect(jest.getTimerCount()).toBe(1);
    unmount();
    expect(jest.getTimerCount()).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});
