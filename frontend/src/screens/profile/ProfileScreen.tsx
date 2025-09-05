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
  align-items: center;
  justify-content: center;
`;

export const ProfileScreen: React.FC = () => {
  const handleLogout = () => {
    alert('Logout functionality coming soon!');
  };

  return (
    <Container>
      <Typography variant="h2" color="primary" align="center">
        Profile
      </Typography>
      <Typography variant="body1" color="textSecondary" align="center" style={{ margin: `${spacing.lg} 0` }}>
        Manage your profile and account settings
      </Typography>
      <Button variant="outline" onClick={handleLogout}>
        Logout
      </Button>
    </Container>
  );
};