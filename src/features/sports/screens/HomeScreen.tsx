import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../../../app/navigation/types';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { AppTextInput } from '../../../shared/components/AppTextInput';
import { AppButton } from '../../../shared/components/AppButton';
import { Surface } from '../../../shared/components/Surface';
import { EmptyState } from '../../../shared/components/States';
import { IconButton } from '../../../shared/components/IconButton';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import { useAppearance } from '../../settings/hooks/useAppearance';
import { DiscoveryHero } from '../components/DiscoveryHero';
import { useAppSelector } from '../../../app/store/hooks';
import { userDisplayName } from '../../auth/userDisplay';
import { SessionNotice } from '../../auth/components/SessionNotice';

export function HomeScreen({ navigation }: NativeStackScreenProps<HomeStackParamList, 'Home'>) {
  const t = useAppTheme();
  const { selectTheme } = useAppearance();
  const user = useAppSelector((state) => state.auth.user);
  return (
    <ScreenContainer>
      <AppHeader
        eyebrow={`WELCOME, ${userDisplayName(user)}`}
        title="Find your next favourite."
        right={
          <IconButton
            icon={t.dark ? 'sun' : 'moon'}
            accessibilityLabel={`Switch to ${t.dark ? 'light' : 'dark'} mode`}
            onPress={() => selectTheme(t.dark ? 'light' : 'dark')}
          />
        }
      />
      <SessionNotice />
      <DiscoveryHero />
      <AppTextInput
        label="Smart Search"
        icon="search"
        placeholder="Search teams, discover more"
        editable={false}
        hint="Team search and sport / league filters arrive in Phase 3."
      />
      <View style={{ gap: t.spacing.md }}>
        <AppText variant="heading" accessibilityRole="header">
          Explore teams
        </AppText>
        <EmptyState
          title="A new field to explore"
          description="The discovery experience is taking shape. Live teams and leagues will appear when the sports service is connected in Phase 3."
          icon="shield"
        />
      </View>
      <Surface>
        <View style={{ flexDirection: 'row', gap: t.spacing.md, alignItems: 'center' }}>
          <Feather name="layers" size={22} color={t.colors.primary} />
          <AppText variant="heading">Built for what’s next</AppText>
        </View>
        <AppText tone="secondary">
          You’re signed in to ArenaX. Live teams and Smart Search arrive in Phase 3; your appearance
          preference is already saved on this device.
        </AppText>
        <AppButton
          title="Preview team details screen"
          variant="secondary"
          icon="arrow-right"
          onPress={() => navigation.navigate('TeamDetails', { teamId: 'foundation-preview' })}
        />
      </Surface>
    </ScreenContainer>
  );
}
