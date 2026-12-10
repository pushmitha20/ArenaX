import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import type { ThemeMode } from '../theme/tokens';

const THEME_KEY = '@arenax/theme/v1';
const themeSchema = z.enum(['light', 'dark', 'system']);
let writeQueue: Promise<void> = Promise.resolve();

export const preferences = {
  async readTheme(): Promise<ThemeMode> {
    const value = await AsyncStorage.getItem(THEME_KEY);
    const parsed = themeSchema.safeParse(value);
    return parsed.success ? parsed.data : 'system';
  },
  writeTheme(mode: ThemeMode): Promise<void> {
    // Serialize fast successive changes so the last selected preference wins.
    const operation = writeQueue.then(() => AsyncStorage.setItem(THEME_KEY, mode));
    writeQueue = operation.catch(() => undefined);
    return operation;
  },
};
