import Feather from '@expo/vector-icons/Feather';
import { Pressable, type PressableProps } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';

type Props = Omit<PressableProps, 'style' | 'children' | 'accessibilityLabel'> & {
  icon: React.ComponentProps<typeof Feather>['name'];
  accessibilityLabel: string;
  selected?: boolean;
};

export function IconButton({ icon, selected = false, disabled, ...props }: Props) {
  const t = useAppTheme();
  return (
    <Pressable
      {...props}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      style={({ pressed }) => ({
        minWidth: t.size.touch,
        minHeight: t.size.touch,
        borderRadius: t.radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.6 : 1,
        backgroundColor: selected ? t.colors.primarySoft : t.colors.surface,
      })}
    >
      <Feather name={icon} size={t.size.icon} color={selected ? t.colors.primary : t.colors.text} />
    </Pressable>
  );
}
