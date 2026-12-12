import Feather from '@expo/vector-icons/Feather';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { FavouriteButton } from '../src/features/favourites/components/FavouriteButton';
import { ThemeProvider } from '../src/shared/theme/ThemeProvider';

beforeAll(async () => {
  await Feather.loadFont();
});

it.each(['light', 'dark'] as const)(
  'communicates favourite selection through its icon, label and state in %s mode',
  (mode) => {
    const onPress = jest.fn();
    const content = (selected: boolean) => (
      <ThemeProvider mode={mode}>
        <FavouriteButton teamName="Arsenal" selected={selected} onPress={onPress} />
      </ThemeProvider>
    );
    const { rerender } = render(content(false));
    const add = screen.getByRole('button', { name: 'Add Arsenal to favourites', selected: false });
    expect(add).toHaveStyle({ minWidth: 48, minHeight: 48 });
    expect(screen.UNSAFE_getByType(Feather).props.name).toBe('heart');
    fireEvent.press(add);
    expect(onPress).toHaveBeenCalledTimes(1);

    rerender(content(true));
    const remove = screen.getByRole('button', {
      name: 'Remove Arsenal from favourites',
      selected: true,
    });
    expect(remove).toHaveStyle({ minWidth: 48, minHeight: 48 });
    expect(screen.UNSAFE_getByType(Feather).props.name).toBe('check');
    fireEvent.press(remove);
    expect(onPress).toHaveBeenCalledTimes(2);
  },
);

it('blocks changes while favourites are unavailable without losing selection semantics', () => {
  const onPress = jest.fn();
  render(
    <ThemeProvider>
      <FavouriteButton teamName="Arsenal" selected disabled onPress={onPress} />
    </ThemeProvider>,
  );
  const button = screen.getByRole('button', {
    name: 'Remove Arsenal from favourites',
    selected: true,
    disabled: true,
  });
  fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});
