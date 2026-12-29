import { Link } from 'react-router-dom'
import { PublicPageShell } from './public/PublicPageShell'

export default function LandingPage() {
  return (
    <PublicPageShell>
      <p>Creator-brand equity partnerships</p>
      <h1>Turn sponsorships into ownership conversations</h1>
      <p>
        CreatorMarket is a work-in-progress marketplace for creators and brands exploring
        equity-based partnerships. Matching, agreements, and analytics are still being built.
      </p>
      <p>
        <Link to="/auth/signup">Create an account</Link>
        {' · '}
        <Link to="/how-it-works">See how it works</Link>
      </p>
      <section aria-labelledby="placeholder-metrics-heading">
        <h2 id="placeholder-metrics-heading">Platform metrics</h2>
        <p>
          [PLACEHOLDER: live creator, brand, and partnership counts are not published yet.]
        </p>
      </section>
    </PublicPageShell>
  )
}
