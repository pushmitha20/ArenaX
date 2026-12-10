import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FavouriteTeam } from '../types/favourite';

export type FavouritesState = {
  ownerId: string | null;
  teams: FavouriteTeam[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  saveError: string | null;
  revision: number;
  savedRevision: number;
  saving: boolean;
  hydrationId?: string;
};
const initialState: FavouritesState = {
  ownerId: null,
  teams: [],
  status: 'idle',
  error: null,
  saveError: null,
  revision: 0,
  savedRevision: 0,
  saving: false,
};
type SaveTarget = { ownerId: string; revision: number; hydrationId: string };
const slice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(state, { payload: team }: PayloadAction<FavouriteTeam>) {
      if (
        state.status !== 'ready' ||
        !state.ownerId ||
        state.teams.some((item) => item.id === team.id)
      )
        return;
      state.teams.push(team);
      state.revision++;
      state.saveError = null;
    },
    removeFavourite(state, { payload: id }: PayloadAction<string>) {
      if (state.status !== 'ready' || !state.ownerId || !state.teams.some((item) => item.id === id))
        return;
      state.teams = state.teams.filter((team) => team.id !== id);
      state.revision++;
      state.saveError = null;
    },
    toggleFavourite(state, { payload: team }: PayloadAction<FavouriteTeam>) {
      if (state.status !== 'ready' || !state.ownerId) return;
      state.teams = state.teams.some((item) => item.id === team.id)
        ? state.teams.filter((item) => item.id !== team.id)
        : [...state.teams, team];
      state.revision++;
      state.saveError = null;
    },
    // Logout clears memory only. This action never triggers a storage write.
    clearFavourites() {
      return initialState;
    },
    favouritesLoading(state, { payload }: PayloadAction<{ ownerId: string; requestId: string }>) {
      Object.assign(state, initialState, {
        ownerId: payload.ownerId,
        status: 'loading',
        hydrationId: payload.requestId,
      });
    },
    favouritesLoaded(
      state,
      { payload }: PayloadAction<{ ownerId: string; requestId: string; teams: FavouriteTeam[] }>,
    ) {
      if (state.ownerId !== payload.ownerId || state.hydrationId !== payload.requestId) return;
      state.teams = payload.teams;
      state.status = 'ready';
      state.error = null;
    },
    favouritesLoadFailed(
      state,
      { payload }: PayloadAction<{ ownerId: string; requestId: string; message: string }>,
    ) {
      if (state.ownerId !== payload.ownerId || state.hydrationId !== payload.requestId) return;
      state.status = 'error';
      state.error = payload.message;
    },
    favouritesSaving(state, { payload }: PayloadAction<SaveTarget>) {
      if (
        state.ownerId === payload.ownerId &&
        state.hydrationId === payload.hydrationId &&
        state.revision === payload.revision
      ) {
        state.saving = true;
        state.saveError = null;
      }
    },
    favouritesSaved(state, { payload }: PayloadAction<SaveTarget>) {
      if (state.ownerId !== payload.ownerId || state.hydrationId !== payload.hydrationId) return;
      state.savedRevision = Math.max(state.savedRevision, payload.revision);
      if (state.revision === payload.revision) {
        state.saving = false;
        state.saveError = null;
      }
    },
    favouritesSaveFailed(state, { payload }: PayloadAction<SaveTarget & { message: string }>) {
      if (
        state.ownerId === payload.ownerId &&
        state.hydrationId === payload.hydrationId &&
        state.revision === payload.revision
      ) {
        state.saving = false;
        state.saveError = payload.message;
      }
    },
  },
});
export const {
  addFavourite,
  removeFavourite,
  toggleFavourite,
  clearFavourites,
  favouritesLoading,
  favouritesLoaded,
  favouritesLoadFailed,
  favouritesSaving,
  favouritesSaved,
  favouritesSaveFailed,
} = slice.actions;
export const favouritesReducer = slice.reducer;
export const selectAllFavourites = (state: { favourites: FavouritesState }) =>
  state.favourites.teams;
export const selectIsFavourite = (state: { favourites: FavouritesState }, id: string) =>
  state.favourites.teams.some((team) => team.id === id);
