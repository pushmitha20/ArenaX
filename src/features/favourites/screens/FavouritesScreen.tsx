import { useCallback } from 'react';
import { FlatList, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { FavouritesStackParamList, MainTabParamList } from '../../../app/navigation/types';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { EmptyState } from '../../../shared/components/States';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import { TeamCard } from '../../sports/components/TeamCard';
import { FavouritesNotice } from '../components/FavouritesNotice';
import { removeFavourite } from '../store/favouritesSlice';
import type { FavouriteTeam } from '../types/favourite';

const teamKey = (team: FavouriteTeam) => team.id;
export function FavouritesScreen({
  navigation,
}: NativeStackScreenProps<FavouritesStackParamList, 'Favourites'>) {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const { teams, status, saving, saveError } = useAppSelector((state) => state.favourites);
  const open = useCallback(
    (teamId: string) => navigation.navigate('TeamDetails', { teamId }),
    [navigation],
  );
  const remove = useCallback(
    (teamId: string) => {
      dispatch(removeFavourite(teamId));
    },
    [dispatch],
  );
  const discover = () =>
    navigation
      .getParent<BottomTabNavigationProp<MainTabParamList>>()
      ?.navigate('HomeTab', { screen: 'Home' });
  return (
    <ScreenContainer scroll={false} style={{ flex: 1, padding: 0, gap: 0 }}>
      <FlatList<FavouriteTeam>
        data={status === 'ready' ? teams : []}
        keyExtractor={teamKey}
        style={{ flex: 1, width: '100%' }}
        contentContainerStyle={{ padding: t.spacing.xl, gap: t.spacing.lg, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ gap: t.spacing.lg }}>
            <AppHeader eyebrow="YOUR COLLECTION" title="Close to the heart." />
            <AppText tone="secondary">Your teams, ready when you return.</AppText>
            <FavouritesNotice />
            {status === 'ready' && (
              <AppText variant="label">
                {teams.length} saved {teams.length === 1 ? 'team' : 'teams'}
              </AppText>
            )}
          </View>
        }
        ListEmptyComponent={
          status === 'ready' ? (
            <EmptyState
              icon="heart"
              title="Your collection starts here"
              description="Save the teams that move you. Tap a heart in discovery to keep them here."
              action={{ label: 'Discover Teams', onPress: discover }}
            />
          ) : undefined
        }
        renderItem={({ item }) => (
          <TeamCard team={item} favourite onOpen={open} onToggleFavourite={remove} />
        )}
        ListFooterComponent={
          status === 'ready' ? (
            <AppText
              variant="caption"
              tone={saveError ? 'danger' : 'secondary'}
              style={{ textAlign: 'center' }}
            >
              {saving
                ? 'Saving your collection...'
                : saveError
                  ? 'Changes have not been saved yet.'
                  : 'Saved on this device for your account. Summaries are available offline.'}
            </AppText>
          ) : undefined
        }
      />
    </ScreenContainer>
  );
}
