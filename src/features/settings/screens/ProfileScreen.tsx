import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppDispatch } from '../../../app/store/hooks';
import { leaveGuestPreview } from '../../auth/store/authSlice';
import { useAppearance } from '../hooks/useAppearance';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { AppButton } from '../../../shared/components/AppButton';
import { FilterChip } from '../../../shared/components/FilterChip';
import { Surface } from '../../../shared/components/Surface';
import { APP } from '../../../shared/constants/app';

export function ProfileScreen() {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const { themeMode, saveError, selectTheme } = useAppearance();
  return (
    <ScreenContainer>
      <AppHeader eyebrow="MAKE YOURSELF AT HOME" title="Your corner." />
      <Surface>
        <Feather name="user" size={32} color={t.colors.primary} />
        <View>
          <AppText variant="heading">Guest explorer</AppText>
          <AppText tone="secondary">You’re previewing the ArenaX foundation.</AppText>
        </View>
        <AppText variant="caption" tone="secondary">
          Account details and session management arrive in Phase 2.
        </AppText>
      </Surface>
      <Surface>
        <View>
          <AppText variant="heading">Appearance</AppText>
          <AppText tone="secondary">Your game, in your light.</AppText>
        </View>
        <View style={{ flexDirection: 'row', gap: t.spacing.sm, flexWrap: 'wrap' }}>
          {(['light', 'dark', 'system'] as const).map((mode) => (
            <FilterChip
              key={mode}
              label={mode.charAt(0).toUpperCase() + mode.slice(1)}
              selected={themeMode === mode}
              onPress={() => selectTheme(mode)}
            />
          ))}
        </View>
        {saveError ? (
          <View style={{ gap: t.spacing.sm }}>
            <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite">
              Could not save your preference. Your current appearance is still active.
            </AppText>
            <AppButton
              title="Retry saving appearance"
              variant="secondary"
              onPress={() => selectTheme(themeMode)}
            />
          </View>
        ) : (
          <AppText variant="caption" tone="secondary">
            Saved on this device and restored when you return.
          </AppText>
        )}
      </Surface>
      <Surface>
        <AppText variant="eyebrow" tone="primary">
          ABOUT ARENAX
        </AppText>
        <AppText variant="label">{APP.tagline}</AppText>
        <AppText variant="caption" tone="secondary">
          {APP.university}
          {'\n'}
          {APP.module}
          {'\n'}
          {APP.assignment}
          {'\n'}Student index: {APP.studentIndex}
        </AppText>
        <AppText variant="caption" tone="secondary">
          Sports · Smart Search · Phase 1
        </AppText>
      </Surface>
      <AppButton
        title="Leave guest preview"
        icon="log-out"
        variant="secondary"
        onPress={() => dispatch(leaveGuestPreview())}
      />
    </ScreenContainer>
  );
}
