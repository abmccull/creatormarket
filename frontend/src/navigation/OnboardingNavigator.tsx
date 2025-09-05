import React from 'react';
import { View } from 'react-native';
import { Typography } from '../components/atoms';

export const OnboardingNavigator: React.FC = () => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Typography variant="h2">Onboarding</Typography>
      <Typography variant="body1">Coming Soon</Typography>
    </View>
  );
};