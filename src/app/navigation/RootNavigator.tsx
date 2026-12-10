import Feather from '@expo/vector-icons/Feather';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useMemo } from 'react';
import { useAppSelector } from '../store/hooks';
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
  const access = useAppSelector((state) => state.auth.access);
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
  return (
    <NavigationContainer theme={theme}>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {access === 'signedOut' ? (
          <Root.Screen name="Auth" component={AuthNavigator} />
        ) : (
          <Root.Screen name="Application" component={MainNavigator} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
