import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import LoadingSpinner from '@components/atoms/LoadingSpinner/LoadingSpinner'

// Lazy load auth pages
const LoginPage = lazy(() => import('@pages/auth/LoginPage'))
const SignupPage = lazy(() => import('@pages/auth/SignupPage'))
const ForgotPasswordPage = lazy(() => import('@pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@pages/auth/ResetPasswordPage'))
const AuthCallbackPage = lazy(() => import('@pages/auth/AuthCallbackPage'))

export function AuthRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner />
        </div>
      }
    >
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/callback" element={<AuthCallbackPage />} />
      </Routes>
    </Suspense>
  )
}