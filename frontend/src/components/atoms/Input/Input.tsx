import React, { useState } from 'react';
import styled from 'styled-components';
import { theme } from '../../../theme';
import { colors } from '../../../theme/colors';
import { Typography } from '../Typography/Typography';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  variant?: 'default' | 'glass';
  size?: 'small' | 'medium' | 'large';
  required?: boolean;
}

interface StyledInputProps {
  variant: 'default' | 'glass';
  size: 'small' | 'medium' | 'large';
  hasError: boolean;
  isFocused: boolean;
  hasLeftIcon: boolean;
  hasRightIcon: boolean;
}

const InputContainer = styled.div`
  margin-bottom: ${theme.spacing.base}px;
  width: 100%;
`;

const LabelContainer = styled.div`
  display: flex;
  flex-direction: row;
  margin-bottom: ${theme.spacing.sm}px;
`;

const RequiredIndicator = styled.span`
  color: ${colors.error};
  margin-left: ${theme.spacing.xs}px;
  font-size: inherit;
`;

const InputWrapper = styled.div<StyledInputProps>`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: ${theme.borderRadius.base}px;
  transition: all 0.2s ease;
  
  ${({ size }) => {
    switch (size) {
      case 'small':
        return `
          min-height: 36px;
          padding: 0 ${theme.spacing.sm}px;
        `;
      case 'large':
        return `
          min-height: 56px;
          padding: 0 ${theme.spacing.base}px;
        `;
      default:
        return `
          min-height: 44px;
          padding: 0 ${theme.spacing.md}px;
        `;
    }
  }}
  
  ${({ variant, isFocused, hasError }) => {
    if (variant === 'glass') {
      return `
        background-color: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(${theme.layout.glassBlur}px);
        -webkit-backdrop-filter: blur(${theme.layout.glassBlur}px);
        border: ${theme.layout.glassBorder}px solid ${
          hasError ? colors.error : 
          isFocused ? colors.primary : 
          'rgba(255, 255, 255, 0.2)'
        };
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      `;
    } else {
      return `
        background-color: ${colors.surface};
        border: 1px solid ${
          hasError ? colors.error : 
          isFocused ? colors.primary : 
          colors.border
        };
      `;
    }
  }}
  
  &:hover {
    ${({ variant, hasError }) => {
      if (!hasError) {
        return variant === 'glass' 
          ? `border-color: rgba(255, 255, 255, 0.3);`
          : `border-color: ${colors.primary}50;`;
      }
    }}
  }
`;

const StyledInput = styled.input<StyledInputProps>`
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-family: ${theme.fonts.body};
  
  ${({ size }) => {
    switch (size) {
      case 'small':
        return `
          font-size: ${theme.fontSizes.sm}px;
          line-height: ${theme.lineHeights.sm}px;
        `;
      case 'large':
        return `
          font-size: ${theme.fontSizes.lg}px;
          line-height: ${theme.lineHeights.lg}px;
        `;
      default:
        return `
          font-size: ${theme.fontSizes.base}px;
          line-height: ${theme.lineHeights.base}px;
        `;
    }
  }}
  
  color: ${colors.text};
  
  ${({ hasLeftIcon }) => hasLeftIcon && `margin-left: ${theme.spacing.sm}px;`}
  ${({ hasRightIcon }) => hasRightIcon && `margin-right: ${theme.spacing.sm}px;`}
  
  &::placeholder {
    color: ${colors.textSecondary};
  }
  
  &:focus {
    outline: none;
  }
  
  /* Remove autofill styling */
  &:-webkit-autofill {
    -webkit-box-shadow: 0 0 0 1000px ${colors.surface} inset;
    -webkit-text-fill-color: ${colors.text};
  }
`;

const IconContainer = styled.div<{ position: 'left' | 'right' }>`
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colors.textSecondary};
`;

const ErrorContainer = styled.div`
  margin-top: ${theme.spacing.xs}px;
`;

export const Input: React.FC<InputProps> = ({
  label,
  error,
  leftIcon,
  rightIcon,
  variant = 'default',
  size = 'medium',
  required = false,
  onFocus,
  onBlur,
  id,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  const handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  return (
    <InputContainer>
      {label && (
        <LabelContainer>
          <Typography variant="label" color="text" as="label" htmlFor={inputId}>
            {label}
          </Typography>
          {required && (
            <RequiredIndicator>
              *
            </RequiredIndicator>
          )}
        </LabelContainer>
      )}
      
      <InputWrapper
        variant={variant}
        size={size}
        hasError={!!error}
        isFocused={isFocused}
        hasLeftIcon={!!leftIcon}
        hasRightIcon={!!rightIcon}
      >
        {leftIcon && (
          <IconContainer position="left">
            {leftIcon}
          </IconContainer>
        )}
        
        <StyledInput
          id={inputId}
          variant={variant}
          size={size}
          hasError={!!error}
          isFocused={isFocused}
          hasLeftIcon={!!leftIcon}
          hasRightIcon={!!rightIcon}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required={required}
          aria-label={label}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
        
        {rightIcon && (
          <IconContainer position="right">
            {rightIcon}
          </IconContainer>
        )}
      </InputWrapper>
      
      {error && (
        <ErrorContainer id={`${inputId}-error`} role="alert">
          <Typography variant="caption" color="error">
            {error}
          </Typography>
        </ErrorContainer>
      )}
    </InputContainer>
  );
};