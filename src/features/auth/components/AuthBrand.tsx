import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { AppText } from '../../../shared/components/AppText';
import { IconButton } from '../../../shared/components/IconButton';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import { useAppearance } from '../../settings/hooks/useAppearance';

export function AuthBrand() {
  const t = useAppTheme();
  const { selectTheme } = useAppearance();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
      <View
        style={{
          height: t.size.touch,
          width: t.size.touch,
          backgroundColor: t.colors.primary,
          borderRadius: t.radius.md,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Feather name="activity" size={26} color={t.colors.onPrimary} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="heading">ArenaX</AppText>
        <AppText variant="caption" tone="secondary">
          Discover Your Game
        </AppText>
      </View>
      <IconButton
        icon={t.dark ? 'sun' : 'moon'}
        accessibilityLabel={`Switch to ${t.dark ? 'light' : 'dark'} mode`}
        onPress={() => selectTheme(t.dark ? 'light' : 'dark')}
      />
    </View>
  );
}
