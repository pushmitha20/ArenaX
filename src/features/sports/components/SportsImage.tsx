import { useState } from 'react';
import { Image, View, type DimensionValue } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';

type Props = {
  uri?: string;
  fallbackUri?: string;
  label: string;
  width?: DimensionValue;
  aspectRatio?: number;
  artwork?: boolean;
};
export function SportsImage(props: Props) {
  // A reused FlatList cell gets a fresh failure state when its image changes.
  return <ImageWithFallback key={`${props.uri}|${props.fallbackUri}`} {...props} />;
}
function ImageWithFallback({
  uri,
  fallbackUri,
  label,
  width = 64,
  aspectRatio = 1,
  artwork = false,
}: Props) {
  const t = useAppTheme();
  const [attempt, setAttempt] = useState(0);
  const sources = [uri, fallbackUri].filter((value): value is string => !!value);
  const source = sources[attempt];
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={source ? label : `${label} unavailable`}
      style={{
        width,
        aspectRatio,
        backgroundColor: t.colors.primarySoft,
        borderRadius: t.radius.md,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Feather
        name={artwork ? 'image' : 'shield'}
        size={artwork ? 40 : 28}
        color={t.colors.primary}
      />
      {source && (
        <Image
          accessible={false}
          testID={artwork ? 'team-artwork' : 'team-badge'}
          source={{ uri: source }}
          onError={() => setAttempt((index) => index + 1)}
          accessibilityIgnoresInvertColors
          resizeMode={artwork ? 'cover' : 'contain'}
          style={{ width: '100%', height: '100%', position: 'absolute' }}
        />
      )}
    </View>
  );
}
