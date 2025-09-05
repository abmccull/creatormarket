import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';

// Redux
import { useAppDispatch, useAppSelector } from '../store';
import { getCurrentUser } from '../store/slices/authSlice';

// Navigation Types
import { RootStackParamList, AuthStackParamList, MainTabParamList } from '../types';

// Screens
import { LoginScreen } from '../screens/auth/LoginScreen';
import { SignupScreen } from '../screens/auth/SignupScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { DiscoveryScreen } from '../screens/discovery/DiscoveryScreen';
import { MatchesScreen } from '../screens/discovery/MatchesScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { OnboardingNavigator } from './OnboardingNavigator';

// Theme
import { theme } from '../theme';
import { colors } from '../theme/colors';

const RootStack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();

const LoadingContainer = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${colors.background};
`;

// Auth Stack Navigator
const AuthNavigator: React.FC = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: colors.background },
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
};

// Main Tab Navigator
const MainNavigator: React.FC = () => {
  return (
    <MainTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: theme.layout.tabBarHeight,
          paddingBottom: theme.spacing.base,
          paddingTop: theme.spacing.sm,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: theme.fontSizes.xs,
          fontFamily: theme.fonts.body,
          fontWeight: theme.fontWeights.medium,
        },
      }}
    >
      <MainTab.Screen
        name="Discovery"
        component={DiscoveryScreen}
        options={{
          tabBarLabel: 'Discover',
          // Add icon here when you have icons set up
          // tabBarIcon: ({ color, size }) => <DiscoverIcon color={color} size={size} />
        }}
      />
      <MainTab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{
          tabBarLabel: 'Matches',
          // tabBarIcon: ({ color, size }) => <MatchesIcon color={color} size={size} />
        }}
      />
      <MainTab.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          tabBarLabel: 'Chat',
          // tabBarIcon: ({ color, size }) => <ChatIcon color={color} size={size} />
        }}
      />
      <MainTab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          // tabBarIcon: ({ color, size }) => <ProfileIcon color={color} size={size} />
        }}
      />
    </MainTab.Navigator>
  );
};

// Root Navigator
const RootNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Check for existing session on app load
    dispatch(getCurrentUser());
  }, [dispatch]);

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <LoadingContainer>
        <ActivityIndicator size="large" color={colors.primary} />
      </LoadingContainer>
    );
  }

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        // Auth flow
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      ) : !user?.profile ? (
        // Onboarding flow (user is authenticated but profile incomplete)
        <RootStack.Screen
          name="Onboarding"
          component={OnboardingNavigator}
          initialParams={{ userType: user?.userType }}
        />
      ) : (
        // Main app flow
        <RootStack.Screen name="Main" component={MainNavigator} />
      )}
    </RootStack.Navigator>
  );
};

// App Navigator with Navigation Container
export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
};