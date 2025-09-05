import { colors } from './colors';
import { typography, fonts, fontSizes, fontWeights, lineHeights } from './typography';
import { spacing, borderRadius, shadows, hitSlop } from './spacing';

export const theme = {
  colors,
  typography,
  fonts,
  fontSizes,
  fontWeights,
  lineHeights,
  spacing,
  borderRadius,
  shadows,
  hitSlop,
  
  // Animation values
  animations: {
    duration: {
      fast: 150,
      normal: 250,
      slow: 350,
      slower: 500,
    },
    easing: {
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
      linear: 'linear',
    },
  },
  
  // Layout values
  layout: {
    screenPadding: spacing.base,
    cardPadding: spacing.lg,
    sectionSpacing: spacing['2xl'],
    headerHeight: 60,
    tabBarHeight: 80,
    
    // Glassmorphism specific values
    glassBlur: 20,
    glassBorder: 1,
    glassOpacity: 0.25,
  },
  
  // Swipe card specific values
  swipeCard: {
    width: '90%',
    height: '70%',
    borderRadius: borderRadius.xl,
    rotationLimit: 15,
    swipeThreshold: 120,
  },
} as const;

export * from './colors';
export * from './typography';
export * from './spacing';
export * from './GlobalStyles';

export type Theme = typeof theme;