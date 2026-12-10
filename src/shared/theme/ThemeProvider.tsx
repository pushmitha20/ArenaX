import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { makeTheme, type ThemeMode } from './tokens';

const ThemeContext = createContext(makeTheme(false));

export function ThemeProvider({
  children,
  mode = 'system',
}: PropsWithChildren<{ mode?: ThemeMode }>) {
  const system = useColorScheme();
  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const theme = useMemo(() => makeTheme(dark), [dark]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useAppTheme = () => useContext(ThemeContext);
