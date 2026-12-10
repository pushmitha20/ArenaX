import { IconButton } from '../../../shared/components/IconButton';

export function FavouriteButton({
  teamName,
  selected,
  onPress,
  disabled = false,
}: {
  teamName: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <IconButton
      icon="heart"
      selected={selected}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={`${selected ? 'Remove' : 'Save'} ${teamName} ${selected ? 'from' : 'to'} favourites`}
      accessibilityHint="Saved for this account on this device."
    />
  );
}
