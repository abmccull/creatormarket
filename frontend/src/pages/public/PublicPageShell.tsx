import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'

const Shell = styled.div`
  min-height: 100vh;
  background: #f8fafc;
  color: #111827;
`

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  flex-wrap: wrap;
`

const Brand = styled(Link)`
  font-weight: 700;
  color: #111827;
  text-decoration: none;
`

const Nav = styled.nav`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`

const NavLink = styled(Link)`
  color: #374151;
  text-decoration: none;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
`

const Content = styled.div`
  max-width: 960px;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 4rem;
`

interface PublicPageShellProps {
  children: ReactNode
}

export function PublicPageShell({ children }: PublicPageShellProps) {
  return (
    <Shell>
      <Header>
        <Brand to="/">CreatorMarket</Brand>
        <Nav aria-label="Primary">
          <NavLink to="/how-it-works">How it works</NavLink>
          <NavLink to="/for-creators">For creators</NavLink>
          <NavLink to="/for-brands">For brands</NavLink>
          <NavLink to="/pricing">Pricing</NavLink>
          <NavLink to="/auth/login">Sign in</NavLink>
          <NavLink to="/auth/signup">Sign up</NavLink>
        </Nav>
      </Header>
      <Content>{children}</Content>
    </Shell>
  )
}
