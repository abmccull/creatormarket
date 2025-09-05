import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import LoadingSpinner from '@components/atoms/LoadingSpinner/LoadingSpinner'

// Lazy load public pages
const LandingPage = lazy(() => import('@pages/LandingPage'))
const AboutPage = lazy(() => import('@pages/AboutPage'))
const FeaturesPage = lazy(() => import('@pages/FeaturesPage'))
const PricingPage = lazy(() => import('@pages/PricingPage'))
const ContactPage = lazy(() => import('@pages/ContactPage'))

export function PublicRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner />
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Routes>
    </Suspense>
  )
}