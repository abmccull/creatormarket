import React from 'react';
import styled from 'styled-components';
import { Button } from '../components/atoms/Button/Button';
import { Typography } from '../components/atoms/Typography/Typography';
import { colors } from '../theme/colors';
import { theme } from '../theme';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

const LayoutContainer = styled.div`
  min-height: 100vh;
  background: ${colors.background};
`;

const Header = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding: ${theme.spacing.md}px ${theme.spacing.xl}px;
  background: ${colors.glass.whiteStrong};
  backdrop-filter: blur(${theme.layout.glassBlur}px);
  -webkit-backdrop-filter: blur(${theme.layout.glassBlur}px);
  border-bottom: 1px solid ${colors.border};
  transition: all 0.3s ease;

  @media (max-width: 768px) {
    padding: ${theme.spacing.md}px ${theme.spacing.lg}px;
  }
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  cursor: pointer;
  text-decoration: none;
`;

const LogoText = styled.div`
  font-family: ${theme.typography.h3.fontFamily};
  font-size: 24px;
  font-weight: ${theme.typography.h3.fontWeight};
  color: ${colors.primary};
  margin-left: ${theme.spacing.sm}px;
`;

const LogoIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: ${theme.borderRadius.base}px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colors.textInverse};
  font-weight: bold;
  font-size: 16px;
`;

const Navigation = styled.nav`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.xl}px;

  @media (max-width: 768px) {
    gap: ${theme.spacing.lg}px;
  }
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.lg}px;

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled.a`
  text-decoration: none;
  color: ${colors.textSecondary};
  font-weight: ${theme.typography.body1.fontWeight};
  font-size: ${theme.typography.body1.fontSize}px;
  transition: color 0.2s ease;
  cursor: pointer;

  &:hover {
    color: ${colors.primary};
  }
`;

const CTAButtons = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md}px;

  @media (max-width: 480px) {
    gap: ${theme.spacing.sm}px;
  }
`;

const MainContent = styled.main`
  padding-top: 80px; /* Account for fixed header */
`;

const Footer = styled.footer`
  background: ${colors.backgroundSecondary};
  border-top: 1px solid ${colors.border};
  padding: ${theme.spacing['3xl']}px ${theme.spacing.xl}px ${theme.spacing.xl}px;

  @media (max-width: 768px) {
    padding: ${theme.spacing['2xl']}px ${theme.spacing.lg}px ${theme.spacing.lg}px;
  }
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const FooterGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: ${theme.spacing['2xl']}px;
  margin-bottom: ${theme.spacing['2xl']}px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: ${theme.spacing.xl}px;
  }
`;

const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.md}px;
`;

const FooterTitle = styled.div`
  margin-bottom: ${theme.spacing.sm}px;
`;

const FooterLink = styled.a`
  color: ${colors.textSecondary};
  text-decoration: none;
  font-size: ${theme.typography.body2.fontSize}px;
  line-height: 1.6;
  transition: color 0.2s ease;
  cursor: pointer;

  &:hover {
    color: ${colors.primary};
  }
`;

const FooterBottom = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: ${theme.spacing.xl}px;
  border-top: 1px solid ${colors.border};

  @media (max-width: 768px) {
    flex-direction: column;
    gap: ${theme.spacing.md}px;
    text-align: center;
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: ${theme.spacing.lg}px;
`;

const SocialLink = styled.a`
  color: ${colors.textSecondary};
  font-size: 20px;
  transition: color 0.2s ease;
  cursor: pointer;

  &:hover {
    color: ${colors.primary};
  }
`;

export const MarketingLayout: React.FC<MarketingLayoutProps> = ({ children }) => {
  const handleNavigation = (path: string) => {
    window.location.href = path;
  };

  return (
    <LayoutContainer>
      <Header>
        <HeaderContent>
          <Logo onClick={() => handleNavigation('/')}>
            <LogoIcon>CM</LogoIcon>
            <LogoText>CreatorMarket</LogoText>
          </Logo>

          <Navigation>
            <NavLinks>
              <NavLink onClick={() => handleNavigation('/how-it-works')}>
                How It Works
              </NavLink>
              <NavLink onClick={() => handleNavigation('/for-creators')}>
                For Creators
              </NavLink>
              <NavLink onClick={() => handleNavigation('/for-brands')}>
                For Brands
              </NavLink>
              <NavLink onClick={() => handleNavigation('/pricing')}>
                Pricing
              </NavLink>
            </NavLinks>

            <CTAButtons>
              <Button
                variant="ghost"
                size="medium"
                onClick={() => handleNavigation('/auth/login')}
              >
                Login
              </Button>
              <Button
                variant="primary"
                size="medium"
                onClick={() => handleNavigation('/auth/signup')}
              >
                Get Started
              </Button>
            </CTAButtons>
          </Navigation>
        </HeaderContent>
      </Header>

      <MainContent>
        {children}
      </MainContent>

      <Footer>
        <FooterContent>
          <FooterGrid>
            <FooterSection>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: theme.spacing.md }}>
                <LogoIcon>CM</LogoIcon>
                <LogoText>CreatorMarket</LogoText>
              </div>
              <Typography variant="body2" color="textSecondary">
                Transform one-off sponsorships into long-term wealth through equity partnerships between creators and brands.
              </Typography>
            </FooterSection>

            <FooterSection>
              <FooterTitle>
                <Typography variant="h6" color="text">Platform</Typography>
              </FooterTitle>
              <FooterLink onClick={() => handleNavigation('/how-it-works')}>How It Works</FooterLink>
              <FooterLink onClick={() => handleNavigation('/for-creators')}>For Creators</FooterLink>
              <FooterLink onClick={() => handleNavigation('/for-brands')}>For Brands</FooterLink>
              <FooterLink onClick={() => handleNavigation('/pricing')}>Pricing</FooterLink>
            </FooterSection>

            <FooterSection>
              <FooterTitle>
                <Typography variant="h6" color="text">Support</Typography>
              </FooterTitle>
              <FooterLink href="#help">Help Center</FooterLink>
              <FooterLink href="#contact">Contact Us</FooterLink>
              <FooterLink href="#terms">Terms of Service</FooterLink>
              <FooterLink href="#privacy">Privacy Policy</FooterLink>
            </FooterSection>

            <FooterSection>
              <FooterTitle>
                <Typography variant="h6" color="text">Company</Typography>
              </FooterTitle>
              <FooterLink href="#about">About Us</FooterLink>
              <FooterLink href="#careers">Careers</FooterLink>
              <FooterLink href="#blog">Blog</FooterLink>
              <FooterLink href="#investors">Investors</FooterLink>
            </FooterSection>
          </FooterGrid>

          <FooterBottom>
            <Typography variant="body2" color="textLight">
              © 2024 CreatorMarket. All rights reserved.
            </Typography>
            <SocialLinks>
              <SocialLink href="#twitter">🐦</SocialLink>
              <SocialLink href="#linkedin">💼</SocialLink>
              <SocialLink href="#instagram">📸</SocialLink>
              <SocialLink href="#youtube">📹</SocialLink>
            </SocialLinks>
          </FooterBottom>
        </FooterContent>
      </Footer>
    </LayoutContainer>
  );
};