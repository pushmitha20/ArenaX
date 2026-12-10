import { useCallback, useState } from 'react';
import { FlatList, View } from 'react-native';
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

const teamKey = (team: Team) => team.id;
export function HomeScreen({ navigation }: NativeStackScreenProps<HomeStackParamList, 'Home'>) {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const { selectTheme } = useAppearance();
  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => state.favourites.teams);
  const favouriteStatus = useAppSelector((state) => state.favourites.status);
  const [league, setLeague] = useState(DEFAULT_LEAGUE);
  const {
    currentData: teams,
    isFetching,
    isLoading,
    isUninitialized,
    error,
    refetch,
  } = useGetTeamsByLeagueQuery(league);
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
        accessibilityLabel="Discover teams"
        style={{ flex: 1, width: '100%' }}
        contentContainerStyle={{ padding: t.spacing.xl, gap: t.spacing.lg, flexGrow: 1 }}
        data={teams ?? []}
        keyExtractor={teamKey}
        extraData={favourites}
        initialNumToRender={5}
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
              placeholder="Your next team is out there"
              editable={false}
              hint="Smart Search and advanced filters arrive in Phase 4."
            />
            <View style={{ gap: t.spacing.md }}>
              <AppText variant="heading" accessibilityRole="header">
                Choose your league
              </AppText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm }}>
                {DISCOVERY_LEAGUES.map((item) => (
                  <FilterChip
                    key={item.name}
                    label={item.label}
                    selected={league === item.name}
                    onPress={() => setLeague(item.name)}
                  />
                ))}
              </View>
            </View>
            <View style={{ gap: t.spacing.xs }}>
              <AppText variant="heading" accessibilityRole="header">
                Discover Teams
              </AppText>
              <AppText tone="secondary">
                {league}
                {sport ? ` / ${sport}` : ''}
              </AppText>
              <AppText variant="caption" tone="secondary">
                Free API preview: up to 10 teams per league. Favourites stay for this session;
                persistence arrives in Phase 4.
              </AppText>
            </View>
            {error && !!teams?.length && (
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
          waiting ? (
            <View
              style={{ gap: t.spacing.lg }}
              accessibilityLabel="Loading teams"
              accessibilityState={{ busy: true }}
            >
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : error ? (
            <ErrorState
              title="Teams could not load"
              description={sportsErrorMessage(error)}
              onRetry={() => {
                void refetch();
              }}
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
