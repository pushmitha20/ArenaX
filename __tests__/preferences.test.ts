import AsyncStorage from '@react-native-async-storage/async-storage';
import { preferences } from '../src/shared/storage/preferences';
import { createAppStore } from '../src/app/store';
import {
  loadPreferences,
  saveTheme,
  themeChanged,
} from '../src/features/settings/store/settingsSlice';

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
});

describe('persistent appearance', () => {
  it('defaults safely on first launch and invalid stored values', async () => {
    expect(await preferences.readTheme()).toBe('system');
    await AsyncStorage.setItem('@arenax/theme/v1', 'invalid');
    expect(await preferences.readTheme()).toBe('system');
  });

  it('restores the last of several rapid changes in a new store', async () => {
    await Promise.all([
      preferences.writeTheme('dark'),
      preferences.writeTheme('light'),
      preferences.writeTheme('system'),
    ]);
    const restartedStore = createAppStore();
    await restartedStore.dispatch(loadPreferences());
    expect(restartedStore.getState().settings.themeMode).toBe('system');
    expect(restartedStore.getState().settings.status).toBe('ready');
  });

  it('reports a failed write and allows a later successful retry', async () => {
    const appStore = createAppStore();
    appStore.dispatch(themeChanged('dark'));
    jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error('storage unavailable'));
    await appStore.dispatch(saveTheme('dark'));
    expect(appStore.getState().settings.saveError).toBe(true);
    expect(appStore.getState().settings.themeMode).toBe('dark');
    await appStore.dispatch(saveTheme('dark'));
    expect(appStore.getState().settings.saveError).toBe(false);
    expect(await preferences.readTheme()).toBe('dark');
  });

  it('exposes read failures so bootstrap can offer retry', async () => {
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('storage unavailable'));
    const appStore = createAppStore();
    await appStore.dispatch(loadPreferences());
    expect(appStore.getState().settings.status).toBe('error');
    await appStore.dispatch(loadPreferences());
    expect(appStore.getState().settings.status).toBe('ready');
  });
});
