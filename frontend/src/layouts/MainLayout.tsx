import { ReactNode, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '@/hooks/useAuth'
import { useAppSelector } from '@store/index'

interface MainLayoutProps {
  children: ReactNode
}

const LayoutContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background-color: #f8fafc;
`

const Sidebar = styled.aside<{ isOpen: boolean }>`
  width: 280px;
  background: white;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  transform: translateX(${props => (props.isOpen ? '0' : '-100%')});
  transition: transform 0.3s ease;
  position: fixed;
  height: 100vh;
  z-index: 50;

  @media (min-width: 1024px) {
    position: static;
    transform: translateX(0);
  }
`

const SidebarHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
`

const Logo = styled.h1`
  font-size: 1.5rem;
  font-weight: 700;
  color: #667eea;
  margin: 0;
`

const Nav = styled.nav`
  flex: 1;
  padding: 1rem 0;
`

const NavItem = styled(Link)<{ isActive: boolean }>`
  display: flex;
  align-items: center;
  padding: 0.75rem 1.5rem;
  color: ${props => (props.isActive ? '#667eea' : '#64748b')};
  background-color: ${props => (props.isActive ? '#f1f5f9' : 'transparent')};
  text-decoration: none;
  font-weight: ${props => (props.isActive ? '600' : '400')};
  border-right: ${props => (props.isActive ? '3px solid #667eea' : '3px solid transparent')};

  &:hover {
    background-color: #f8fafc;
    color: #667eea;
  }
`

const Main = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 0;

  @media (min-width: 1024px) {
    margin-left: 280px;
  }
`

const Header = styled.header`
  background: white;
  border-bottom: 1px solid #e2e8f0;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: between;
  align-items: center;
`

const MenuButton = styled.button`
  display: block;
  background: none;
  border: none;
  padding: 0.5rem;
  cursor: pointer;
  color: #64748b;

  @media (min-width: 1024px) {
    display: none;
  }
`

const ProfileButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  padding: 0.5rem 1rem;
  cursor: pointer;
  margin-left: auto;

  &:hover {
    background-color: #f8fafc;
  }
`

const Content = styled.div`
  flex: 1;
  padding: 2rem;
  overflow-y: auto;

  @media (max-width: 768px) {
    padding: 1rem;
  }
`

const Overlay = styled.div<{ isOpen: boolean }>`
  display: ${props => (props.isOpen ? 'block' : 'none')};
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 40;

  @media (min-width: 1024px) {
    display: none;
  }
`

const navigationItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/discovery', label: 'Discovery' },
  { path: '/matches', label: 'Matches' },
  { path: '/chat', label: 'Chat' },
  { path: '/agreements', label: 'Agreements' },
  { path: '/profile', label: 'Profile' },
  { path: '/settings', label: 'Settings' },
]

export function MainLayout({ children }: MainLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { signOut } = useAuth()
  const { profile, userType } = useAppSelector(state => state.auth)

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <LayoutContainer>
      <Overlay isOpen={sidebarOpen} onClick={closeSidebar} />

      <Sidebar isOpen={sidebarOpen}>
        <SidebarHeader>
          <Logo>Creator Market</Logo>
        </SidebarHeader>

        <Nav>
          {navigationItems.map(item => (
            <NavItem
              key={item.path}
              to={item.path}
              isActive={location.pathname === item.path}
              onClick={closeSidebar}
            >
              {item.label}
            </NavItem>
          ))}
        </Nav>
      </Sidebar>

      <Main>
        <Header>
          <MenuButton onClick={() => setSidebarOpen(true)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" />
            </svg>
          </MenuButton>

          <ProfileButton onClick={signOut}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                {userType === 'creator'
                  ? (profile && 'displayName' in profile ? profile.displayName : 'Creator')
                  : (profile && 'companyName' in profile ? profile.companyName : 'Brand')}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {userType === 'creator' ? 'Creator' : 'Brand'}
              </div>
            </div>
          </ProfileButton>
        </Header>

        <Content>{children}</Content>
      </Main>
    </LayoutContainer>
  )
}