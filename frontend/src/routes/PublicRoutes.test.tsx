import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { PublicRoutes } from './PublicRoutes'

function renderPublicPath(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <PublicRoutes />
    </MemoryRouter>
  )
}

describe('PublicRoutes', () => {
  it('renders the pricing page for /pricing', async () => {
    renderPublicPath('/pricing')

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Pricing')
    })
    expect(screen.getByText(/PLACEHOLDER: plan names, prices, and billing terms/)).toBeInTheDocument()
  })

  it('renders the how-it-works page for /how-it-works', async () => {
    renderPublicPath('/how-it-works')

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('How it works')
    })
  })
})
