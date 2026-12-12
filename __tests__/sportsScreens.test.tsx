import Feather from '@expo/vector-icons/Feather';
import { Provider } from 'react-redux';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createAppStore } from '../src/app/store';
import { ThemeProvider } from '../src/shared/theme/ThemeProvider';
import { HomeScreen } from '../src/features/sports/screens/HomeScreen';
import { TeamDetailsScreen } from '../src/features/sports/screens/TeamDetailsScreen';
import { TeamCard } from '../src/features/sports/components/TeamCard';
import { SportsImage } from '../src/features/sports/components/SportsImage';
import {
  sportsApi,
  useGetTeamsByLeagueQuery,
  useGetTeamQuery,
  useGetVenueQuery,
} from '../src/features/sports/api/sportsApi';
import { normalizeTeamsResponse } from '../src/features/sports/api/sportsTransforms';
import { arsenal, chelsea } from './fixtures/sports';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);
jest.mock('../src/features/sports/api/sportsApi', () => ({
  ...jest.requireActual('../src/features/sports/api/sportsApi'),
  useGetTeamsByLeagueQuery: jest.fn(),
  useGetTeamQuery: jest.fn(),
  useGetVenueQuery: jest.fn(),
}));
const teams = normalizeTeamsResponse({ teams: [arsenal] });
const retry = jest.fn();
const networkError = { kind: 'network', message: 'Connection unavailable. Please try again.' };
const navigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  canGoBack: jest.fn(() => true),
  getParent: jest.fn(),
  popToTop: jest.fn(),
};
const stores: ReturnType<typeof createAppStore>[] = [];
function homeState(overrides = {}) {
  return {
    currentData: teams,
    isLoading: false,
    isFetching: false,
    isUninitialized: false,
    refetch: retry,
    ...overrides,
  } as ReturnType<typeof useGetTeamsByLeagueQuery>;
}
function detailState(overrides = {}) {
  return {
    currentData: teams[0],
    isLoading: false,
    isFetching: false,
    refetch: retry,
    ...overrides,
  } as ReturnType<typeof useGetTeamQuery>;
}
beforeAll(async () => {
  await Feather.loadFont();
});
beforeEach(() => {
  jest.clearAllMocks();
  navigation.canGoBack.mockReturnValue(true);
  jest.mocked(useGetTeamsByLeagueQuery).mockReturnValue(homeState());
  jest.mocked(useGetTeamQuery).mockReturnValue(detailState());
  jest
    .mocked(useGetVenueQuery)
    .mockReturnValue({ currentData: null, isFetching: false, refetch: retry } as ReturnType<
      typeof useGetVenueQuery
    >);
});
afterEach(async () => {
  cleanup();
  stores.splice(0).forEach((store) => store.dispatch(sportsApi.util.resetApiState()));
  await new Promise((resolve) => setTimeout(resolve, 0));
});
function wrap(child: React.ReactElement) {
  const store = createAppStore();
  stores.push(store);
  return render(
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>{child}</ThemeProvider>
      </SafeAreaProvider>
    </Provider>,
  );
}
function home() {
  return wrap(
    <HomeScreen
      {...({ navigation, route: { key: 'home', name: 'Home' } } as unknown as ComponentProps<
        typeof HomeScreen
      >)}
    />,
  );
}
function details(teamId = '133604') {
  return wrap(
    <TeamDetailsScreen
      {...({
        navigation,
        route: { key: 'details', name: 'TeamDetails', params: { teamId } },
      } as unknown as ComponentProps<typeof TeamDetailsScreen>)}
    />,
  );
}
it.each([0, 1, 7])('reports the actual available count for %i returned teams', (count) => {
  const currentData = Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    name: `Fixture team ${index + 1}`,
  }));
  jest.mocked(useGetTeamsByLeagueQuery).mockReturnValue(homeState({ currentData }));
  home();
  expect(screen.getByText(`${count} available ${count === 1 ? 'team' : 'teams'}`)).toBeTruthy();
  expect(screen.getByText('Free API preview. Some teams may not be available.')).toBeTruthy();
});
it('shows accessible search instructions and updates results and counts only after the debounce', () => {
  jest.useFakeTimers();
  try {
    jest
      .mocked(useGetTeamsByLeagueQuery)
      .mockReturnValue(
        homeState({ currentData: normalizeTeamsResponse({ teams: [arsenal, chelsea] }) }),
      );
    home();
    const input = screen.getByLabelText('Smart Search');
    expect(input.props.placeholder).toBe('Search teams, countries or leagues');
    expect(input.props.accessibilityHint).toBe('Search within your selected league.');
    expect(screen.getByText('2 available teams')).toBeTruthy();
    fireEvent.changeText(input, ' ARS ');
    act(() => jest.advanceTimersByTime(399));
    expect(screen.getByText('Updating search...')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'View Chelsea, English Premier League' }),
    ).toBeTruthy();
    act(() => jest.advanceTimersByTime(1));
    expect(screen.getByText('1 of 2 teams match your search')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'View Chelsea, English Premier League' }),
    ).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));
    act(() => jest.advanceTimersByTime(400));
    expect(input.props.value).toBe('');
    expect(screen.getByText('2 available teams')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'View Chelsea, English Premier League' }),
    ).toBeTruthy();
  } finally {
    jest.useRealTimers();
  }
});
it('reports zero filtered matches without claiming the league dataset is empty', () => {
  jest.useFakeTimers();
  try {
    home();
    fireEvent.changeText(screen.getByLabelText('Smart Search'), 'no-such-team');
    act(() => jest.advanceTimersByTime(400));
    expect(screen.getByText('0 of 1 teams match your search')).toBeTruthy();
    expect(screen.getByText('No teams found')).toBeTruthy();
    expect(screen.queryByText('No teams returned')).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});
it('shows skeletons without empty messaging during initial loading', () => {
  jest
    .mocked(useGetTeamsByLeagueQuery)
    .mockReturnValue(homeState({ currentData: undefined, isLoading: true, isFetching: true }));
  home();
  expect(screen.getByLabelText('Loading teams')).toBeTruthy();
  expect(screen.queryByText('No teams returned')).toBeNull();
});
it('distinguishes an empty league dataset from a network failure and supports retry', () => {
  jest
    .mocked(useGetTeamsByLeagueQuery)
    .mockReturnValue(homeState({ currentData: undefined, error: networkError }));
  home();
  expect(screen.getByText('Teams could not load')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
it('shows the distinct empty league state after a successful empty response', () => {
  jest.mocked(useGetTeamsByLeagueQuery).mockReturnValue(homeState({ currentData: [] }));
  home();
  expect(screen.getByText('No teams returned')).toBeTruthy();
  expect(screen.queryByText('No teams found')).toBeNull();
});
it('retains cached results after a failed refresh and supports pull-to-refresh', () => {
  jest.mocked(useGetTeamsByLeagueQuery).mockReturnValue(homeState({ error: networkError }));
  home();
  expect(screen.getByRole('button', { name: 'View Arsenal, English Premier League' })).toBeTruthy();
  expect(screen.getByText('Showing the last available results.')).toBeTruthy();
  fireEvent(screen.getByTestId('discovery-list'), 'refresh');
  expect(retry).toHaveBeenCalledTimes(1);
});
it('handles invalid IDs and safely navigates to discovery without a previous route', () => {
  navigation.canGoBack.mockReturnValue(false);
  const parentNavigate = jest.fn();
  navigation.getParent.mockReturnValue({ navigate: parentNavigate });
  details('invalid');
  expect(screen.getByText('Invalid team link')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Back to discovery' }));
  expect(parentNavigate).toHaveBeenCalledWith('HomeTab', { screen: 'Home' });
  expect(retry).not.toHaveBeenCalled();
});
it('distinguishes missing teams from detail request failures', () => {
  jest.mocked(useGetTeamQuery).mockReturnValue(detailState({ currentData: null }));
  details();
  expect(screen.getByText('Team not found')).toBeTruthy();
});
it('shows the Details failure state with retry', () => {
  jest
    .mocked(useGetTeamQuery)
    .mockReturnValue(detailState({ currentData: undefined, error: networkError }));
  details();
  expect(screen.getByText('Team could not load')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
it('hides absent optional team facts and invalid website links', () => {
  jest
    .mocked(useGetTeamQuery)
    .mockReturnValue(detailState({ currentData: { id: '123', name: 'Minimal team' } }));
  details('123');
  expect(screen.getByRole('header', { name: 'Minimal team' })).toBeTruthy();
  expect(screen.queryByText('Founded')).toBeNull();
  expect(screen.queryByText('Stadium capacity')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Visit official website' })).toBeNull();
});
it('expands long descriptions without truncating the full overview', () => {
  const description = `${'Long fixture description. '.repeat(40)}Final paragraph.`;
  jest
    .mocked(useGetTeamQuery)
    .mockReturnValue(
      detailState({ currentData: { ...teams[0], id: '133604', name: 'Arsenal', description } }),
    );
  details();
  expect(screen.queryByText(description)).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Read full overview' }));
  expect(screen.getByText(description)).toBeTruthy();
});
it('falls back after broken images and keeps the favourite action separate from navigation', () => {
  const open = jest.fn();
  const toggle = jest.fn();
  wrap(<TeamCard team={teams[0]!} favourite={false} onOpen={open} onToggleFavourite={toggle} />);
  fireEvent(screen.getByTestId('team-badge'), 'error');
  expect(screen.getByLabelText('Arsenal badge unavailable')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Add Arsenal to favourites' }));
  expect(toggle).toHaveBeenCalledWith('133604');
  expect(open).not.toHaveBeenCalled();
});
it('tries alternative artwork before showing the final image fallback', () => {
  wrap(
    <SportsImage
      uri="https://example.com/one.jpg"
      fallbackUri="https://example.com/two.jpg"
      label="Team artwork"
      artwork
    />,
  );
  fireEvent(screen.getByTestId('team-artwork'), 'error');
  expect(screen.getByTestId('team-artwork').props.source.uri).toBe('https://example.com/two.jpg');
  fireEvent(screen.getByTestId('team-artwork'), 'error');
  expect(screen.queryByTestId('team-artwork')).toBeNull();
});
