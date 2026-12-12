import { useCallback, useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../app/navigation/types';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { AppTextInput } from '../../../shared/components/AppTextInput';
import { AppButton } from '../../../shared/components/AppButton';
import { Surface } from '../../../shared/components/Surface';
import { EmptyState, ErrorState, SkeletonCard } from '../../../shared/components/States';
import { FilterChip } from '../../../shared/components/FilterChip';
import { IconButton } from '../../../shared/components/IconButton';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import { useAppearance } from '../../settings/hooks/useAppearance';
import { DiscoveryHero } from '../components/DiscoveryHero';
import { TeamCard } from '../components/TeamCard';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { userDisplayName } from '../../auth/userDisplay';
import { SessionNotice } from '../../auth/components/SessionNotice';
import { useGetTeamsByLeagueQuery } from '../api/sportsApi';
import { sportsErrorMessage } from '../api/sportsErrors';
import { DEFAULT_LEAGUE, DISCOVERY_LEAGUES } from '../constants/leagues';
import { toggleFavourite } from '../../favourites/store/favouritesSlice';
import { FavouritesNotice } from '../../favourites/components/FavouritesNotice';
import { favouriteSummary } from '../../favourites/types/favourite';
import type { Team } from '../types/team';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import { filterTeams } from '../../search/utils/filterTeams';

const teamKey = (team: Team) => team.id;
const EMPTY_TEAMS: Team[] = [];
export function HomeScreen({ navigation }: NativeStackScreenProps<HomeStackParamList, 'Home'>) {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const { selectTheme } = useAppearance();
  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => state.favourites.teams);
  const favouriteStatus = useAppSelector((state) => state.favourites.status);
  const [league, setLeague] = useState(DEFAULT_LEAGUE);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 400);
  const {
    currentData: teams,
    isFetching,
    isLoading,
    isUninitialized,
    error,
    refetch,
  } = useGetTeamsByLeagueQuery(league);
  const matches = useMemo(
    () => filterTeams(teams ?? EMPTY_TEAMS, debouncedQuery),
    [teams, debouncedQuery],
  );
  const openTeam = useCallback(
    (teamId: string) => navigation.navigate('TeamDetails', { teamId }),
    [navigation],
  );
  const toggleTeam = useCallback(
    (teamId: string) => {
      const team = teams?.find((item) => item.id === teamId);
      if (team) dispatch(toggleFavourite(favouriteSummary(team)));
    },
    [dispatch, teams],
  );
  const waiting = isFetching || isLoading || isUninitialized;
  const sport = DISCOVERY_LEAGUES.find((item) => item.name === league)?.sport;
  return (
    <ScreenContainer scroll={false} style={{ flex: 1, padding: 0, gap: 0 }}>
      <FlatList<Team>
        testID="discovery-list"
        accessibilityLabel="Discover teams"
        style={{ flex: 1, width: '100%' }}
        contentContainerStyle={{ padding: t.spacing.xl, gap: t.spacing.lg, flexGrow: 1 }}
        data={matches}
        keyExtractor={teamKey}
        extraData={favourites}
        initialNumToRender={5}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshing={isFetching && teams !== undefined}
        onRefresh={() => {
          void refetch();
        }}
        renderItem={({ item }) => (
          <TeamCard
            team={item}
            favourite={favourites.some((team) => team.id === item.id)}
            favouriteDisabled={favouriteStatus !== 'ready'}
            onOpen={openTeam}
            onToggleFavourite={toggleTeam}
          />
        )}
        ListHeaderComponent={
          <View style={{ gap: t.spacing.xl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
              <Feather name="activity" size={24} color={t.colors.primary} />
              <AppText variant="heading" style={{ flex: 1 }}>
                ArenaX
              </AppText>
              <IconButton
                icon={t.dark ? 'sun' : 'moon'}
                accessibilityLabel={`Switch to ${t.dark ? 'light' : 'dark'} mode`}
                onPress={() => selectTheme(t.dark ? 'light' : 'dark')}
              />
            </View>
            <AppHeader
              eyebrow={`WELCOME, ${user?.firstName?.trim() || userDisplayName(user)}`}
              title="Find your next favourite."
            />
            <SessionNotice />
            <FavouritesNotice />
            <DiscoveryHero compact />
            <AppTextInput
              label="Smart Search"
              icon="search"
              placeholder="Search teams, countries or leagues"
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              returnKeyType="search"
              submitBehavior="blurAndSubmit"
              hint="Search within your selected league."
              trailing={
                query ? (
                  <IconButton
                    icon="x"
                    accessibilityLabel="Clear search"
                    onPress={() => setQuery('')}
                  />
                ) : undefined
              }
            />
            <View style={{ gap: t.spacing.md }}>
              <AppText variant="heading" accessibilityRole="header">
                Choose your league
              </AppText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: t.spacing.sm, paddingVertical: t.spacing.xs }}
              >
                {DISCOVERY_LEAGUES.map((item) => (
                  <FilterChip
                    key={item.name}
                    label={item.label}
                    selected={league === item.name}
                    onPress={() => setLeague(item.name)}
                  />
                ))}
              </ScrollView>
            </View>
            <View style={{ gap: t.spacing.xs }}>
              <AppText variant="heading" accessibilityRole="header">
                Discover Teams
              </AppText>
              <AppText tone="secondary">
                {league}
                {sport ? ` / ${sport}` : ''}
              </AppText>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing.sm }}>
                <Feather name="info" size={16} color={t.colors.secondary} accessible={false} />
                <AppText variant="caption" tone="secondary" style={{ flex: 1, minWidth: 0 }}>
                  Free API preview. Some teams may not be available.
                </AppText>
              </View>
              <AppText variant="caption" tone="primary" accessibilityLiveRegion="polite">
                {query !== debouncedQuery
                  ? 'Updating search...'
                  : teams
                    ? debouncedQuery.trim()
                      ? `${matches.length} of ${teams.length} teams match your search`
                      : `${teams.length} available ${teams.length === 1 ? 'team' : 'teams'}`
                    : 'Discover your next team.'}
              </AppText>
            </View>
            {error && teams !== undefined && (
              <Surface>
                <AppText variant="label">Could not refresh teams</AppText>
                <AppText tone="danger" accessibilityLiveRegion="polite">
                  {sportsErrorMessage(error)}
                </AppText>
                <AppText variant="caption" tone="secondary">
                  Showing the last available results.
                </AppText>
                <AppButton
                  title="Retry refresh"
                  variant="secondary"
                  loading={isFetching}
                  onPress={() => {
                    void refetch();
                  }}
                />
              </Surface>
            )}
            {isFetching && teams !== undefined && (
              <AppText variant="caption" tone="secondary" accessibilityLiveRegion="polite">
                Refreshing teams...
              </AppText>
            )}
          </View>
        }
        ListEmptyComponent={
          waiting && teams === undefined ? (
            <View
              style={{ gap: t.spacing.lg }}
              accessibilityLabel="Loading teams"
              accessibilityState={{ busy: true }}
            >
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : error && teams === undefined ? (
            <ErrorState
              title="Teams could not load"
              description={sportsErrorMessage(error)}
              onRetry={() => {
                void refetch();
              }}
            />
          ) : !!teams?.length && debouncedQuery.trim() ? (
            <EmptyState
              title="No teams found"
              icon="search"
              description={`No matches in the available ${league} teams. Try a shorter name, country or league, or select another league.`}
              action={{ label: 'Clear Search', onPress: () => setQuery('') }}
            />
          ) : (
            <EmptyState
              title="No teams returned"
              description={`TheSportsDB has no teams to show for ${league} right now. Try refreshing or choose another league.`}
              icon="shield"
              action={{
                label: 'Refresh teams',
                onPress: () => {
                  void refetch();
                },
              }}
            />
          )
        }
        ListFooterComponent={
          <AppText
            variant="caption"
            tone="secondary"
            style={{ textAlign: 'center', paddingVertical: t.spacing.md }}
          >
            Team information and artwork provided by TheSportsDB.
          </AppText>
        }
      />
    </ScreenContainer>
  );
}
