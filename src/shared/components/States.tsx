import { ActivityIndicator, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../theme/ThemeProvider';
import { AppText } from './AppText';
import { AppButton } from './AppButton';

type StateProps = { title: string; description: string };

export function EmptyState({
  title,
  description,
  icon = 'compass',
  action,
}: StateProps & {
  icon?: React.ComponentProps<typeof Feather>['name'];
  action?: { label: string; onPress: () => void };
}) {
  const t = useAppTheme();
  return (
    <View
      style={{
        alignItems: 'center',
        gap: t.spacing.md,
        padding: t.spacing.xl,
        borderRadius: t.radius.lg,
        backgroundColor: t.colors.surface,
        borderWidth: 1,
        borderColor: t.colors.border,
      }}
    >
      <View
        style={{
          padding: t.spacing.lg,
          borderRadius: t.radius.pill,
          backgroundColor: t.colors.primarySoft,
        }}
      >
        <Feather name={icon} size={28} color={t.colors.primary} />
      </View>
      <AppText variant="heading" style={{ textAlign: 'center' }} accessibilityRole="header">
        {title}
      </AppText>
      <AppText tone="secondary" style={{ textAlign: 'center' }}>
        {description}
      </AppText>
      {action && <AppButton title={action.label} onPress={action.onPress} variant="secondary" />}
    </View>
  );
}

export function LoadingState({ label = 'Getting ArenaX ready…' }: { label?: string }) {
  const t = useAppTheme();
  return (
    <View
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      style={{ padding: t.spacing.xxxl, gap: t.spacing.lg, alignItems: 'center' }}
    >
      <ActivityIndicator size="large" color={t.colors.primary} />
      <AppText tone="secondary">{label}</AppText>
    </View>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry: () => void;
}) {
  return (
    <View accessibilityLiveRegion="polite">
      <EmptyState
        title={title}
        description={description}
        icon="alert-circle"
        action={{ label: 'Try again', onPress: onRetry }}
      />
    </View>
  );
}

export function SkeletonCard() {
  const t = useAppTheme();
  return (
    <View
      accessibilityLabel="Loading team"
      accessibilityState={{ busy: true }}
      style={{
        padding: t.spacing.lg,
        gap: t.spacing.md,
        borderRadius: t.radius.md,
        backgroundColor: t.colors.surface,
      }}
    >
      {[100, 70, 40].map((width) => (
        <View
          key={width}
          style={{
            width: `${width}%`,
            height: t.spacing.lg,
            borderRadius: t.radius.sm,
            backgroundColor: t.colors.skeleton,
          }}
        />
      ))}
    </View>
  );
}
