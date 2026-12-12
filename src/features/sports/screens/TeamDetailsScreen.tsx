import { useState, type ComponentProps } from 'react';
import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { skipToken } from '@reduxjs/toolkit/query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
} from '../../../app/navigation/types';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { AppButton } from '../../../shared/components/AppButton';
import { IconButton } from '../../../shared/components/IconButton';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  SkeletonCard,
} from '../../../shared/components/States';
import { Surface } from '../../../shared/components/Surface';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import { useGetTeamQuery, useGetVenueQuery } from '../api/sportsApi';
import { isTeamId } from '../api/sportsTransforms';
import { sportsErrorMessage } from '../api/sportsErrors';
import { SportsImage } from '../components/SportsImage';
import type { Team } from '../types/team';
import { FavouritesNotice } from '../../favourites/components/FavouritesNotice';
import { favouriteSummary } from '../../favourites/types/favourite';
import { toggleFavourite } from '../../favourites/store/favouritesSlice';
import { openWebLink } from '../utils/openWebLink';

type Props =
  | NativeStackScreenProps<HomeStackParamList, 'TeamDetails'>
  | NativeStackScreenProps<FavouritesStackParamList, 'TeamDetails'>;
export function TeamDetailsScreen({ navigation, route }: Props) {
  const teamId = route.params?.teamId;
  const valid = isTeamId(teamId);
  // No list-cache dependency or team-object navigation payload.
  const {
    currentData: team,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetTeamQuery(valid ? teamId : skipToken);
  const back = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else {
      const tabs = navigation.getParent<BottomTabNavigationProp<MainTabParamList>>();
      if (tabs) tabs.navigate('HomeTab', { screen: 'Home' });
      else navigation.popToTop();
    }
  };
  return (
    <ScreenContainer>
      <AppHeader
        eyebrow="TEAM DISCOVERY"
        title="Behind the badge."
        onBack={back}
        right={
          team ? (
            <IconButton
              icon="refresh-cw"
              accessibilityLabel="Refresh team details"
              disabled={isFetching}
              onPress={() => {
                void refetch();
              }}
            />
          ) : undefined
        }
      />
      {!valid ? (
        <EmptyState
          title="Invalid team link"
          description="This link has no valid team ID. Return to discovery and choose a team."
          icon="alert-circle"
          action={{ label: 'Back to discovery', onPress: back }}
        />
      ) : (isLoading || isFetching) && team === undefined ? (
        <>
          <LoadingState label="Loading team details..." />
          <SkeletonCard />
        </>
      ) : error && !team ? (
        <ErrorState
          title="Team could not load"
          description={sportsErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : !team ? (
        <EmptyState
          title="Team not found"
          description="TheSportsDB could not find this team. It may have been removed or its ID may have changed."
          icon="shield"
          action={{ label: 'Back to discovery', onPress: back }}
        />
      ) : (
        <>
          {error && (
            <Surface>
              <AppText tone="danger" accessibilityLiveRegion="polite">
                {sportsErrorMessage(error)}
              </AppText>
              <AppText variant="caption" tone="secondary">
                Showing the last available team details.
              </AppText>
              <AppButton
                title="Retry details refresh"
                variant="secondary"
                loading={isFetching}
                onPress={() => {
                  void refetch();
                }}
              />
            </Surface>
          )}
          {isFetching && (
            <AppText variant="caption" tone="secondary" accessibilityLiveRegion="polite">
              Refreshing team details...
            </AppText>
          )}
          <TeamProfile key={team.id} team={team} />
        </>
      )}
    </ScreenContainer>
  );
}
function InfoRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ComponentProps<typeof Feather>['name'];
}) {
  const t = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', gap: t.spacing.md, alignItems: 'flex-start' }}>
      <Feather name={icon} size={20} color={t.colors.primary} />
      <View style={{ flex: 1 }}>
        <AppText variant="caption" tone="secondary">
          {label}
        </AppText>
        <AppText>{value}</AppText>
      </View>
    </View>
  );
}
function TeamProfile({ team }: { team: Team }) {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const favouriteStatus = useAppSelector((state) => state.favourites.status);
  const selected = useAppSelector((state) =>
    state.favourites.teams.some((item) => item.id === team.id),
  );
  const {
    currentData: venue,
    error: venueError,
    isFetching: fetchingVenue,
    refetch: retryVenue,
  } = useGetVenueQuery(team.venueId ?? skipToken);
  const [expanded, setExpanded] = useState(false);
  const [opening, setOpening] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const description = team.description;
  const longDescription = !!description && description.length > 650;
  const stadium = venue?.name ?? team.stadium;
  const hasFacts = !!(
    team.league ||
    team.sport ||
    team.country ||
    stadium ||
    team.formedYear ||
    venue?.capacity
  );
  return (
    <>
      <FavouritesNotice />
      <Surface style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
        <SportsImage
          uri={team.artworkUrl}
          fallbackUri={team.bannerUrl}
          label={`${team.name} artwork`}
          width="100%"
          aspectRatio={16 / 9}
          artwork
        />
        <View style={{ padding: t.spacing.xl, gap: t.spacing.lg }}>
          <SportsImage uri={team.badgeUrl} label={`${team.name} badge`} width={88} />
          <View style={{ gap: t.spacing.sm }}>
            {team.sport && (
              <AppText variant="eyebrow" tone="primary">
                {team.sport}
              </AppText>
            )}
            <AppText variant="title" accessibilityRole="header">
              {team.name}
            </AppText>
            {team.league && <AppText tone="secondary">{team.league}</AppText>}
          </View>
          <AppButton
            title={selected ? 'Remove from favourites' : 'Add to favourites'}
            disabled={favouriteStatus !== 'ready'}
            icon={selected ? 'check' : 'heart'}
            accessibilityLabel={`${selected ? 'Remove' : 'Add'} ${team.name} ${selected ? 'from' : 'to'} favourites`}
            accessibilityState={{ selected }}
            variant={selected ? 'secondary' : 'primary'}
            onPress={() => dispatch(toggleFavourite(favouriteSummary(team)))}
          />
          <AppText variant="caption" tone="secondary">
            Your saved teams stay on this device for this account.
          </AppText>
        </View>
      </Surface>
      {hasFacts && (
        <Surface>
          <AppText variant="heading" accessibilityRole="header">
            At a glance
          </AppText>
          {team.league && <InfoRow icon="award" label="League" value={team.league} />}
          {team.sport && <InfoRow icon="activity" label="Sport" value={team.sport} />}
          {team.country && <InfoRow icon="globe" label="Country" value={team.country} />}
          {stadium && <InfoRow icon="map-pin" label="Stadium" value={stadium} />}
          {team.formedYear && (
            <InfoRow icon="calendar" label="Founded" value={String(team.formedYear)} />
          )}
          {venue?.capacity && (
            <InfoRow
              icon="users"
              label="Stadium capacity"
              value={venue.capacity.toLocaleString()}
            />
          )}
        </Surface>
      )}
      {fetchingVenue && !venue && (
        <AppText variant="caption" tone="secondary">
          Loading stadium information...
        </AppText>
      )}
      {venueError && (
        <Surface>
          <AppText variant="label">Stadium information could not refresh</AppText>
          <AppText tone="danger" accessibilityLiveRegion="polite">
            {sportsErrorMessage(venueError)}
          </AppText>
          <AppButton
            title="Retry stadium information"
            variant="secondary"
            loading={fetchingVenue}
            onPress={() => {
              void retryVenue();
            }}
          />
        </Surface>
      )}
      {description && (
        <Surface>
          <AppText variant="heading" accessibilityRole="header">
            The story behind the team
          </AppText>
          <AppText>
            {longDescription && !expanded
              ? `${description.slice(0, 650).trimEnd()}...`
              : description}
          </AppText>
          {longDescription && (
            <AppButton
              title={expanded ? 'Read less' : 'Read full overview'}
              variant="ghost"
              onPress={() => setExpanded((value) => !value)}
            />
          )}
        </Surface>
      )}
      {team.websiteUrl && (
        <Surface>
          <AppText variant="heading">Go beyond the badge</AppText>
          <AppText variant="caption" tone="secondary">
            Open the official team website in your browser.
          </AppText>
          <AppButton
            title="Visit official website"
            icon="external-link"
            loading={opening}
            onPress={async () => {
              setOpening(true);
              setLinkError(null);
              try {
                await openWebLink(team.websiteUrl!);
              } catch {
                setLinkError('Could not open this website. Please try again.');
              } finally {
                setOpening(false);
              }
            }}
          />
          {linkError && (
            <AppText tone="danger" accessibilityLiveRegion="polite">
              {linkError}
            </AppText>
          )}
        </Surface>
      )}
      <AppText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
        Information and artwork provided by TheSportsDB. Some details may be incomplete or out of
        date.
      </AppText>
    </>
  );
}
