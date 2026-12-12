import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, type PressableProps } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';

type Props = Omit<PressableProps, 'style' | 'children' | 'accessibilityLabel'> & {
  icon: React.ComponentProps<typeof Feather>['name'];
  accessibilityLabel: string;
  selected?: boolean;
};

export function IconButton({ icon, selected = false, disabled, onFocus, onBlur, ...props }: Props) {
  const t = useAppTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      {...props}
      disabled={disabled}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      style={({ pressed }) => ({
        minWidth: t.size.touch,
        minHeight: t.size.touch,
        borderWidth: 2,
        borderColor: focused ? t.colors.primary : 'transparent',
        borderRadius: t.radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.6 : 1,
        backgroundColor: selected ? t.colors.primary : t.colors.surface,
      })}
    >
      <Feather
        name={icon}
        size={t.size.icon}
        color={selected ? t.colors.onPrimary : t.colors.text}
      />
    </Pressable>
  );
}
