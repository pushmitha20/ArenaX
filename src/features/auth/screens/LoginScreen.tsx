import { useState } from 'react';
import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../app/navigation/types';
import { useAppDispatch } from '../../../app/store/hooks';
import { enterGuestPreview } from '../store/authSlice';
import { loginSchema, type LoginValues } from '../validation/authSchemas';
import { AuthBrand } from '../components/AuthBrand';
import { AppText } from '../../../shared/components/AppText';
import { AppButton } from '../../../shared/components/AppButton';
import { AppTextInput } from '../../../shared/components/AppTextInput';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { Surface } from '../../../shared/components/Surface';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const [checked, setChecked] = useState(false);
  const { control, handleSubmit, resetField } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  return (
    <ScreenContainer>
      <AuthBrand />
      <View style={{ gap: t.spacing.md, paddingTop: t.spacing.xl }}>
        <AppText variant="eyebrow" tone="primary">
          THE GAME STARTS HERE
        </AppText>
        <AppText variant="hero" accessibilityRole="header">
          Find your team.{'\n'}Feel the game.
        </AppText>
        <AppText tone="secondary">
          A new way to explore the teams, leagues and stories that move you.
        </AppText>
      </View>
      <Surface>
        <View>
          <AppText variant="heading">Welcome to ArenaX</AppText>
          <AppText variant="caption" tone="secondary">
            Account experience · Phase 1 preview
          </AppText>
        </View>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value, ref }, fieldState }) => (
            <AppTextInput
              label="Email address"
              icon="mail"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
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
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              inputRef={ref}
              error={fieldState.error?.message}
            />
          )}
        />
        <AppButton
          title="Check sign-in form"
          icon="arrow-right"
          onPress={() => {
            void handleSubmit(() => {
              setChecked(true);
              resetField('password');
            })();
          }}
        />
        {checked && (
          <AppText variant="caption" tone="primary" accessibilityLiveRegion="polite">
            Form validated. Sign-in will connect to the authentication service in Phase 2. No
            account session was created.
          </AppText>
        )}
        <AppButton
          title="Create an account"
          variant="ghost"
          onPress={() => navigation.navigate('Register')}
        />
      </Surface>
      <View style={{ gap: t.spacing.sm }}>
        <AppButton
          title="Explore the foundation"
          variant="secondary"
          icon="compass"
          onPress={() => dispatch(enterGuestPreview())}
        />
        <AppText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
          Guest preview · No account required
        </AppText>
      </View>
      <AppText variant="caption" tone="secondary" style={{ textAlign: 'center' }}>
        University of Moratuwa · IN3210 · 234214X
      </AppText>
    </ScreenContainer>
  );
}
