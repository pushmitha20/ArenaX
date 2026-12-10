import { useEffect, useState, type PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import Feather from '@expo/vector-icons/Feather';
import { store } from '../store';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadPreferences, continueWithDefaults } from '../../features/settings/store/settingsSlice';
import { ThemeProvider, useAppTheme } from '../../shared/theme/ThemeProvider';
import { ScreenContainer } from '../../shared/components/ScreenContainer';
import { ErrorState, LoadingState } from '../../shared/components/States';
import { AppButton } from '../../shared/components/AppButton';

function Bootstrap({ children, onRetryFonts }: PropsWithChildren<{ onRetryFonts: () => void }>) {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.settings.status);
  const t = useAppTheme();
  const [fontsLoaded, fontError] = useFonts(Feather.font);
  useEffect(() => {
    if (status === 'idle') void dispatch(loadPreferences());
  }, [dispatch, status]);
  return (
    <>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      {fontError ? (
        <ScreenContainer>
          <ErrorState
            title="Icons could not load"
            description="Try loading the bundled icon font again."
            onRetry={onRetryFonts}
          />
        </ScreenContainer>
      ) : !fontsLoaded || status === 'idle' || status === 'loading' ? (
        <ScreenContainer>
          <LoadingState />
        </ScreenContainer>
      ) : status === 'error' ? (
        <ScreenContainer>
          <ErrorState
            title="Preferences could not load"
            description="We couldn’t read your saved appearance. Try again or continue with the default theme."
            onRetry={() => {
              void dispatch(loadPreferences());
            }}
          />
          <AppButton
            title="Continue with default theme"
            variant="secondary"
            onPress={() => dispatch(continueWithDefaults())}
          />
        </ScreenContainer>
      ) : (
        children
      )}
    </>
  );
}

export function AppProviders({ children }: PropsWithChildren) {
  const [attempt, setAttempt] = useState(0);
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ConnectedTheme>
          <Bootstrap key={attempt} onRetryFonts={() => setAttempt((value) => value + 1)}>
            {children}
          </Bootstrap>
        </ConnectedTheme>
      </SafeAreaProvider>
    </Provider>
  );
}

function ConnectedTheme({ children }: PropsWithChildren) {
  const mode = useAppSelector((state) => state.settings.themeMode);
  return <ThemeProvider mode={mode}>{children}</ThemeProvider>;
}
