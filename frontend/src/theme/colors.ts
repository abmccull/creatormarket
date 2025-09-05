export const colors = {
  // Primary Colors
  primary: '#5A67D8',
  primaryLight: '#7C3AED',
  primaryDark: '#4338CA',
  
  // Secondary Colors
  secondary: '#ECC94B',
  secondaryLight: '#F6E05E',
  secondaryDark: '#D69E2E',
  
  // Accent Colors
  accent: '#48BB78',
  accentLight: '#68D391',
  accentDark: '#38A169',
  
  // Background Colors
  background: '#FFFFFF',
  backgroundSecondary: '#F7FAFC',
  surface: 'rgba(255, 255, 255, 0.75)',
  surfaceGlass: 'rgba(255, 255, 255, 0.9)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Text Colors
  text: '#1A202C',
  textSecondary: '#4A5568',
  textLight: '#718096',
  textInverse: '#FFFFFF',
  
  // Border & Divider Colors
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  divider: '#CBD5E0',
  
  // Status Colors
  success: '#38A169',
  successLight: '#68D391',
  error: '#E53E3E',
  errorLight: '#FC8181',
  warning: '#D69E2E',
  warningLight: '#F6E05E',
  info: '#3182CE',
  infoLight: '#63B3ED',
  
  // Glassmorphism Colors
  glass: {
    white: 'rgba(255, 255, 255, 0.25)',
    whiteStrong: 'rgba(255, 255, 255, 0.4)',
    black: 'rgba(0, 0, 0, 0.1)',
    primary: 'rgba(90, 103, 216, 0.1)',
    accent: 'rgba(72, 187, 120, 0.1)',
  },
  
  // Gradient Colors
  gradients: {
    primary: ['#5A67D8', '#7C3AED'],
    secondary: ['#ECC94B', '#F6E05E'],
    accent: ['#48BB78', '#68D391'],
    sunset: ['#ED8936', '#ECC94B'],
    ocean: ['#3182CE', '#5A67D8'],
  },
} as const;

export type Colors = typeof colors;