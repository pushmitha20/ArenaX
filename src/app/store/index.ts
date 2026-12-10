import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '../../features/auth/store/authSlice';
import { favouritesReducer } from '../../features/favourites/store/favouritesSlice';
import { settingsReducer } from '../../features/settings/store/settingsSlice';
import { sportsApi } from '../../features/sports/api/sportsApi';

export const createAppStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      settings: settingsReducer,
      [sportsApi.reducerPath]: sportsApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(sportsApi.middleware),
  });
export const store = createAppStore();
export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
