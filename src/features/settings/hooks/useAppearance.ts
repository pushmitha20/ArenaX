import { useAppDispatch, useAppSelector } from '../../../app/store/hooks';
import { saveTheme, themeChanged } from '../store/settingsSlice';
import type { ThemeMode } from '../../../shared/theme/tokens';

export function useAppearance() {
  const dispatch = useAppDispatch();
  const { themeMode, saveError } = useAppSelector((state) => state.settings);
  const selectTheme = (mode: ThemeMode) => {
    dispatch(themeChanged(mode));
    void dispatch(saveTheme(mode));
  };
  return { themeMode, saveError, selectTheme };
}
