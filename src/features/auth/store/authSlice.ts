import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from '../api/authApi';

export type AuthState = {
  user: AuthUser | null;
  status: 'signedOut' | 'signingIn' | 'authenticated' | 'signingOut';
  initialization: 'idle' | 'loading' | 'ready' | 'error';
  validating: boolean;
  error: string | null;
  failedOperation: 'restore' | 'logout' | null;
};
const initialState: AuthState = {
  user: null,
  status: 'signedOut',
  initialization: 'idle',
  validating: false,
  error: null,
  failedOperation: null,
};
const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    restorationStarted(state) {
      state.initialization = 'loading';
      state.error = null;
      state.failedOperation = null;
    },
    validationStarted(state) {
      state.validating = true;
      state.error = null;
    },
    loginStarted(state) {
      state.status = 'signingIn';
      state.error = null;
    },
    sessionResolved(state, { payload }: PayloadAction<AuthUser | null>) {
      state.user = payload;
      state.status = payload ? 'authenticated' : 'signedOut';
      state.initialization = 'ready';
      state.validating = false;
      state.error = null;
      state.failedOperation = null;
    },
    loginFailed(state, { payload }: PayloadAction<string>) {
      state.status = 'signedOut';
      state.error = payload;
    },
    restorationFailed(state, { payload }: PayloadAction<string>) {
      state.initialization = 'error';
      state.error = payload;
      state.failedOperation = 'restore';
    },
    validationFailed(state, { payload }: PayloadAction<string>) {
      state.validating = false;
      state.error = payload;
    },
    logoutStarted(state) {
      state.user = null;
      state.status = 'signingOut';
      state.error = null;
      state.validating = false;
    },
    logoutFailed(state, { payload }: PayloadAction<string>) {
      state.status = 'signedOut';
      state.initialization = 'error';
      state.error = payload;
      state.failedOperation = 'logout';
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
});
export const authActions = slice.actions;
export const authReducer = slice.reducer;
