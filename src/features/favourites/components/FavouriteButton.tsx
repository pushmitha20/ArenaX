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
      icon={selected ? 'check' : 'heart'}
      selected={selected}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={`${selected ? 'Remove' : 'Add'} ${teamName} ${selected ? 'from' : 'to'} favourites`}
      accessibilityHint={
        selected
          ? 'Saved for this account on this device.'
          : 'Save this team for this account on this device.'
      }
    />
  );
}
