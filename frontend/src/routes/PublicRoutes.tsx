import { useLocation } from 'react-router-dom'
import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import LoadingSpinner from '@components/atoms/LoadingSpinner/LoadingSpinner'

const LandingPage = lazy(() => import('@pages/LandingPage'))
const AboutPage = lazy(() => import('@pages/AboutPage'))
const FeaturesPage = lazy(() => import('@pages/FeaturesPage'))
const PricingPage = lazy(() => import('@pages/PricingPage'))
const ContactPage = lazy(() => import('@pages/ContactPage'))
const HowItWorksPage = lazy(() => import('@pages/HowItWorksPage'))
const ForCreatorsPage = lazy(() => import('@pages/ForCreatorsPage'))
const ForBrandsPage = lazy(() => import('@pages/ForBrandsPage'))

const publicPages: Record<string, LazyExoticComponent<ComponentType>> = {
  '/': LandingPage,
  '/about': AboutPage,
  '/features': FeaturesPage,
  '/pricing': PricingPage,
  '/contact': ContactPage,
  '/how-it-works': HowItWorksPage,
  '/for-creators': ForCreatorsPage,
  '/for-brands': ForBrandsPage,
}

export function PublicRoutes() {
  const { pathname } = useLocation()
  const Page = publicPages[pathname] ?? LandingPage

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner />
        </div>
      }
    >
      <Page />
    </Suspense>
  )
}
