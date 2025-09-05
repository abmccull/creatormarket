import React from 'react';
import styled from 'styled-components';
import { Button } from '../../atoms/Button/Button';
import { Typography } from '../../atoms/Typography/Typography';
import { colors } from '../../../theme/colors';
import { theme } from '../../../theme';

export interface HeroProps {
  title: string;
  subtitle: string;
  primaryCTA: {
    text: string;
    onClick: () => void;
  };
  secondaryCTA?: {
    text: string;
    onClick: () => void;
  };
  backgroundImage?: string;
  children?: React.ReactNode;
}

const HeroContainer = styled.section<{ backgroundImage?: string }>`
  position: relative;
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  min-height: 80vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: ${({ backgroundImage }) => 
    backgroundImage 
      ? `linear-gradient(135deg, ${colors.gradients.primary[0]}15, ${colors.gradients.primary[1]}25), url(${backgroundImage})`
      : `linear-gradient(135deg, ${colors.gradients.primary[0]}10, ${colors.gradients.primary[1]}20)`};
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, ${colors.background}95, ${colors.backgroundSecondary}85);
    z-index: 1;
  }

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
    min-height: 70vh;
    background-attachment: scroll;
  }
`;

const HeroContent = styled.div`
  position: relative;
  z-index: 2;
  max-width: 800px;
  width: 100%;
`;

const TitleContainer = styled.div`
  margin-bottom: ${theme.spacing.xl}px;
`;

const SubtitleContainer = styled.div`
  margin-bottom: ${theme.spacing['2xl']}px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const CTAContainer = styled.div`
  display: flex;
  flex-direction: row;
  gap: ${theme.spacing.lg}px;
  justify-content: center;
  align-items: center;
  margin-bottom: ${theme.spacing['2xl']}px;

  @media (max-width: 480px) {
    flex-direction: column;
    gap: ${theme.spacing.md}px;
  }
`;

const AdditionalContent = styled.div`
  margin-top: ${theme.spacing.xl}px;
`;

const FloatingElement = styled.div`
  position: absolute;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: ${colors.glass.primary};
  backdrop-filter: blur(20px);
  opacity: 0.3;
  animation: float 6s ease-in-out infinite;

  &:nth-child(1) {
    top: 10%;
    right: 10%;
    animation-delay: 0s;
  }

  &:nth-child(2) {
    bottom: 15%;
    left: 5%;
    width: 150px;
    height: 150px;
    animation-delay: 2s;
    background: ${colors.glass.accent};
  }

  &:nth-child(3) {
    top: 50%;
    right: -75px;
    width: 100px;
    height: 100px;
    animation-delay: 4s;
    background: ${colors.glass.whiteStrong};
  }

  @keyframes float {
    0%, 100% {
      transform: translateY(0px) rotate(0deg);
    }
    50% {
      transform: translateY(-20px) rotate(180deg);
    }
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

export const Hero: React.FC<HeroProps> = ({
  title,
  subtitle,
  primaryCTA,
  secondaryCTA,
  backgroundImage,
  children
}) => {
  return (
    <HeroContainer backgroundImage={backgroundImage}>
      <FloatingElement />
      <FloatingElement />
      <FloatingElement />
      
      <HeroContent>
        <TitleContainer>
          <Typography variant="h1" color="text" style={{ lineHeight: 1.2 }}>
            {title}
          </Typography>
        </TitleContainer>

        <SubtitleContainer>
          <Typography variant="body1" color="textSecondary" style={{ fontSize: '18px', lineHeight: 1.6 }}>
            {subtitle}
          </Typography>
        </SubtitleContainer>

        <CTAContainer>
          <Button
            variant="primary"
            size="large"
            onClick={primaryCTA.onClick}
            style={{ minWidth: '180px' }}
          >
            {primaryCTA.text}
          </Button>
          {secondaryCTA && (
            <Button
              variant="outline"
              size="large"
              onClick={secondaryCTA.onClick}
              style={{ minWidth: '180px' }}
            >
              {secondaryCTA.text}
            </Button>
          )}
        </CTAContainer>

        {children && (
          <AdditionalContent>
            {children}
          </AdditionalContent>
        )}
      </HeroContent>
    </HeroContainer>
  );
};