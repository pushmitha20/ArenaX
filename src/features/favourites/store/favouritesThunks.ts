import { nanoid, type ThunkAction, type UnknownAction } from '@reduxjs/toolkit';
import type { AuthUser } from '../../auth/api/authApi';
import type { FavouritesStorage } from '../storage/favouritesStorage';
import {
  favouritesLoaded,
  favouritesLoading,
  favouritesLoadFailed,
  favouritesSaving,
  favouritesSaved,
  favouritesSaveFailed,
  type FavouritesState,
} from './favouritesSlice';

export type FavouritesRootState = {
  auth: { user: AuthUser | null; status: string };
  favourites: FavouritesState;
};
export type FavouritesExtra = { favourites: FavouritesStorage };
type FavouriteThunk<T = void> = ThunkAction<T, FavouritesRootState, FavouritesExtra, UnknownAction>;

export const loadFavourites =
  (ownerId: string, reset = false): FavouriteThunk<Promise<void>> =>
  async (dispatch, getState, { favourites }) => {
    const state = getState();
    if (String(state.auth.user?.id) !== ownerId || state.auth.status !== 'authenticated') return;
    if (state.favourites.ownerId === ownerId && state.favourites.status === 'loading') return;
    if (!reset && state.favourites.ownerId === ownerId && state.favourites.status === 'ready')
      return;
    const requestId = nanoid();
    dispatch(favouritesLoading({ ownerId, requestId }));
    try {
      if (reset) await favourites.write(ownerId, []);
      const teams = reset ? [] : await favourites.read(ownerId);
      dispatch(favouritesLoaded({ ownerId, requestId, teams }));
    } catch {
      dispatch(
        favouritesLoadFailed({
          ownerId,
          requestId,
          message: reset
            ? 'Could not reset saved favourites. Please try again.'
            : 'Saved favourites could not be read. Retry, or reset this account’s saved collection.',
        }),
      );
    }
  };

export const saveCurrentFavourites =
  (): FavouriteThunk<Promise<void>> =>
  async (dispatch, getState, { favourites }) => {
    const state = getState();
    const { ownerId, status, teams, revision, hydrationId } = state.favourites;
    if (
      !ownerId ||
      !hydrationId ||
      status !== 'ready' ||
      String(state.auth.user?.id) !== ownerId ||
      state.auth.status !== 'authenticated'
    )
      return;
    const target = { ownerId, revision, hydrationId };
    dispatch(favouritesSaving(target));
    try {
      await favourites.write(ownerId, teams);
      dispatch(favouritesSaved(target));
    } catch {
      dispatch(
        favouritesSaveFailed({
          ...target,
          message:
            'Could not save favourites on this device. Your changes are still visible; please retry saving.',
        }),
      );
    }
  };
