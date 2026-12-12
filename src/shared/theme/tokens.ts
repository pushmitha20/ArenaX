import { Platform } from 'react-native';

export const tokens = {
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 },
  radius: { sm: 10, md: 16, lg: 24, pill: 999 },
  size: { touch: 48, input: 56, button: 56, icon: 22, content: 600 },
  typography: {
    family: Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }),
    hero: { fontSize: 44, lineHeight: 49, fontWeight: '800', letterSpacing: -1.8 },
    title: { fontSize: 30, lineHeight: 37, fontWeight: '700', letterSpacing: -0.9 },
    heading: { fontSize: 21, lineHeight: 28, fontWeight: '700', letterSpacing: -0.4 },
    body: { fontSize: 16, lineHeight: 25, fontWeight: '400' },
    label: { fontSize: 14, lineHeight: 21, fontWeight: '600' },
    caption: { fontSize: 12, lineHeight: 19, fontWeight: '500' },
    eyebrow: { fontSize: 11, lineHeight: 17, fontWeight: '700', letterSpacing: 1.6 },
  },
  elevation: {
    card: {
      shadowColor: '#101828',
      shadowOpacity: 0.05,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
    },
  },
} as const;

export const palettes = {
  light: {
    background: '#F5F7FA',
    surface: '#FFFFFF',
    primary: '#0B806C',
    text: '#101828',
    secondary: '#667085',
    border: '#E4E7EC',
    primarySoft: '#E7F4F0',
    onPrimary: '#FFFFFF',
    danger: '#B42318',
    warning: '#B54708',
    success: '#067647',
    successSoft: '#ECFDF3',
    skeleton: '#E4E7EC',
    hero: '#103D35',
    onHero: '#FFFFFF',
    heroMuted: '#B8D9D1',
  },
  dark: {
    background: '#0B1220',
    surface: '#131E2E',
    primary: '#2DD4BF',
    text: '#F8FAFC',
    secondary: '#94A3B8',
    border: '#263449',
    primarySoft: '#143C3A',
    onPrimary: '#0B1220',
    danger: '#FDA29B',
    warning: '#FEC84B',
    success: '#6CE9A6',
    successSoft: '#12372A',
    skeleton: '#263449',
    hero: '#103D35',
    onHero: '#FFFFFF',
    heroMuted: '#B8D9D1',
  },
} as const;

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppTheme = typeof tokens & {
  colors: { [K in keyof typeof palettes.light]: string };
  dark: boolean;
};
export const makeTheme = (dark: boolean): AppTheme => ({
  ...tokens,
  colors: dark ? palettes.dark : palettes.light,
  dark,
});
