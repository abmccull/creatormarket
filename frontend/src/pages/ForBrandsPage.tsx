import { Link } from 'react-router-dom'
import { PublicPageShell } from './public/PublicPageShell'

export default function ForBrandsPage() {
  return (
    <PublicPageShell>
      <h1>For brands</h1>
      <p>
        Describe your ideal creator profile, review matches, and draft partnership terms.
        Performance claims are not available.
      </p>
      <p>
        <Link to="/auth/signup">Sign up as a brand</Link>
      </p>
    </PublicPageShell>
  )
}
