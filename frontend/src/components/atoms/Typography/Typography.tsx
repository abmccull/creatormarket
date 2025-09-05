import React from 'react';
import styled from 'styled-components';
import { theme } from '../../../theme';
import { colors } from '../../../theme/colors';

interface TypographyProps {
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body1' | 'body2' | 'body3' | 'button' | 'buttonLarge' | 'buttonSmall' | 'caption' | 'overline' | 'label';
  color?: keyof typeof colors;
  align?: 'left' | 'center' | 'right';
  children: React.ReactNode;
  as?: keyof JSX.IntrinsicElements | React.ComponentType<any>;
  className?: string;
  htmlFor?: string;
}

const getElementTag = (variant: string) => {
  switch (variant) {
    case 'h1': return 'h1';
    case 'h2': return 'h2';
    case 'h3': return 'h3';
    case 'h4': return 'h4';
    case 'h5': return 'h5';
    case 'h6': return 'h6';
    case 'label': return 'label';
    case 'caption': return 'small';
    case 'overline': return 'span';
    default: return 'p';
  }
};

const StyledText = styled.span<TypographyProps>`
  ${({ variant = 'body1' }) => theme.typography[variant] || theme.typography.body1};
  color: ${({ color = 'text' }) => colors[color]};
  text-align: ${({ align = 'left' }) => align};
  margin: 0;
  padding: 0;
  line-height: inherit;
  font-family: inherit;
  
  /* Responsive typography */
  @media (max-width: 480px) {
    ${({ variant }) => {
      switch (variant) {
        case 'h1':
          return 'font-size: 1.8rem;';
        case 'h2':
          return 'font-size: 1.6rem;';
        case 'h3':
          return 'font-size: 1.4rem;';
        case 'h4':
          return 'font-size: 1.2rem;';
        default:
          return '';
      }
    }}
  }
  
  @media (min-width: 1024px) {
    ${({ variant }) => {
      switch (variant) {
        case 'h1':
          return 'font-size: 2.5rem;';
        case 'h2':
          return 'font-size: 2rem;';
        case 'h3':
          return 'font-size: 1.8rem;';
        case 'h4':
          return 'font-size: 1.5rem;';
        default:
          return '';
      }
    }}
  }
`;

export const Typography: React.FC<TypographyProps> = ({
  variant = 'body1',
  color = 'text',
  align = 'left',
  children,
  as,
  className,
  htmlFor,
  ...props
}) => {
  const elementTag = as || getElementTag(variant);
  
  return (
    <StyledText
      as={elementTag}
      variant={variant}
      color={color}
      align={align}
      className={className}
      htmlFor={htmlFor}
      {...props}
    >
      {children}
    </StyledText>
  );
};

// Pre-styled heading components
export const Heading1: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="h1" {...props} />
);

export const Heading2: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="h2" {...props} />
);

export const Heading3: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="h3" {...props} />
);

export const Heading4: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="h4" {...props} />
);

export const Heading5: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="h5" {...props} />
);

export const Heading6: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="h6" {...props} />
);

// Pre-styled body text components
export const BodyText: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="body1" {...props} />
);

export const SmallText: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="body2" {...props} />
);

export const Caption: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="caption" {...props} />
);

export const Label: React.FC<Omit<TypographyProps, 'variant'>> = (props) => (
  <Typography variant="label" {...props} />
);