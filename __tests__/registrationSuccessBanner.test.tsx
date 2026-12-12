import Feather from '@expo/vector-icons/Feather';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { RegistrationSuccessBanner } from '../src/features/auth/components/RegistrationSuccessBanner';
import { ThemeProvider } from '../src/shared/theme/ThemeProvider';

beforeAll(async () => {
  await Feather.loadFont();
});

it.each(['light', 'dark'] as const)(
  'preserves clear simulated completion, icons and independent accessible actions in %s mode',
  (mode) => {
    const onDismiss = jest.fn();
    const onUseDemo = jest.fn();
    render(
      <ThemeProvider mode={mode}>
        <RegistrationSuccessBanner onDismiss={onDismiss} onUseDemo={onUseDemo} />
      </ThemeProvider>,
    );
    expect(screen.getByRole('header', { name: 'Demo registration complete' })).toBeTruthy();
    expect(
      screen.getByText('No permanent account was created. Sign in with the public demo account.'),
    ).toHaveProp('accessibilityLiveRegion', 'polite');
    expect(screen.queryByText('Registration successful!')).toBeNull();
    expect(screen.UNSAFE_getAllByType(Feather).map((icon) => icon.props.name)).toEqual(
      expect.arrayContaining(['check-circle', 'x', 'play']),
    );
    const dismiss = screen.getByRole('button', { name: 'Dismiss success notification' });
    const demo = screen.getByRole('button', { name: 'Use demo credentials' });
    expect(dismiss).toHaveStyle({ minWidth: 48, minHeight: 48 });
    expect(demo).toHaveStyle({ minHeight: 56 });
    expect(onDismiss).not.toHaveBeenCalled();
    expect(onUseDemo).not.toHaveBeenCalled();
    fireEvent.press(demo);
    expect(onUseDemo).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
    fireEvent.press(dismiss);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onUseDemo).toHaveBeenCalledTimes(1);
  },
);
