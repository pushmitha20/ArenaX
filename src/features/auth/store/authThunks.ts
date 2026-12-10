import type { AppThunk } from '../../../app/store';
import { sportsApi } from '../../sports/api/sportsApi';
import { clearFavourites } from '../../favourites/store/favouritesSlice';
import { authErrorMessage } from '../api/authApi';
import type { LoginValues } from '../validation/authSchemas';
import { authActions } from './authSlice';

// Credentials live only in a thunk closure: no createAsyncThunk meta.arg,
// dispatched token payload, RTK Query cache or persisted Redux credentials.
export const signIn =
  (values: LoginValues): AppThunk<Promise<void>> =>
  async (dispatch, getState, { session }) => {
    const auth = getState().auth;
    if (auth.initialization !== 'ready' || auth.status !== 'signedOut') return;
    dispatch(authActions.loginStarted());
    try {
      const user = await session.login(values);
      if (getState().auth.status !== 'signingIn') return;
      dispatch(authActions.sessionResolved(user));
    } catch (error) {
      if (getState().auth.status === 'signingIn')
        dispatch(authActions.loginFailed(authErrorMessage(error)));
    }
  };

export const restoreSession =
  (): AppThunk<Promise<void>> =>
  async (dispatch, getState, { session }) => {
    const auth = getState().auth;
    if (
      auth.initialization === 'loading' ||
      auth.status === 'signingIn' ||
      auth.status === 'signingOut'
    )
      return;
    dispatch(authActions.restorationStarted());
    try {
      const user = await session.restore();
      if (getState().auth.status !== 'signingOut') dispatch(authActions.sessionResolved(user));
    } catch (error) {
      if (getState().auth.status !== 'signingOut')
        dispatch(authActions.restorationFailed(authErrorMessage(error)));
    }
  };

export const validateSession =
  (): AppThunk<Promise<void>> =>
  async (dispatch, getState, { session }) => {
    if (getState().auth.status !== 'authenticated' || getState().auth.validating) return;
    dispatch(authActions.validationStarted());
    try {
      const user = await session.restore();
      // Logout can start while the validation request is still in flight.
      if (getState().auth.status !== 'authenticated') return;
      dispatch(authActions.sessionResolved(user));
      if (!user) {
        dispatch(clearFavourites());
        dispatch(sportsApi.util.resetApiState());
      }
    } catch (error) {
      if (getState().auth.status === 'authenticated') {
        dispatch(authActions.validationFailed(authErrorMessage(error)));
      }
    }
  };

export const logout =
  (): AppThunk<Promise<void>> =>
  async (dispatch, getState, { session }) => {
    if (getState().auth.status === 'signingOut') return;
    dispatch(authActions.logoutStarted());
    dispatch(clearFavourites());
    dispatch(sportsApi.util.resetApiState());
    try {
      await session.logout();
      dispatch(authActions.sessionResolved(null));
    } catch (error) {
      dispatch(authActions.logoutFailed(authErrorMessage(error)));
    }
  };
