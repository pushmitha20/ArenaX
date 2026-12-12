import { View } from 'react-native';
import { AppText } from '../../../shared/components/AppText';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';

export function DiscoveryHero({ compact = false }: { compact?: boolean }) {
  const t = useAppTheme();
  return (
    <View
      style={{
        backgroundColor: t.colors.hero,
        borderRadius: t.radius.lg,
        padding: compact ? t.spacing.lg : t.spacing.xl,
        gap: compact ? t.spacing.sm : t.spacing.xl,
        overflow: 'hidden',
      }}
    >
      <AppText variant="eyebrow" style={{ color: t.colors.heroMuted }}>
        DISCOVER YOUR GAME
      </AppText>
      <AppText variant={compact ? 'heading' : 'title'} style={{ color: t.colors.onHero }}>
        Big passion.{compact ? ' ' : '\n'}New discoveries.
      </AppText>
      {!compact && (
        <View
          accessible={false}
          style={{
            height: 100,
            borderWidth: 1,
            borderColor: t.colors.heroMuted,
            opacity: 0.5,
            borderRadius: t.radius.sm,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View
            style={{
              position: 'absolute',
              height: '100%',
              width: 1,
              backgroundColor: t.colors.heroMuted,
            }}
          />
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: t.radius.pill,
              borderWidth: 1,
              borderColor: t.colors.heroMuted,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: 0,
              width: 36,
              height: 60,
              borderWidth: 1,
              borderColor: t.colors.heroMuted,
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: 0,
              width: 36,
              height: 60,
              borderWidth: 1,
              borderColor: t.colors.heroMuted,
            }}
          />
        </View>
      )}
      <AppText variant="caption" style={{ color: t.colors.heroMuted }}>
        Teams worth following. Stories worth finding.
      </AppText>
    </View>
  );
}
