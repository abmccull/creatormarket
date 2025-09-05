import React from 'react';
import { ViewProps } from 'react-native';
import styled from 'styled-components/native';
import { theme } from '../../../theme';
import { colors } from '../../../theme/colors';

export interface CardProps extends ViewProps {
  variant?: 'default' | 'glass' | 'elevated';
  padding?: keyof typeof theme.spacing;
  borderRadius?: keyof typeof theme.borderRadius;
  children: React.ReactNode;
}

const StyledCard = styled.View<CardProps>`
  ${({ variant = 'default' }) => {
    switch (variant) {
      case 'glass':
        return `
          background-color: ${colors.glass.whiteStrong};
          backdrop-filter: blur(${theme.layout.glassBlur}px);
          border: ${theme.layout.glassBorder}px solid ${colors.glass.white};
          ${theme.shadows.glass.shadowOffset ? `
            shadow-color: rgba(0, 0, 0, 0.1);
            shadow-offset: ${theme.shadows.glass.shadowOffset.width}px ${theme.shadows.glass.shadowOffset.height}px;
            shadow-opacity: ${theme.shadows.glass.shadowOpacity};
            shadow-radius: ${theme.shadows.glass.shadowRadius}px;
            elevation: ${theme.shadows.glass.elevation};
          ` : ''}
        `;
      case 'elevated':
        return `
          background-color: ${colors.background};
          ${theme.shadows.lg.shadowOffset ? `
            shadow-color: ${colors.text};
            shadow-offset: ${theme.shadows.lg.shadowOffset.width}px ${theme.shadows.lg.shadowOffset.height}px;
            shadow-opacity: ${theme.shadows.lg.shadowOpacity};
            shadow-radius: ${theme.shadows.lg.shadowRadius}px;
            elevation: ${theme.shadows.lg.elevation};
          ` : ''}
        `;
      default:
        return `
          background-color: ${colors.surface};
          border: 1px solid ${colors.border};
        `;
    }
  }}
  
  border-radius: ${({ borderRadius = 'base' }) => theme.borderRadius[borderRadius]}px;
  padding: ${({ padding = 'lg' }) => theme.spacing[padding]}px;
`;

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  padding = 'lg',
  borderRadius = 'base',
  children,
  ...props
}) => {
  return (
    <StyledCard
      variant={variant}
      padding={padding}
      borderRadius={borderRadius}
      {...props}
    >
      {children}
    </StyledCard>
  );
};