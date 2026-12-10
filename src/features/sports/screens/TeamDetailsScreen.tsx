import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../app/navigation/types';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { EmptyState } from '../../../shared/components/States';
import { Surface } from '../../../shared/components/Surface';

// Both discovery stacks use exactly the same ID-only details route contract.
export function TeamDetailsScreen({
  navigation,
  route,
}: NativeStackScreenProps<HomeStackParamList, 'TeamDetails'>) {
  return (
    <ScreenContainer>
      <AppHeader
        eyebrow="TEAM DISCOVERY"
        title="Behind the badge."
        onBack={() => navigation.goBack()}
      />
      <EmptyState
        title="Every team has a story"
        icon="shield"
        description="Team identity, league, stadium and background will be loaded by team ID in Phase 3. This screen is a navigation foundation."
      />
      <Surface>
        <AppText variant="eyebrow" tone="primary">
          NAVIGATION PREVIEW
        </AppText>
        <AppText variant="label">Team ID: {route.params.teamId}</AppText>
        <AppText variant="caption" tone="secondary">
          No team data has been fetched. This preview does not represent a real team.
        </AppText>
      </Surface>
    </ScreenContainer>
  );
}
