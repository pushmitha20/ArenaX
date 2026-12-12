import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { makeTheme, type ThemeMode } from './tokens';

const ThemeContext = createContext(makeTheme(false));

export function ThemeProvider({
  children,
  mode = 'system',
}: PropsWithChildren<{ mode?: ThemeMode }>) {
  const system = useColorScheme();
  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const theme = useMemo(() => makeTheme(dark), [dark]);
  return (
    <ThemeContext.Provider value={theme}>
      {children}
      {Platform.OS === 'web' && (
        <style>
          {`
            input:-webkit-autofill,
            input:-webkit-autofill:hover,
            input:-webkit-autofill:focus,
            input:-webkit-autofill:active {
              -webkit-box-shadow: 0 0 0 1000px ${theme.colors.surface} inset !important;
              box-shadow: 0 0 0 1000px ${theme.colors.surface} inset !important;
              -webkit-text-fill-color: ${theme.colors.text} !important;
              caret-color: ${theme.colors.primary} !important;
              background-color: transparent !important;
            }
            input:autofill {
              box-shadow: 0 0 0 1000px ${theme.colors.surface} inset !important;
              color: ${theme.colors.text} !important;
              caret-color: ${theme.colors.primary} !important;
              background-color: transparent !important;
            }
          `}
        </style>
      )}
    </ThemeContext.Provider>
  );
}

export const useAppTheme = () => useContext(ThemeContext);
