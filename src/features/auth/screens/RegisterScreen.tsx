import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../../../app/navigation/types';
import { registerSchema, type RegisterValues } from '../validation/authSchemas';
import { AppHeader } from '../../../shared/components/AppHeader';
import { AppText } from '../../../shared/components/AppText';
import { AppButton } from '../../../shared/components/AppButton';
import { AppTextInput } from '../../../shared/components/AppTextInput';
import { ScreenContainer } from '../../../shared/components/ScreenContainer';
import { Surface } from '../../../shared/components/Surface';

const fields = [
  { name: 'name', label: 'Your name', placeholder: 'Alex Morgan', icon: 'user' },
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
  const [checked, setChecked] = useState(false);
  const { control, handleSubmit, resetField } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });
  return (
    <ScreenContainer>
      <AppHeader
        eyebrow="JOIN THE DISCOVERY"
        title="Make it your game."
        onBack={() => navigation.goBack()}
      />
      <AppText tone="secondary">Your teams. Your leagues. One place to discover them all.</AppText>
      <Surface>
        <AppText variant="heading">Create your account</AppText>
        <AppText variant="caption" tone="secondary">
          Form preview. Account creation will be available in Phase 2.
        </AppText>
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
                secureTextEntry={item.name === 'password' || item.name === 'confirmPassword'}
                autoCapitalize={item.name === 'name' ? 'words' : 'none'}
                autoCorrect={false}
                keyboardType={item.name === 'email' ? 'email-address' : 'default'}
                autoComplete={
                  item.name === 'name' ? 'name' : item.name === 'email' ? 'email' : 'new-password'
                }
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                inputRef={ref}
                error={fieldState.error?.message}
              />
            )}
          />
        ))}
        <AppButton
          title="Check registration form"
          icon="arrow-right"
          onPress={() => {
            void handleSubmit(() => {
              setChecked(true);
              resetField('password');
              resetField('confirmPassword');
            })();
          }}
        />
        {checked && (
          <AppText variant="caption" tone="primary" accessibilityLiveRegion="polite">
            Form validated. No account was created or credentials stored. Authentication arrives in
            Phase 2.
          </AppText>
        )}
      </Surface>
      <AppButton title="Back to sign in" variant="ghost" onPress={() => navigation.goBack()} />
    </ScreenContainer>
  );
}
