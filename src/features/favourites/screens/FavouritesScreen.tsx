import { FlatList, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FavouritesStackParamList } from '../../../app/navigation/types';
import { useAppSelector } from '../../../app/store/hooks';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { EmptyState } from '../../../shared/components/States';
import { AppButton } from '../../../shared/components/AppButton';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';

export function FavouritesScreen({
  navigation,
}: NativeStackScreenProps<FavouritesStackParamList, 'Favourites'>) {
  const t = useAppTheme();
  const ids = useAppSelector((state) => state.favourites.teams.map((team) => team.id));
  return (
    <ScreenContainer scroll={false} style={{ flex: 1, padding: 0, gap: 0 }}>
      <FlatList
        data={ids}
        keyExtractor={(id) => id}
        style={{ flex: 1, width: '100%' }}
        contentContainerStyle={{ padding: t.spacing.xl, gap: t.spacing.lg, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ gap: t.spacing.lg }}>
            <AppHeader eyebrow="YOUR COLLECTION" title="Close to the heart." />
            <AppText tone="secondary">
              Your temporary team selections live here. They clear when you restart or log out;
              persistent favourites and a full collection arrive in Phase 4.
            </AppText>
            {!!ids.length && <AppText variant="label">{ids.length} selected this session</AppText>}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart"
            title="Your collection starts here"
            description="Tap a team's heart in discovery to select it for this session."
          />
        }
        renderItem={({ item: teamId }) => (
          <AppButton
            title={`View selected team ${teamId}`}
            icon="shield"
            variant="secondary"
            onPress={() => navigation.navigate('TeamDetails', { teamId })}
          />
        )}
      />
    </ScreenContainer>
  );
}
