import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { preferences } from '../../../shared/storage/preferences';
import type { ThemeMode } from '../../../shared/theme/tokens';

export const loadPreferences = createAsyncThunk('settings/load', () => preferences.readTheme());
export const saveTheme = createAsyncThunk('settings/saveTheme', (mode: ThemeMode) =>
  preferences.writeTheme(mode),
);

type SettingsState = {
  themeMode: ThemeMode;
  status: 'idle' | 'loading' | 'ready' | 'error';
  saveError: boolean;
  saveRequestId?: string;
};
const initialState: SettingsState = { themeMode: 'system', status: 'idle', saveError: false };

const slice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    continueWithDefaults(state) {
      state.status = 'ready';
    },
    themeChanged(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
      state.saveError = false;
    },
  },
  extraReducers: (builder) =>
    builder
      .addCase(loadPreferences.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadPreferences.fulfilled, (state, action) => {
        state.themeMode = action.payload;
        state.status = 'ready';
      })
      .addCase(loadPreferences.rejected, (state) => {
        state.status = 'error';
      })
      .addCase(saveTheme.pending, (state, action) => {
        state.saveError = false;
        state.saveRequestId = action.meta.requestId;
      })
      .addCase(saveTheme.fulfilled, (state, action) => {
        if (state.saveRequestId === action.meta.requestId) state.saveError = false;
      })
      .addCase(saveTheme.rejected, (state, action) => {
        if (state.saveRequestId === action.meta.requestId) state.saveError = true;
      }),
});

export const { continueWithDefaults, themeChanged } = slice.actions;
export const settingsReducer = slice.reducer;
