import React from 'react';
import styled from 'styled-components';
import { Typography } from '../../atoms/Typography/Typography';
import { colors } from '../../../theme/colors';
import { theme } from '../../../theme';

export interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  variant?: 'default' | 'glass' | 'gradient';
}

const CardContainer = styled.div<{ variant: string }>`
  padding: ${theme.spacing.xl}px;
  border-radius: ${theme.borderRadius.lg}px;
  transition: all 0.3s ease;
  cursor: pointer;
  height: 100%;
  display: flex;
  flex-direction: column;

  ${({ variant }) => {
    switch (variant) {
      case 'glass':
        return `
          background: ${colors.glass.whiteStrong};
          backdrop-filter: blur(${theme.layout.glassBlur}px);
          -webkit-backdrop-filter: blur(${theme.layout.glassBlur}px);
          border: ${theme.layout.glassBorder}px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        `;
      case 'gradient':
        return `
          background: linear-gradient(135deg, ${colors.gradients.primary[0]}10, ${colors.gradients.accent[0]}15);
          border: 1px solid ${colors.border};
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        `;
      default:
        return `
          background: ${colors.background};
          border: 1px solid ${colors.border};
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
        `;
    }
  }}

  &:hover {
    transform: translateY(-4px);
    ${({ variant }) => {
      switch (variant) {
        case 'glass':
          return `
            background: ${colors.glass.white};
            box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
          `;
        case 'gradient':
          return `
            background: linear-gradient(135deg, ${colors.gradients.primary[0]}15, ${colors.gradients.accent[0]}20);
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
          `;
        default:
          return `
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
          `;
      }
    }}
  }

  @media (max-width: 768px) {
    padding: ${theme.spacing.lg}px;
  }
`;

const IconContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: ${theme.borderRadius.base}px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  margin-bottom: ${theme.spacing.lg}px;
  color: ${colors.textInverse};
  font-size: 24px;

  svg {
    width: 28px;
    height: 28px;
  }
`;

const ContentContainer = styled.div`
  flex: 1;
`;

const TitleContainer = styled.div`
  margin-bottom: ${theme.spacing.md}px;
`;

const DescriptionContainer = styled.div`
  line-height: 1.6;
`;

export const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  variant = 'default'
}) => {
  return (
    <CardContainer variant={variant}>
      <IconContainer>
        {icon}
      </IconContainer>
      
      <ContentContainer>
        <TitleContainer>
          <Typography variant="h4" color="text">
            {title}
          </Typography>
        </TitleContainer>
        
        <DescriptionContainer>
          <Typography variant="body1" color="textSecondary">
            {description}
          </Typography>
        </DescriptionContainer>
      </ContentContainer>
    </CardContainer>
  );
};