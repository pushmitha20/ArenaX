import { Provider } from 'react-redux';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createAppStore } from '../src/app/store';
import { RootNavigator } from '../src/app/navigation/RootNavigator';
import { ThemeProvider } from '../src/shared/theme/ThemeProvider';

jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

function renderApplication() {
  const appStore = createAppStore();
  render(
    <Provider store={appStore}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>,
  );
  return appStore;
}

it('opens registration and validates without creating an account', async () => {
  const appStore = renderApplication();
  fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
  await screen.findByText('Create your account');
  fireEvent.press(screen.getByRole('button', { name: 'Check registration form' }));
  await screen.findByText('Enter at least 2 characters.');
  expect(appStore.getState().auth.access).toBe('signedOut');
});

it('opens ID-only team details from Home and Favourites, then exits the guest flow', async () => {
  const appStore = renderApplication();
  fireEvent.press(screen.getByRole('button', { name: 'Explore the foundation' }));
  await screen.findByText('Find your next favourite.');
  expect(appStore.getState().auth.access).toBe('guest');
  fireEvent.press(screen.getByRole('button', { name: 'Preview team details screen' }));
  await screen.findByText('Team ID: foundation-preview');
  fireEvent.press(screen.getByRole('button', { name: 'Go back' }));
  await screen.findByText('Find your next favourite.');
  fireEvent.press(screen.getByLabelText('Favourite teams'));
  await screen.findByText('Close to the heart.');
  fireEvent.press(screen.getByRole('button', { name: 'Preview team details screen' }));
  await screen.findByText('Team ID: foundation-preview');
  fireEvent.press(screen.getByLabelText('Profile and appearance'));
  await screen.findByText('Your corner.');
  fireEvent.press(screen.getByRole('button', { name: 'Leave guest preview' }));
  await waitFor(() => expect(appStore.getState().auth.access).toBe('signedOut'));
  await screen.findByText('Welcome to ArenaX');
});
