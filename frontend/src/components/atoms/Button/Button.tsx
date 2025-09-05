import React from 'react';
import styled from 'styled-components';
import { theme } from '../../../theme';
import { colors } from '../../../theme/colors';
import { Typography } from '../Typography/Typography';
import { LoadingSpinner } from '../LoadingSpinner/LoadingSpinner';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'glass';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

interface StyledButtonProps extends ButtonProps {
  isPressed?: boolean;
}

const StyledButton = styled.button<StyledButtonProps>`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: ${theme.borderRadius.base}px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
  
  ${({ size = 'medium' }) => {
    switch (size) {
      case 'small':
        return `
          padding: ${theme.spacing.sm}px ${theme.spacing.base}px;
          min-height: 36px;
        `;
      case 'large':
        return `
          padding: ${theme.spacing.base}px ${theme.spacing.xl}px;
          min-height: 56px;
        `;
      default:
        return `
          padding: ${theme.spacing.md}px ${theme.spacing.lg}px;
          min-height: 44px;
        `;
    }
  }}
  
  ${({ variant = 'primary' }) => {
    switch (variant) {
      case 'primary':
        return `
          background-color: ${colors.primary};
          box-shadow: 0 2px 8px ${colors.primary}25;
        `;
      case 'secondary':
        return `
          background-color: ${colors.secondary};
          box-shadow: 0 2px 8px ${colors.secondary}25;
        `;
      case 'accent':
        return `
          background-color: ${colors.accent};
          box-shadow: 0 2px 8px ${colors.accent}25;
        `;
      case 'outline':
        return `
          background-color: transparent;
          border: 1px solid ${colors.primary};
        `;
      case 'ghost':
        return `
          background-color: transparent;
        `;
      case 'glass':
        return `
          background-color: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(${theme.layout.glassBlur}px);
          -webkit-backdrop-filter: blur(${theme.layout.glassBlur}px);
          border: ${theme.layout.glassBorder}px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        `;
      default:
        return `background-color: ${colors.primary};`;
    }
  }}
  
  ${({ fullWidth }) => fullWidth && 'width: 100%;'}
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  &:hover:not(:disabled) {
    transform: translateY(-1px);
    ${({ variant = 'primary' }) => {
      switch (variant) {
        case 'primary':
          return `box-shadow: 0 4px 12px ${colors.primary}35;`;
        case 'secondary':
          return `box-shadow: 0 4px 12px ${colors.secondary}35;`;
        case 'accent':
          return `box-shadow: 0 4px 12px ${colors.accent}35;`;
        case 'outline':
          return `background-color: ${colors.primary}10;`;
        case 'ghost':
          return `background-color: ${colors.primary}10;`;
        case 'glass':
          return `background-color: rgba(255, 255, 255, 0.15);`;
        default:
          return `box-shadow: 0 4px 12px ${colors.primary}35;`;
      }
    }}
  }
  
  &:active:not(:disabled) {
    transform: translateY(0) scale(0.98);
  }
  
  /* Mobile touch targets */
  @media (max-width: 768px) {
    min-height: 44px;
    touch-action: manipulation;
  }
`;

const ButtonContent = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const IconContainer = styled.div<{ position: 'left' | 'right' }>`
  display: flex;
  align-items: center;
  ${({ position }) => position === 'left' ? `margin-right: ${theme.spacing.sm}px;` : `margin-left: ${theme.spacing.sm}px;`}
`;

const LoadingContainer = styled.div`
  margin-right: ${theme.spacing.sm}px;
`;

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  loading = false,
  leftIcon,
  rightIcon,
  children,
  disabled,
  type = 'button',
  ...props
}) => {
  const getTextColor = () => {
    switch (variant) {
      case 'outline':
        return 'primary';
      case 'ghost':
        return 'primary';
      case 'glass':
        return 'text';
      default:
        return 'textInverse';
    }
  };

  const getTypographyVariant = () => {
    switch (size) {
      case 'small':
        return 'buttonSmall';
      case 'large':
        return 'buttonLarge';
      default:
        return 'button';
    }
  };

  const getSpinnerColor = () => {
    return getTextColor() === 'textInverse' ? colors.textInverse : colors.primary;
  };

  return (
    <StyledButton
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      disabled={disabled || loading}
      type={type}
      aria-label={typeof children === 'string' ? children : undefined}
      {...props}
    >
      <ButtonContent>
        {loading && (
          <LoadingContainer>
            <LoadingSpinner size="small" color={getSpinnerColor()} />
          </LoadingContainer>
        )}
        {leftIcon && !loading && (
          <IconContainer position="left">
            {leftIcon}
          </IconContainer>
        )}
        <Typography
          variant={getTypographyVariant() as any}
          color={getTextColor() as any}
        >
          {children}
        </Typography>
        {rightIcon && !loading && (
          <IconContainer position="right">
            {rightIcon}
          </IconContainer>
        )}
      </ButtonContent>
    </StyledButton>
  );
};