import { View, type ViewProps } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';

export function Surface({ style, ...props }: ViewProps) {
  const t = useAppTheme();
  return (
    <View
      {...props}
      style={[
        {
          padding: t.spacing.xl,
          gap: t.spacing.lg,
          backgroundColor: t.colors.surface,
          borderRadius: t.radius.lg,
          borderWidth: 1,
          borderColor: t.colors.border,
          ...t.elevation.card,
        },
        style,
      ]}
    />
  );
}
