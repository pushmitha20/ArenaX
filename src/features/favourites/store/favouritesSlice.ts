import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type FavouritesState = { teamIds: string[] };
const initialState: FavouritesState = { teamIds: [] };
const slice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavourite(state, { payload: id }: PayloadAction<string>) {
      if (!id.trim()) return;
      state.teamIds = state.teamIds.includes(id)
        ? state.teamIds.filter((item) => item !== id)
        : [...state.teamIds, id];
    },
    clearFavourites(state) {
      state.teamIds = [];
    },
  },
});
export const { toggleFavourite, clearFavourites } = slice.actions;
export const favouritesReducer = slice.reducer;
