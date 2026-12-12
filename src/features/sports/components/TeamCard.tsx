import { memo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { AppText } from '../../../shared/components/AppText';
import { Surface } from '../../../shared/components/Surface';
import { FavouriteButton } from '../../favourites/components/FavouriteButton';
import { useAppTheme } from '../../../shared/theme/ThemeProvider';
import type { Team } from '../types/team';
import { SportsImage } from './SportsImage';

export const TeamCard = memo(function TeamCard({
  team,
  favourite,
  onOpen,
  onToggleFavourite,
  disabled = false,
  favouriteDisabled = false,
}: {
  team: Team;
  favourite: boolean;
  onOpen: (teamId: string) => void;
  onToggleFavourite: (teamId: string) => void;
  disabled?: boolean;
  favouriteDisabled?: boolean;
}) {
  const t = useAppTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Surface
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: t.spacing.md,
        gap: t.spacing.sm,
      }}
    >
      <Pressable
        onPress={() => onOpen(team.id)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`View ${team.name}${team.league ? `, ${team.league}` : ''}`}
        accessibilityState={{ disabled }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={({ pressed }) => ({
          flex: 1,
          minWidth: 0,
          minHeight: t.size.touch,
          borderWidth: 2,
          borderColor: focused ? t.colors.primary : 'transparent',
          borderRadius: t.radius.md,
          flexDirection: 'row',
          gap: t.spacing.sm,
          alignItems: 'center',
          opacity: disabled ? 0.45 : pressed ? 0.7 : 1,
        })}
      >
        <SportsImage uri={team.badgeUrl} label={`${team.name} badge`} width={56} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="label" numberOfLines={2}>
            {team.name}
          </AppText>
          {(team.league || team.country) && (
            <AppText variant="caption" tone="secondary" numberOfLines={2}>
              {[team.league, team.country].filter(Boolean).join(' · ')}
            </AppText>
          )}
          {team.sport && (
            <AppText variant="caption" tone="primary" numberOfLines={2}>
              {team.sport}
            </AppText>
          )}
        </View>
        <Feather
          name="chevron-right"
          size={18}
          color={t.colors.secondary}
          style={{ flexShrink: 0 }}
        />
      </Pressable>
      <FavouriteButton
        teamName={team.name}
        selected={favourite}
        disabled={disabled || favouriteDisabled}
        onPress={() => onToggleFavourite(team.id)}
      />
    </Surface>
  );
});
