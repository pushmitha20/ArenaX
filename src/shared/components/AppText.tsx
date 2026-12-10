import { Text, type TextProps } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import type { AppTheme } from '../theme/tokens';

type Props = TextProps & {
  variant?: Exclude<keyof AppTheme['typography'], 'family'>;
  tone?: 'text' | 'secondary' | 'primary' | 'danger';
};

export function AppText({ variant = 'body', tone = 'text', style, ...props }: Props) {
  const theme = useAppTheme();
  return (
    <Text
      {...props}
      style={[
        { fontFamily: theme.typography.family, color: theme.colors[tone] },
        theme.typography[variant],
        style,
      ]}
    />
  );
}
