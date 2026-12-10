import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, Pressable, type PressableProps, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: React.ComponentProps<typeof Feather>['name'];
};

export function AppButton({
  title,
  loading = false,
  disabled,
  variant = 'primary',
  icon,
  ...props
}: Props) {
  const t = useAppTheme();
  const inactive = disabled || loading;
  const color = variant === 'primary' ? t.colors.onPrimary : t.colors.primary;
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      style={({ pressed }) => ({
        minHeight: t.size.button,
        borderRadius: t.radius.md,
        paddingHorizontal: t.spacing.lg,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: inactive ? 0.45 : pressed ? 0.8 : 1,
        backgroundColor:
          variant === 'primary'
            ? t.colors.primary
            : variant === 'secondary'
              ? t.colors.primarySoft
              : 'transparent',
      })}
    >
      <View
        style={{
          flexDirection: 'row',
          gap: t.spacing.sm,
          alignItems: 'center',
          paddingVertical: t.spacing.md,
        }}
      >
        {loading ? (
          <ActivityIndicator color={color} />
        ) : icon ? (
          <Feather name={icon} size={20} color={color} />
        ) : null}
        <AppText variant="label" style={{ color }}>
          {loading ? 'Please wait…' : title}
        </AppText>
      </View>
    </Pressable>
  );
}
