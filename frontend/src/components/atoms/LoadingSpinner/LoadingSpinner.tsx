import styled, { keyframes } from 'styled-components'

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`

const Spinner = styled.div<{ size?: 'sm' | 'md' | 'lg' }>`
  width: ${props => {
    switch (props.size) {
      case 'sm':
        return '20px'
      case 'lg':
        return '60px'
      default:
        return '40px'
    }
  }};
  height: ${props => {
    switch (props.size) {
      case 'sm':
        return '20px'
      case 'lg':
        return '60px'
      default:
        return '40px'
    }
  }};
  border: 4px solid rgba(102, 126, 234, 0.2);
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  return <Spinner size={size} className={className} role="status" aria-label="Loading" />
}