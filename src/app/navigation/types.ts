import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Application: NavigatorScreenParams<MainTabParamList>;
};
export type AuthStackParamList = {
  Login: { registrationSimulated?: boolean } | undefined;
  Register: undefined;
};
export type HomeStackParamList = { Home: undefined; TeamDetails: { teamId: string } };
export type FavouritesStackParamList = { Favourites: undefined; TeamDetails: { teamId: string } };
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  Profile: undefined;
};
