import { Image, Pressable, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { AppText } from '../../../shared/components/AppText';
import { Surface } from '../../../shared/components/Surface';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import type { Team } from '../types/team';

export function TeamCard({
  team,
  favourite,
  onOpen,
  onToggleFavourite,
  disabled = false,
}: {
  team: Team;
  favourite: boolean;
  onOpen: (teamId: string) => void;
  onToggleFavourite: (teamId: string) => void;
  disabled?: boolean;
}) {
  const t = useAppTheme();
  return (
    <Surface style={{ flexDirection: 'row', alignItems: 'center', padding: t.spacing.lg }}>
      <Pressable
        onPress={() => onOpen(team.id)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`View ${team.name}, ${team.league}`}
        accessibilityState={{ disabled }}
        style={({ pressed }) => ({
          flex: 1,
          minHeight: t.size.touch,
          flexDirection: 'row',
          gap: t.spacing.md,
          alignItems: 'center',
          opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
        })}
      >
        {team.badgeUrl ? (
          <Image
            source={{ uri: team.badgeUrl }}
            accessibilityIgnoresInvertColors
            style={{ width: 48, height: 48 }}
            resizeMode="contain"
          />
        ) : (
          <Feather name="shield" size={36} color={t.colors.primary} />
        )}
        <View style={{ flex: 1 }}>
          <AppText variant="label">{team.name}</AppText>
          <AppText variant="caption" tone="secondary">
            {team.league} · {team.country}
          </AppText>
          <AppText variant="caption" tone="primary">
            {team.sport}
          </AppText>
        </View>
      </Pressable>
      <FavouriteButton
        teamName={team.name}
        selected={favourite}
        disabled={disabled}
        onPress={() => onToggleFavourite(team.id)}
      />
    </Surface>
  );
}
