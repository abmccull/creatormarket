import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Typography, Button } from '../../components/atoms';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${spacing.xl};
  background: linear-gradient(135deg, ${colors.primary}15 0%, ${colors.secondary}15 100%);
`;

const Card = styled.div`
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

export const SignupScreen: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container>
      <Card>
        <Typography variant="h2" color="primary" align="center">
          Sign Up
        </Typography>
        <Typography variant="body1" color="textSecondary" align="center" style={{ margin: `${spacing.lg} 0` }}>
          Create your account to start connecting with brands and creators.
        </Typography>
        <Button 
          variant="outline" 
          fullWidth 
          onClick={() => navigate('/auth/login')}
          style={{ marginBottom: spacing.base }}
        >
          Back to Login
        </Button>
      </Card>
    </Container>
  );
};