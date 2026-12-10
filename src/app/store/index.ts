import { configureStore, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';
import {
  createSessionService,
  type SessionService,
} from '../../features/auth/services/sessionService';
import { authReducer } from '../../features/auth/store/authSlice';
import { favouritesReducer } from '../../features/favourites/store/favouritesSlice';
import { settingsReducer } from '../../features/settings/store/settingsSlice';
import { sportsApi } from '../../features/sports/api/sportsApi';

export const createAppStore = (session = createSessionService()) =>
  configureStore({
    reducer: {
      auth: authReducer,
      favourites: favouritesReducer,
      settings: settingsReducer,
      [sportsApi.reducerPath]: sportsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument: { session } },
      }).concat(sportsApi.middleware),
  });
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
