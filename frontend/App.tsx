/**
 * Creator-Brand Equity Partnership Marketplace
 * React Web Application Entry Point
 *
 * @format
 */

import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import styled from 'styled-components';

// Store
import { store, persistor } from './src/store';

// Navigation
import { AppRouter } from './src/navigation/AppRouter';

// Theme
import { colors } from './src/theme/colors';
import { GlobalStyles } from './src/theme/GlobalStyles';

const LoadingContainer = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: ${colors.background};
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 4px solid ${colors.background};
  border-top: 4px solid ${colors.primary};
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const LoadingScreen = () => (
  <LoadingContainer>
    <LoadingSpinner />
  </LoadingContainer>
);

function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingScreen />} persistor={persistor}>
        <GlobalStyles />
        <AppRouter />
      </PersistGate>
    </Provider>
  );
}

export default App;
