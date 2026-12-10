import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PropsWithChildren } from 'react';
import { useAppTheme } from '../theme/ThemeProvider';

type Props = PropsWithChildren<{ scroll?: boolean; style?: StyleProp<ViewStyle> }>;

export function ScreenContainer({ children, scroll = true, style }: Props) {
  const t = useAppTheme();
  const content = (
    <View
      style={[
        {
          width: '100%',
          maxWidth: t.size.content,
          alignSelf: 'center',
          padding: t.spacing.xl,
          gap: t.spacing.xl,
          flexGrow: 1,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={{ flex: 1, backgroundColor: t.colors.background }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
