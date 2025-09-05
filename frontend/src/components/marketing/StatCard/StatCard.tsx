import React from 'react';
import styled from 'styled-components';
import { Typography } from '../../atoms/Typography/Typography';
import { colors } from '../../../theme/colors';
import { theme } from '../../../theme';

export interface StatCardProps {
  value: string;
  label: string;
  prefix?: string;
  suffix?: string;
  description?: string;
  variant?: 'default' | 'primary' | 'accent';
}

const CardContainer = styled.div<{ variant: string }>`
  text-align: center;
  padding: ${theme.spacing.xl}px ${theme.spacing.lg}px;
  border-radius: ${theme.borderRadius.lg}px;
  transition: all 0.3s ease;

  ${({ variant }) => {
    switch (variant) {
      case 'primary':
        return `
          background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
          color: ${colors.textInverse};
          box-shadow: 0 8px 32px ${colors.primary}25;
        `;
      case 'accent':
        return `
          background: linear-gradient(135deg, ${colors.gradients.accent[0]}, ${colors.gradients.accent[1]});
          color: ${colors.textInverse};
          box-shadow: 0 8px 32px ${colors.accent}25;
        `;
      default:
        return `
          background: ${colors.background};
          border: 1px solid ${colors.border};
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        `;
    }
  }}

  &:hover {
    transform: translateY(-2px);
    ${({ variant }) => {
      switch (variant) {
        case 'primary':
          return `box-shadow: 0 12px 40px ${colors.primary}35;`;
        case 'accent':
          return `box-shadow: 0 12px 40px ${colors.accent}35;`;
        default:
          return `box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);`;
      }
    }}
  }

  @media (max-width: 768px) {
    padding: ${theme.spacing.lg}px ${theme.spacing.md}px;
  }
`;

const ValueContainer = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: ${theme.spacing.sm}px;
  flex-wrap: wrap;
`;

const Value = styled.span`
  font-family: ${theme.typography.h1.fontFamily};
  font-size: ${theme.typography.h2.fontSize}px;
  font-weight: ${theme.typography.h1.fontWeight};
  line-height: 1;

  @media (max-width: 768px) {
    font-size: ${theme.typography.h3.fontSize}px;
  }
`;

const Prefix = styled.span`
  font-size: ${theme.typography.h4.fontSize}px;
  font-weight: ${theme.typography.h4.fontWeight};
  margin-right: ${theme.spacing.xs}px;
  opacity: 0.9;
`;

const Suffix = styled.span`
  font-size: ${theme.typography.h4.fontSize}px;
  font-weight: ${theme.typography.h4.fontWeight};
  margin-left: ${theme.spacing.xs}px;
  opacity: 0.9;
`;

const LabelContainer = styled.div`
  margin-bottom: ${theme.spacing.xs}px;
`;

const DescriptionContainer = styled.div`
  opacity: 0.8;
  line-height: 1.4;
`;

export const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  prefix,
  suffix,
  description,
  variant = 'default'
}) => {
  const getTextColor = () => {
    return variant === 'primary' || variant === 'accent' ? 'textInverse' : 'text';
  };

  const getSecondaryColor = () => {
    return variant === 'primary' || variant === 'accent' ? 'textInverse' : 'textSecondary';
  };

  return (
    <CardContainer variant={variant}>
      <ValueContainer>
        {prefix && (
          <Prefix style={{ color: colors[getTextColor()] }}>
            {prefix}
          </Prefix>
        )}
        <Value style={{ color: colors[getTextColor()] }}>
          {value}
        </Value>
        {suffix && (
          <Suffix style={{ color: colors[getTextColor()] }}>
            {suffix}
          </Suffix>
        )}
      </ValueContainer>
      
      <LabelContainer>
        <Typography variant="h5" color={getTextColor() as any}>
          {label}
        </Typography>
      </LabelContainer>
      
      {description && (
        <DescriptionContainer>
          <Typography variant="body2" color={getSecondaryColor() as any}>
            {description}
          </Typography>
        </DescriptionContainer>
      )}
    </CardContainer>
  );
};