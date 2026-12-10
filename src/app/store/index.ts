import { configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';
import {
  createSessionService,
  type SessionService,
} from '../../features/auth/services/sessionService';
import { authReducer } from '../../features/auth/store/authSlice';
import { favouritesReducer } from '../../features/favourites/store/favouritesSlice';
import { settingsReducer } from '../../features/settings/store/settingsSlice';
import { sportsApi } from '../../features/sports/api/sportsApi';
import { createFavouritesStorage } from '../../features/favourites/storage/favouritesStorage';
import { createFavouritesListeners } from '../../features/favourites/store/favouritesListeners';

export const createAppStore = (
  session = createSessionService(),
  favourites = createFavouritesStorage(),
) => {
  const listeners = createFavouritesListeners();
  return configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      settings: settingsReducer,
      [sportsApi.reducerPath]: sportsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument: { session, favourites } },
      })
        .prepend(listeners.middleware)
        .concat(sportsApi.middleware),
  });
};
export const store = createAppStore();
export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
export type AppThunk<Result = void> = ThunkAction<
  Result,
  RootState,
  { session: SessionService },
  UnknownAction
>;
