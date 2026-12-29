import { render, screen, waitFor } from '@testing-library/react'
import { Root } from '../main'

describe('Root', () => {
  it('renders the public landing page through the app router', async () => {
    render(<Root />)

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Turn sponsorships into ownership conversations'
      )
    })
  })
})
