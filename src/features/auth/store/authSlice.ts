import { createSlice } from '@reduxjs/toolkit';

// A guest preview is not an authenticated session. Real sessions arrive in Phase 2.
type AuthState = { access: 'signedOut' | 'guest' };
const initialState: AuthState = { access: 'signedOut' };
const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    enterGuestPreview(state) {
      state.access = 'guest';
    },
    leaveGuestPreview(state) {
      state.access = 'signedOut';
    },
  },
});
export const { enterGuestPreview, leaveGuestPreview } = slice.actions;
export const authReducer = slice.reducer;
