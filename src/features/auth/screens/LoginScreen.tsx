import { useState } from 'react';
import { Platform, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../app/navigation/types';
import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { signIn } from '../store/authThunks';
import { authActions } from '../store/authSlice';
import { DEMO_ACCOUNT } from '../api/authApi';
import { loginSchema, type LoginValues } from '../validation/authSchemas';
import { AuthBrand } from '../components/AuthBrand';
import { RegistrationSuccessBanner } from '../components/RegistrationSuccessBanner';
import { AppText } from '../../../shared/components/AppText';
import { AppButton } from '../../../shared/components/AppButton';
import { AppTextInput } from '../../../shared/components/AppTextInput';
import { IconButton } from '../../../shared/components/IconButton';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { Surface } from '../../../shared/components/Surface';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';

export function LoginScreen({
  navigation,
  route,
}: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.auth);
  const [visible, setVisible] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });
  const busy = isSubmitting || status === 'signingIn';
  const submit = handleSubmit(async (values) => {
    await dispatch(signIn(values));
  });
  const fillDemoCredentials = () => {
    reset({ ...DEMO_ACCOUNT });
    setVisible(false);
    dispatch(authActions.clearAuthError());
  };
  return (
    <ScreenContainer style={{ padding: t.spacing.lg, gap: t.spacing.lg }}>
      <AuthBrand />
      <View style={{ gap: t.spacing.sm, paddingTop: t.spacing.md }}>
        <AppText variant="eyebrow" tone="primary">
          THE GAME STARTS HERE
        </AppText>
        <AppText variant="hero" accessibilityRole="header">
          Find your team.{'\n'}Feel the game.
        </AppText>
        <AppText tone="secondary">Welcome back. Your next discovery is waiting.</AppText>
      </View>
      {route.params?.registrationSimulated && (
        <RegistrationSuccessBanner
          onDismiss={() => navigation.setParams({ registrationSimulated: undefined })}
          onUseDemo={() => {
            fillDemoCredentials();
            navigation.setParams({ registrationSimulated: undefined });
          }}
        />
      )}
      <Surface style={{ gap: t.spacing.md, padding: t.spacing.lg }}>
        <View>
          <AppText variant="heading">Welcome to ArenaX</AppText>
          <AppText variant="caption" tone="secondary">
            Sign in with an existing DummyJSON account.
          </AppText>
        </View>
        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value, ref }, fieldState }) => (
            <AppTextInput
              label="Username"
              icon="user"
              placeholder="Your username"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              editable={!busy}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              inputRef={ref}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value, ref }, fieldState }) => (
            <AppTextInput
              label="Password"
              icon="lock"
              placeholder="Enter your password"
              secureTextEntry={!visible}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              editable={!busy}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              inputRef={ref}
              error={fieldState.error?.message}
              returnKeyType="go"
              onSubmitEditing={() => {
                if (!busy) void submit();
              }}
              trailing={
                <IconButton
                  icon={visible ? 'eye-off' : 'eye'}
                  accessibilityLabel={visible ? 'Hide password' : 'Show password'}
                  disabled={busy}
                  onPress={() => setVisible((current) => !current)}
                />
              }
            />
          )}
        />
        {error && (
          <AppText tone="danger" accessibilityLiveRegion="polite">
            {error}
          </AppText>
        )}
        <AppButton
          title="Sign In"
          icon="arrow-right"
          loading={busy}
          onPress={() => {
            void submit();
          }}
        />
        <AppButton
          title="Try demo registration"
          variant="ghost"
          disabled={busy}
          onPress={() => {
            dispatch(authActions.clearAuthError());
            navigation.navigate('Register');
          }}
        />
      </Surface>
      <Surface style={{ gap: t.spacing.md, padding: t.spacing.lg }}>
        <AppText variant="label">Public test credentials</AppText>
        <AppText variant="caption" tone="secondary">
          Username: emilys / Password: emilyspass. Demo data only.
        </AppText>
        <AppButton
          title="Use public demo credentials"
          variant="secondary"
          icon="play"
          disabled={busy}
          onPress={fillDemoCredentials}
        />
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing.sm }}>
          <Feather name="info" size={t.spacing.lg} color={t.colors.secondary} />
          <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
            {Platform.OS === 'web'
              ? 'Browser sessions end when you reload or close this page.'
              : 'Your session is encrypted on this device using Expo SecureStore.'}
          </AppText>
        </View>
      </Surface>
    </ScreenContainer>
  );
}
