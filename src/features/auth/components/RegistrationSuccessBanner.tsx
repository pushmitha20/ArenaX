import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { AppText } from '../../../shared/components/AppText';
import { IconButton } from '../../../shared/components/IconButton';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';

type Props = {
  onDismiss: () => void;
};

export function RegistrationSuccessBanner({ onDismiss }: Props) {
  const t = useAppTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: t.spacing.sm,
        padding: t.spacing.md,
        backgroundColor: t.colors.successSoft,
        borderRadius: t.radius.md,
      }}
    >
      <Feather name="check-circle" size={20} color={t.colors.success} />
      <View style={{ flex: 1, minWidth: 0, gap: t.spacing.xs }}>
        <AppText variant="label" style={{ color: t.colors.success }} accessibilityRole="header">
          Registration successful!
        </AppText>
        <AppText variant="body" accessibilityLiveRegion="polite">
          This is a demo registration. Sign in with our public test account to start exploring
          ArenaX.
        </AppText>
      </View>
      <IconButton
        icon="x"
        accessibilityLabel="Dismiss success notification"
        onPress={onDismiss}
      />
    </View>
  );
}
