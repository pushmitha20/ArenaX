import {
  createListenerMiddleware,
  isAnyOf,
  type ThunkDispatch,
  type UnknownAction,
} from '@reduxjs/toolkit';
import { authActions } from '../../auth/store/authSlice';
import { addFavourite, removeFavourite, toggleFavourite, clearFavourites } from './favouritesSlice';
import {
  loadFavourites,
  saveCurrentFavourites,
  type FavouritesExtra,
  type FavouritesRootState,
} from './favouritesThunks';

export function createFavouritesListeners() {
  const listener = createListenerMiddleware<
    FavouritesRootState,
    ThunkDispatch<FavouritesRootState, FavouritesExtra, UnknownAction>
  >();
  listener.startListening({
    actionCreator: authActions.sessionResolved,
    effect: async (_action, api) => {
      const { auth, favourites } = api.getState();
      const ownerId = auth.user ? String(auth.user.id) : null;
      if (!ownerId) {
        api.dispatch(clearFavourites());
        return;
      }
      if (ownerId !== favourites.ownerId) await api.dispatch(loadFavourites(ownerId));
    },
  });
  listener.startListening({
    matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite),
    effect: async (_action, api) => {
      if (api.getState().favourites.revision === api.getOriginalState().favourites.revision) return;
      await api.dispatch(saveCurrentFavourites());
    },
  });
  return listener;
}
