import { ReactNode } from 'react'
import styled from 'styled-components'

interface AuthLayoutProps {
  children: ReactNode
}

const AuthContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 20% 80%, rgba(102, 126, 234, 0.3) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(118, 75, 162, 0.3) 0%, transparent 50%);
    pointer-events: none;
  }
`

const AuthContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  position: relative;
  z-index: 1;

  @media (max-width: 768px) {
    padding: 1rem;
    justify-content: flex-start;
    padding-top: 3rem;
  }
`

const AuthCard = styled.div`
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 1rem;
  padding: 2rem;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.05);

  @media (max-width: 768px) {
    padding: 1.5rem;
    margin: 1rem;
    border-radius: 0.75rem;
  }

  @media (max-width: 480px) {
    padding: 1rem;
    margin: 0.5rem;
  }
`

const Logo = styled.h1`
  text-align: center;
  margin-bottom: 2rem;
  color: #667eea;
  font-size: 1.8rem;
  font-weight: 700;
  letter-spacing: -0.02em;

  @media (max-width: 768px) {
    font-size: 1.6rem;
    margin-bottom: 1.5rem;
  }
`

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <AuthContainer>
      <AuthContent>
        <AuthCard>
          <Logo>Creator Market</Logo>
          {children}
        </AuthCard>
      </AuthContent>
    </AuthContainer>
  )
}