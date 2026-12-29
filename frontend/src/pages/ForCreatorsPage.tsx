import { Link } from 'react-router-dom'
import { PublicPageShell } from './public/PublicPageShell'

export default function ForCreatorsPage() {
  return (
    <PublicPageShell>
      <h1>For creators</h1>
      <p>
        Build a profile, review brand matches, and evaluate equity partnership terms.
        Outcome claims and earnings figures are not available.
      </p>
      <p>
        <Link to="/auth/signup">Sign up as a creator</Link>
      </p>
    </PublicPageShell>
  )
}
