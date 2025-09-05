import { Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import LoadingSpinner from '@components/atoms/LoadingSpinner/LoadingSpinner'
import { useAppSelector } from '@store/index'

// Lazy load protected pages
const DashboardPage = lazy(() => import('@pages/dashboard/DashboardPage'))
const DiscoveryPage = lazy(() => import('@pages/discovery/DiscoveryPage'))
const MatchesPage = lazy(() => import('@pages/matches/MatchesPage'))
const ChatPage = lazy(() => import('@pages/chat/ChatPage'))
const ChatThreadPage = lazy(() => import('@pages/chat/ChatThreadPage'))
const ProfilePage = lazy(() => import('@pages/profile/ProfilePage'))
const SettingsPage = lazy(() => import('@pages/settings/SettingsPage'))
const AgreementsPage = lazy(() => import('@pages/agreements/AgreementsPage'))
const AgreementDetailsPage = lazy(() => import('@pages/agreements/AgreementDetailsPage'))
const OnboardingPage = lazy(() => import('@pages/onboarding/OnboardingPage'))
const NotFoundPage = lazy(() => import('@pages/NotFoundPage'))

export function ProtectedRoutes() {
  const { needsOnboarding } = useAppSelector(state => state.auth)

  if (needsOnboarding) {
    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-screen">
            <LoadingSpinner />
          </div>
        }
      >
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </Suspense>
    )
  }

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner />
        </div>
      }
    >
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/discovery" element={<DiscoveryPage />} />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/chat/:threadId" element={<ChatThreadPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/agreements" element={<AgreementsPage />} />
        <Route path="/agreements/:agreementId" element={<AgreementDetailsPage />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}