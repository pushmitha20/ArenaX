import { View } from 'react-native';
import type { ReactNode } from 'react';
import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { useAppTheme } from '../theme/ThemeProvider';

export function AppHeader({
  title,
  eyebrow,
  onBack,
  right,
}: {
  title: string;
  eyebrow?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  const t = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
      {onBack && <IconButton icon="arrow-left" accessibilityLabel="Go back" onPress={onBack} />}
      <View style={{ flex: 1, gap: t.spacing.xs }}>
        {eyebrow && (
          <AppText variant="eyebrow" tone="primary">
            {eyebrow}
          </AppText>
        )}
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
      </View>
      {right}
    </View>
  );
}
