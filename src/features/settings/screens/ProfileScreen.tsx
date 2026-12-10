import { useState } from 'react';
import { Platform, View } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { logout } from '../../auth/store/authThunks';
import { SessionNotice } from '../../auth/components/SessionNotice';
import { userDisplayName, userDisplayProfile, userInitials } from '../../auth/userDisplay';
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
  const account = useAppSelector((state) => state.auth.user);
  const user = userDisplayProfile(account);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const { themeMode, saveError, selectTheme } = useAppearance();
  return (
    <ScreenContainer>
      <AppHeader eyebrow="MAKE YOURSELF AT HOME" title="Your corner." />
      <SessionNotice />
      <Surface>
        <View
          accessibilityLabel={`Profile initials: ${userInitials(user)}`}
          style={{
            width: 80,
            minHeight: 80,
            borderRadius: t.radius.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: t.colors.primarySoft,
          }}
        >
          <AppText variant="title" tone="primary">
            {userInitials(user)}
          </AppText>
        </View>
        <View>
          <AppText variant="heading">{userDisplayName(user)}</AppText>
          <AppText tone="secondary">@{user?.username || 'Unavailable'}</AppText>
        </View>
        <AppText variant="label">Email address</AppText>
        <AppText tone="secondary">{user?.email?.trim() || 'Email not provided'}</AppText>
      </Surface>
      <Surface>
        <AppText variant="heading">Account information</AppText>
        <AppText tone="secondary">Account ID: {user?.id ?? 'Unavailable'}</AppText>
        <AppText tone="secondary">Provider: DummyJSON public demo</AppText>
        <AppText variant="caption" tone="secondary">
          {Platform.OS === 'web'
            ? 'Session protection: memory only. Reloading this page ends your session.'
            : 'Session protection: encrypted on this device with Expo SecureStore.'}
        </AppText>
        <AppText variant="caption" tone="secondary">
          Public test account. Registration is simulated and does not create a permanent account.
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
          Sports · Smart Search · Persistent dark mode
        </AppText>
      </Surface>
      {confirmingLogout ? (
        <Surface>
          <AppText variant="heading" accessibilityRole="header">
            Log out of ArenaX?
          </AppText>
          <AppText tone="secondary">
            This clears your saved session on this device. You will need to sign in again. Your
            saved favourites stay on this device for your account.
          </AppText>
          <AppButton
            title="Confirm logout"
            icon="log-out"
            onPress={() => {
              void dispatch(logout());
            }}
          />
          <AppButton
            title="Stay signed in"
            variant="ghost"
            onPress={() => setConfirmingLogout(false)}
          />
        </Surface>
      ) : (
        <AppButton
          title="Log out"
          icon="log-out"
          variant="secondary"
          onPress={() => setConfirmingLogout(true)}
        />
      )}
    </ScreenContainer>
  );
}
