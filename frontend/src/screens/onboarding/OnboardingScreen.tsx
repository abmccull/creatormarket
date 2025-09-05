import React from 'react';
import styled from 'styled-components';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { Typography, Button } from '../../components/atoms';

const OnboardingContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${spacing.xl};
  background: linear-gradient(135deg, ${colors.primary}15 0%, ${colors.secondary}15 100%);
`;

const OnboardingCard = styled.div`
  background: ${colors.surface}95;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid ${colors.surface}50;
  border-radius: 20px;
  padding: ${spacing['2xl']};
  width: 100%;
  max-width: 400px;
  text-align: center;
`;

export const OnboardingScreen: React.FC = () => {
  const handleCompleteOnboarding = () => {
    // TODO: Implement onboarding completion logic
    console.log('Complete onboarding');
  };

  return (
    <OnboardingContainer>
      <OnboardingCard>
        <Typography variant="h2" color="primary" align="center">
          Welcome to Creator Market
        </Typography>
        <Typography variant="body1" color="textSecondary" align="center" style={{ margin: `${spacing.lg} 0` }}>
          Complete your profile to start connecting with brands and creators.
        </Typography>
        <Button 
          variant="primary" 
          fullWidth 
          onClick={handleCompleteOnboarding}
        >
          Complete Profile
        </Button>
      </OnboardingCard>
    </OnboardingContainer>
  );
};