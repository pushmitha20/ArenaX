import { useRef, useState } from 'react';
import { View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Feather from '@expo/vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../app/navigation/types';
import { registerSchema, type RegisterValues } from '../validation/authSchemas';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { AppButton } from '../../../shared/components/AppButton';
import { AppTextInput } from '../../../shared/components/AppTextInput';
import { IconButton } from '../../../shared/components/IconButton';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { Surface } from '../../../shared/components/Surface';
import { authApi, authErrorMessage } from '../api/authApi';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';

const fields = [
  { name: 'firstName', label: 'First name', placeholder: 'Alex', icon: 'user' },
  { name: 'lastName', label: 'Last name', placeholder: 'Morgan', icon: 'user' },
  { name: 'username', label: 'Username', placeholder: 'alex.morgan', icon: 'at-sign' },
  { name: 'email', label: 'Email address', placeholder: 'you@example.com', icon: 'mail' },
  { name: 'password', label: 'Password', placeholder: 'At least 8 characters', icon: 'lock' },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    placeholder: 'Re-enter your password',
    icon: 'lock',
  },
] as const;

export function RegisterScreen({
  navigation,
}: NativeStackScreenProps<AuthStackParamList, 'Register'>) {
  const t = useAppTheme();
  const [error, setError] = useState<string | null>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const submitting = useRef(false);
  const {
    control,
    handleSubmit,
    resetField,
    formState: { isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });
  const submit = async () => {
    // Lock before asynchronous validation so a second press cannot finish a
    // second handleSubmit and prematurely clear RHF's submitting state.
    if (submitting.current) return;
    submitting.current = true;
    try {
      await handleSubmit(async (values) => {
        setError(null);
        try {
          await authApi.register(values);
          resetField('password');
          resetField('confirmPassword');
          navigation.popTo('Login', { registrationSimulated: true });
        } catch (cause) {
          setError(authErrorMessage(cause));
        }
      })();
    } finally {
      submitting.current = false;
    }
  };
  return (
    <ScreenContainer style={{ padding: t.spacing.lg, gap: t.spacing.lg }}>
      <AppHeader
        eyebrow="DEMO REGISTRATION"
        title="Try registration."
        onBack={isSubmitting ? undefined : () => navigation.goBack()}
      />
      <AppText tone="secondary">Try the registration form with demo details.</AppText>
      <Surface style={{ gap: t.spacing.md, padding: t.spacing.lg }}>
        <AppText variant="heading">Demo registration</AppText>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: t.spacing.sm,
            padding: t.spacing.md,
            backgroundColor: t.colors.background,
            borderRadius: t.radius.sm,
          }}
        >
          <Feather name="info" size={t.spacing.lg} color={t.colors.secondary} />
          <AppText variant="caption" tone="secondary" style={{ flex: 1 }}>
            Registration is simulated. No permanent account is created, so these credentials cannot
            sign in.
          </AppText>
        </View>
        {fields.map((item) => (
          <Controller
            key={item.name}
            control={control}
            name={item.name}
            render={({ field: { onChange, onBlur, value, ref }, fieldState }) => (
              <AppTextInput
                label={item.label}
                placeholder={item.placeholder}
                icon={item.icon}
                secureTextEntry={
                  item.name === 'password'
                    ? !passwordVisible
                    : item.name === 'confirmPassword'
                      ? !confirmPasswordVisible
                      : false
                }
                editable={!isSubmitting}
                autoCapitalize={
                  item.name === 'firstName' || item.name === 'lastName' ? 'words' : 'none'
                }
                autoCorrect={false}
                keyboardType={item.name === 'email' ? 'email-address' : 'default'}
                autoComplete={
                  item.name === 'firstName'
                    ? 'given-name'
                    : item.name === 'lastName'
                      ? 'family-name'
                      : item.name === 'username'
                        ? 'username'
                        : item.name === 'email'
                          ? 'email'
                          : 'new-password'
                }
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                inputRef={ref}
                error={fieldState.error?.message}
                trailing={
                  item.name === 'password' ? (
                    <IconButton
                      icon={passwordVisible ? 'eye-off' : 'eye'}
                      accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
                      disabled={isSubmitting}
                      onPress={() => setPasswordVisible((visible) => !visible)}
                    />
                  ) : item.name === 'confirmPassword' ? (
                    <IconButton
                      icon={confirmPasswordVisible ? 'eye-off' : 'eye'}
                      accessibilityLabel={
                        confirmPasswordVisible ? 'Hide confirm password' : 'Show confirm password'
                      }
                      disabled={isSubmitting}
                      onPress={() => setConfirmPasswordVisible((visible) => !visible)}
                    />
                  ) : undefined
                }
              />
            )}
          />
        ))}
        <AppButton
          title="Submit demo registration"
          icon="arrow-right"
          loading={isSubmitting}
          onPress={() => {
            void submit();
          }}
        />
        {error && (
          <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite">
            {error}
          </AppText>
        )}
      </Surface>
      <AppButton
        title="Back to sign in"
        variant="ghost"
        disabled={isSubmitting}
        onPress={() => navigation.goBack()}
      />
    </ScreenContainer>
  );
}
