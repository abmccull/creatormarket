import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import styled from 'styled-components';

// Redux
import { useAppDispatch, useAppSelector } from '../store';
import { getCurrentUser } from '../store/slices/authSlice';

// Components
import { LoadingSpinner } from '../components/atoms';

// Layouts
import { AuthLayout } from '../layouts/AuthLayout';
import { MainLayout } from '../layouts/MainLayout';
import { MarketingLayout } from '../layouts/MarketingLayout';

// Pages
import { LandingPage, HowItWorksPage, ForCreatorsPage, ForBrandsPage, PricingPage } from '../pages';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { SignupScreen } from '../screens/auth/SignupScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { DiscoveryScreen } from '../screens/discovery/DiscoveryScreen';
import { MatchesScreen } from '../screens/discovery/MatchesScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';

// Theme
import { colors } from '../theme/colors';

const LoadingContainer = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: ${colors.background};
`;

// Protected Route component
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiresAuth?: boolean;
  requiresProfile?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiresAuth = true, 
  requiresProfile = true 
}) => {
  const { isAuthenticated, user, isLoading } = useAppSelector((state) => state.auth);

  if (isLoading) {
    return (
      <LoadingContainer>
        <LoadingSpinner />
      </LoadingContainer>
    );
  }

  // Redirect to login if auth is required but user is not authenticated
  if (requiresAuth && !isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  // Redirect to auth if user is authenticated but trying to access auth pages
  if (!requiresAuth && isAuthenticated) {
    if (!user?.profile) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/discover" replace />;
  }

  // Redirect to onboarding if profile is required but incomplete
  if (requiresProfile && isAuthenticated && !user?.profile) {
    return <Navigate to="/onboarding" replace />;
  }

  // Redirect to main app if trying to access onboarding with complete profile
  if (isAuthenticated && user?.profile && window.location.pathname === '/onboarding') {
    return <Navigate to="/discover" replace />;
  }

  return <>{children}</>;
};

export const AppRouter: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Check for existing session on app load
    dispatch(getCurrentUser());
  }, [dispatch]);

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <LoadingContainer>
        <LoadingSpinner />
      </LoadingContainer>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Marketing Routes */}
        <Route path="/" element={<MarketingLayout><LandingPage /></MarketingLayout>} />
        <Route path="/how-it-works" element={<MarketingLayout><HowItWorksPage /></MarketingLayout>} />
        <Route path="/for-creators" element={<MarketingLayout><ForCreatorsPage /></MarketingLayout>} />
        <Route path="/for-brands" element={<MarketingLayout><ForBrandsPage /></MarketingLayout>} />
        <Route path="/pricing" element={<MarketingLayout><PricingPage /></MarketingLayout>} />

        {/* Auth Routes */}
        <Route
          path="/auth/*"
          element={
            <ProtectedRoute requiresAuth={false}>
              <AuthLayout>
                <Routes>
                  <Route path="login" element={<LoginScreen />} />
                  <Route path="signup" element={<SignupScreen />} />
                  <Route path="forgot-password" element={<ForgotPasswordScreen />} />
                  <Route path="*" element={<Navigate to="/auth/login" replace />} />
                </Routes>
              </AuthLayout>
            </ProtectedRoute>
          }
        />

        {/* Onboarding Route */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute requiresProfile={false}>
              <OnboardingScreen />
            </ProtectedRoute>
          }
        />

        {/* Main App Routes (Protected) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Navigate to="/discover" replace />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/discover"
          element={
            <ProtectedRoute>
              <MainLayout>
                <DiscoveryScreen />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/matches"
          element={
            <ProtectedRoute>
              <MainLayout>
                <MatchesScreen />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ChatScreen />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProfileScreen />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};