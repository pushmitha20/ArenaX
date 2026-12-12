import { useState, type ComponentPropsWithRef } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

type Props = TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  inputRef?: ComponentPropsWithRef<typeof TextInput>['ref'];
  icon?: React.ComponentProps<typeof Feather>['name'];
  trailing?: React.ReactNode;
};

export function AppTextInput({
  label,
  error,
  hint,
  icon,
  trailing,
  inputRef,
  style,
  onFocus,
  onBlur,
  editable = true,
  ...props
}: Props) {
  const t = useAppTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: t.spacing.sm }}>
      <AppText variant="label">{label}</AppText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: t.spacing.md,
          paddingHorizontal: t.spacing.lg,
          backgroundColor: t.colors.surface,
          borderWidth: 1,
          borderRadius: t.radius.md,
          borderColor: error ? t.colors.danger : focused ? t.colors.primary : t.colors.border,
          opacity: editable ? 1 : 0.55,
        }}
      >
        {icon && <Feather name={icon} size={20} color={t.colors.secondary} />}
        <TextInput
          {...props}
          ref={inputRef}
          editable={editable}
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={t.colors.secondary}
          selectionColor={t.colors.primary}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            {
              flex: 1,
              minWidth: 0,
              minHeight: t.size.input,
              paddingHorizontal: t.spacing.sm,
              paddingVertical: t.spacing.md,
              color: t.colors.text,
              fontFamily: t.typography.family,
              fontSize: t.typography.body.fontSize,
            },
            style,
          ]}
        />
        {trailing}
      </View>
      {(error || hint) && (
        <AppText
          variant="caption"
          tone={error ? 'danger' : 'secondary'}
          accessibilityLiveRegion="polite"
        >
          {error ?? hint}
        </AppText>
      )}
    </View>
  );
}
