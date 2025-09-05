import React from 'react';
import styled from 'styled-components';
import { Typography } from '../../components/atoms';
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

export const MatchesScreen: React.FC = () => {
  return (
    <Container>
      <Typography variant="h2" color="primary" align="center">
        Matches
      </Typography>
      <Typography variant="body1" color="textSecondary" align="center" style={{ marginTop: spacing.lg }}>
        Your mutual partnerships will appear here
      </Typography>
    </Container>
  );
};