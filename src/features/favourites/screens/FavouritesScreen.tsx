import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { FavouritesStackParamList } from '../../../app/navigation/types';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { EmptyState } from '../../../shared/components/States';
import { AppButton } from '../../../shared/components/AppButton';

export function FavouritesScreen({
  navigation,
}: NativeStackScreenProps<FavouritesStackParamList, 'Favourites'>) {
  return (
    <ScreenContainer>
      <AppHeader eyebrow="YOUR COLLECTION" title="Close to the heart." />
      <AppText tone="secondary">A home for the teams you’ll want to come back to.</AppText>
      <EmptyState
        icon="heart"
        title="Your collection starts here"
        description="Saving teams and restoring your favourites will be available in Phase 4, after live discovery is connected."
      />
      <AppButton
        title="Preview team details screen"
        icon="arrow-right"
        variant="secondary"
        onPress={() => navigation.navigate('TeamDetails', { teamId: 'foundation-preview' })}
      />
    </ScreenContainer>
  );
}
