import React from 'react';
import styled from 'styled-components';
import { Typography } from '../../atoms/Typography/Typography';
import { colors } from '../../../theme/colors';
import { theme } from '../../../theme';

export interface TestimonialCardProps {
  quote: string;
  author: {
    name: string;
    role: string;
    company?: string;
    avatar?: string;
  };
  metrics?: {
    label: string;
    value: string;
  };
  variant?: 'default' | 'featured';
}

const CardContainer = styled.div<{ variant: string }>`
  padding: ${theme.spacing.xl}px;
  border-radius: ${theme.borderRadius.lg}px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  ${({ variant }) => {
    if (variant === 'featured') {
      return `
        background: linear-gradient(135deg, ${colors.gradients.primary[0]}05, ${colors.gradients.accent[0]}10);
        border: 2px solid transparent;
        background-clip: padding-box;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
        
        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border-radius: ${theme.borderRadius.lg}px;
          padding: 2px;
          background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.accent[0]});
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask-composite: exclude;
          -webkit-mask-composite: xor;
          z-index: -1;
        }
      `;
    } else {
      return `
        background: ${colors.background};
        border: 1px solid ${colors.border};
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      `;
    }
  }}

  &:hover {
    transform: translateY(-4px);
    ${({ variant }) =>
      variant === 'featured'
        ? `box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);`
        : `box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);`
    }
  }

  @media (max-width: 768px) {
    padding: ${theme.spacing.lg}px;
  }
`;

const QuoteContainer = styled.div`
  margin-bottom: ${theme.spacing.lg}px;
  position: relative;
`;

const QuoteIcon = styled.div`
  position: absolute;
  top: -10px;
  left: -10px;
  font-size: 40px;
  color: ${colors.primary};
  opacity: 0.3;
  font-family: Georgia, serif;
  line-height: 1;
`;

const QuoteText = styled.div`
  position: relative;
  z-index: 1;
  font-style: italic;
  line-height: 1.6;
`;

const AuthorContainer = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md}px;
  margin-bottom: ${theme.spacing.md}px;
`;

const AvatarContainer = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colors.textInverse};
  font-weight: ${theme.typography.h4.fontWeight};
  font-size: 18px;
  flex-shrink: 0;
`;

const Avatar = styled.img`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
`;

const AuthorInfo = styled.div`
  flex: 1;
`;

const AuthorName = styled.div`
  margin-bottom: 2px;
`;

const AuthorRole = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const MetricsContainer = styled.div`
  padding: ${theme.spacing.md}px;
  background: ${colors.glass.primary};
  border-radius: ${theme.borderRadius.base}px;
  border: 1px solid ${colors.border};
  text-align: center;
`;

const MetricValue = styled.div`
  font-weight: ${theme.typography.h4.fontWeight};
  font-size: ${theme.typography.h5.fontSize}px;
  color: ${colors.primary};
  margin-bottom: 2px;
`;

export const TestimonialCard: React.FC<TestimonialCardProps> = ({
  quote,
  author,
  metrics,
  variant = 'default'
}) => {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <CardContainer variant={variant}>
      <QuoteContainer>
        <QuoteIcon>"</QuoteIcon>
        <QuoteText>
          <Typography variant="body1" color="text">
            {quote}
          </Typography>
        </QuoteText>
      </QuoteContainer>

      <AuthorContainer>
        <AvatarContainer>
          {author.avatar ? (
            <Avatar src={author.avatar} alt={author.name} />
          ) : (
            getInitials(author.name)
          )}
        </AvatarContainer>
        
        <AuthorInfo>
          <AuthorName>
            <Typography variant="h6" color="text">
              {author.name}
            </Typography>
          </AuthorName>
          <AuthorRole>
            <Typography variant="body2" color="textSecondary">
              {author.role}
            </Typography>
            {author.company && (
              <Typography variant="body2" color="textLight">
                {author.company}
              </Typography>
            )}
          </AuthorRole>
        </AuthorInfo>
      </AuthorContainer>

      {metrics && (
        <MetricsContainer>
          <MetricValue>
            {metrics.value}
          </MetricValue>
          <Typography variant="caption" color="textSecondary">
            {metrics.label}
          </Typography>
        </MetricsContainer>
      )}
    </CardContainer>
  );
};