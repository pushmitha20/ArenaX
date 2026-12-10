import Feather from '@expo/vector-icons/Feather';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useEffect, useMemo } from 'react';
import { AppState } from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, restoreSession, validateSession } from '../../features/auth/store/authThunks';
import { ScreenContainer } from '../../shared/components/ScreenContainer';
import { LoadingState, ErrorState } from '../../shared/components/States';
import { AppButton } from '../../shared/components/AppButton';
import { useAppTheme } from '../../shared/theme/ThemeProvider';
import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../../features/auth/screens/RegisterScreen';
import { HomeScreen } from '../../features/sports/screens/HomeScreen';
import { TeamDetailsScreen } from '../../features/sports/screens/TeamDetailsScreen';
import { FavouritesScreen } from '../../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../../features/settings/screens/ProfileScreen';
import type {
  AuthStackParamList,
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
  RootStackParamList,
} from './types';

const Root = createNativeStackNavigator<RootStackParamList>();
const Auth = createNativeStackNavigator<AuthStackParamList>();
const Home = createNativeStackNavigator<HomeStackParamList>();
const Favourites = createNativeStackNavigator<FavouritesStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

function AuthNavigator() {
  return (
    <Auth.Navigator screenOptions={{ headerShown: false }}>
      <Auth.Screen name="Login" component={LoginScreen} />
      <Auth.Screen name="Register" component={RegisterScreen} />
    </Auth.Navigator>
  );
}

function HomeNavigator() {
  return (
    <Home.Navigator screenOptions={{ headerShown: false }}>
      <Home.Screen name="Home" component={HomeScreen} />
      <Home.Screen name="TeamDetails" component={TeamDetailsScreen} />
    </Home.Navigator>
  );
}

function FavouritesNavigator() {
  return (
    <Favourites.Navigator screenOptions={{ headerShown: false }}>
      <Favourites.Screen name="Favourites" component={FavouritesScreen} />
      <Favourites.Screen name="TeamDetails" component={TeamDetailsScreen} />
    </Favourites.Navigator>
  );
}

function MainNavigator() {
  const t = useAppTheme();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: t.colors.primary,
        tabBarInactiveTintColor: t.colors.secondary,
        tabBarStyle: { backgroundColor: t.colors.surface, borderTopColor: t.colors.border },
        tabBarItemStyle: { minHeight: t.size.touch },
        tabBarLabelStyle: { fontSize: t.typography.caption.fontSize, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => (
          <Feather
            size={size}
            color={color}
            name={
              route.name === 'HomeTab'
                ? 'compass'
                : route.name === 'FavouritesTab'
                  ? 'heart'
                  : 'user'
            }
          />
        ),
      })}
    >
      <Tabs.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{ title: 'Home', tabBarAccessibilityLabel: 'Home discovery' }}
      />
      <Tabs.Screen
        name="FavouritesTab"
        component={FavouritesNavigator}
        options={{ title: 'Favourites', tabBarAccessibilityLabel: 'Favourite teams' }}
      />
      <Tabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile', tabBarAccessibilityLabel: 'Profile and appearance' }}
      />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const t = useAppTheme();
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  useEffect(() => {
    if (auth.initialization === 'idle') void dispatch(restoreSession());
  }, [dispatch, auth.initialization]);
  useEffect(() => {
    if (auth.status !== 'authenticated') return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void dispatch(validateSession());
    });
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') void dispatch(validateSession());
    }, 60000);
    return () => {
      subscription.remove();
      clearInterval(interval);
    };
  }, [dispatch, auth.status]);
  const theme = useMemo(
    () => ({
      ...(t.dark ? DarkTheme : DefaultTheme),
      dark: t.dark,
      colors: {
        ...(t.dark ? DarkTheme : DefaultTheme).colors,
        primary: t.colors.primary,
        background: t.colors.background,
        card: t.colors.surface,
        text: t.colors.text,
        border: t.colors.border,
        notification: t.colors.primary,
      },
    }),
    [t],
  );
  if (
    auth.initialization === 'idle' ||
    auth.initialization === 'loading' ||
    auth.status === 'signingOut'
  ) {
    return (
      <ScreenContainer>
        <LoadingState
          label={
            auth.status === 'signingOut'
              ? 'Clearing your session…'
              : 'Restoring your secure session…'
          }
        />
      </ScreenContainer>
    );
  }
  if (auth.initialization === 'error') {
    return (
      <ScreenContainer>
        <ErrorState
          title={
            auth.failedOperation === 'logout'
              ? 'Logout needs attention'
              : 'Session could not be restored'
          }
          description={auth.error ?? 'Please try again.'}
          onRetry={() => {
            void dispatch(auth.failedOperation === 'logout' ? logout() : restoreSession());
          }}
        />
        {auth.failedOperation !== 'logout' && (
          <AppButton
            title="Clear session and sign in"
            variant="secondary"
            onPress={() => {
              void dispatch(logout());
            }}
          />
        )}
      </ScreenContainer>
    );
  }
  return (
    <NavigationContainer theme={theme}>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {auth.status !== 'authenticated' ? (
          <Root.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <Root.Screen name="Application" component={MainNavigator} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
