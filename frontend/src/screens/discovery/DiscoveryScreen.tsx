import React from 'react';
import styled from 'styled-components';
import { Typography, Button } from '../../components/atoms';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 80px);
  background-color: ${colors.background};
  padding: ${spacing.xl};
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: ${spacing.xl};
`;

const SwipeArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${colors.primary}15 0%, ${colors.secondary}15 100%);
  border-radius: 20px;
  padding: ${spacing['2xl']};
  margin-bottom: ${spacing.xl};
  min-height: 400px;
`;

const Card = styled.div`
  background: ${colors.surface}95;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid ${colors.surface}50;
  border-radius: 20px;
  padding: ${spacing['2xl']};
  width: 100%;
  max-width: 320px;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
`;

const ActionButtons = styled.div`
  display: flex;
  justify-content: center;
  gap: ${spacing.lg};
  margin-top: ${spacing.xl};
`;

export const DiscoveryScreen: React.FC = () => {
  const handlePass = () => {
    alert('Passed! (Feature coming soon)');
  };

  const handleLike = () => {
    alert('Liked! (Feature coming soon)');
  };

  return (
    <Container>
      <Header>
        <Typography variant="h2" color="primary" align="center">
          Discovery
        </Typography>
        <Typography variant="body1" color="textSecondary" align="center">
          Swipe to discover amazing partnership opportunities
        </Typography>
      </Header>

      <SwipeArea>
        <Card>
          <Typography variant="h3" color="primary" align="center" style={{ marginBottom: spacing.lg }}>
            Sample Brand
          </Typography>
          <Typography variant="body1" color="text" align="center" style={{ marginBottom: spacing.lg }}>
            Looking for content creators in lifestyle and travel niches. 
            Offering equity partnerships for long-term collaborations.
          </Typography>
          <Typography variant="caption" color="textSecondary" align="center">
            📍 San Francisco, CA
          </Typography>
        </Card>
        
        <ActionButtons>
          <Button variant="outline" onClick={handlePass}>
            Pass ✕
          </Button>
          <Button variant="primary" onClick={handleLike}>
            Like ♥
          </Button>
        </ActionButtons>
      </SwipeArea>
      
      <Typography variant="caption" color="textSecondary" align="center">
        Swipe functionality with react-tinder-card coming soon!
      </Typography>
    </Container>
  );
};