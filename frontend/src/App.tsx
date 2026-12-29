import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

// Store
import { useAppDispatch, useAppSelector } from '@store/index'
import { getCurrentUser } from '@store/slices/authSlice'

// Components
import LoadingSpinner from '@components/atoms/LoadingSpinner/LoadingSpinner'
import { AuthProvider } from '@/hooks/useAuth'

// Pages
import { AuthRoutes } from '@/routes/AuthRoutes'
import { ProtectedRoutes } from '@/routes/ProtectedRoutes'
import { PublicRoutes } from '@/routes/PublicRoutes'

// Layouts
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'

// Auth state listener
import { AuthStateListener } from '@/components/auth/AuthStateListener'

function App() {
  const dispatch = useAppDispatch()
  const { isAuthenticated, isLoading, needsOnboarding } = useAppSelector(state => state.auth)

  useEffect(() => {
    // Initialize auth state
    dispatch(getCurrentUser())
  }, [dispatch])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <AuthProvider>
      <Helmet>
        <title>Creator Brand Marketplace | Turn Sponsorships Into Ownership</title>
        <meta
          name="description"
          content="Join the marketplace where creators build equity partnerships with brands. Transform sponsorships into long-term ownership deals."
        />
      </Helmet>

      <AuthStateListener />

      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <main id="main-content">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<PublicRoutes />} />
        <Route path="/about" element={<PublicRoutes />} />
        <Route path="/features" element={<PublicRoutes />} />
        <Route path="/pricing" element={<PublicRoutes />} />
        <Route path="/contact" element={<PublicRoutes />} />
        <Route path="/how-it-works" element={<PublicRoutes />} />
        <Route path="/for-creators" element={<PublicRoutes />} />
        <Route path="/for-brands" element={<PublicRoutes />} />

        {/* Auth Routes */}
        <Route
          path="/auth/*"
          element={
            isAuthenticated ? (
              <Navigate to={needsOnboarding ? '/onboarding' : '/dashboard'} replace />
            ) : (
              <AuthLayout>
                <AuthRoutes />
              </AuthLayout>
            )
          }
        />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <MainLayout>
                <ProtectedRoutes />
              </MainLayout>
            ) : (
              <Navigate to="/auth/login" replace />
            )
          }
        />
      </Routes>
      </main>
    </AuthProvider>
  )
}

export default App