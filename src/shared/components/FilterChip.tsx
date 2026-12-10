import { Pressable } from 'react-native';
import { AppText } from './AppText';
import { useAppTheme } from '../theme/ThemeProvider';

export function FilterChip({
  label,
  selected,
  onPress,
  disabled = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  const t = useAppTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      style={({ pressed }) => ({
        minHeight: t.size.touch,
        paddingHorizontal: t.spacing.lg,
        paddingVertical: t.spacing.md,
        justifyContent: 'center',
        borderRadius: t.radius.pill,
        borderWidth: 1,
        borderColor: selected ? t.colors.primary : t.colors.border,
        backgroundColor: selected ? t.colors.primarySoft : t.colors.surface,
        opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
      })}
    >
      <AppText variant="label" tone={selected ? 'primary' : 'secondary'}>
        {label}
      </AppText>
    </Pressable>
  );
}
