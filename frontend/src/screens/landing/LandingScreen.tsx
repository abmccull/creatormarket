import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, generatePageSchema, defaultPageMeta, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const LandingContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%);
  color: white;
  overflow-x: hidden;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${spacing.lg} ${spacing.xl};
  position: relative;
  z-index: 10;

  @media (max-width: 768px) {
    padding: ${spacing.md} ${spacing.lg};
  }
`;

const Logo = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
`;

const Nav = styled.nav`
  display: flex;
  gap: ${spacing.lg};

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled.a`
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: opacity 0.3s ease;

  &:hover {
    opacity: 0.8;
  }
`;

const HeroSection = styled.section`
  text-align: center;
  padding: ${spacing.xl} ${spacing.lg};
  max-width: 1200px;
  margin: 0 auto;
`;

const HeroTitle = styled.h1`
  font-size: 3.5rem;
  font-weight: bold;
  margin-bottom: ${spacing.lg};
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }

  @media (max-width: 480px) {
    font-size: 2rem;
  }
`;

const HeroSubtitle = styled.h2`
  font-size: 1.25rem;
  margin-bottom: ${spacing.xl};
  opacity: 0.9;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;

  @media (max-width: 768px) {
    font-size: 1.1rem;
  }
`;

const CTASection = styled.div`
  display: flex;
  gap: ${spacing.lg};
  justify-content: center;
  margin-bottom: ${spacing.xl};

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const CTAButton = styled(Button)<{ variant?: 'primary' | 'secondary' }>`
  padding: ${spacing.md} ${spacing.xl};
  font-size: 1.1rem;
  min-width: 200px;
  background: ${props => props.variant === 'secondary' ? 'transparent' : 'white'};
  color: ${props => props.variant === 'secondary' ? 'white' : colors.primary};
  border: 2px solid white;

  &:hover {
    background: ${props => props.variant === 'secondary' ? 'white' : 'transparent'};
    color: ${props => props.variant === 'secondary' ? colors.primary : 'white'};
  }
`;

const FeaturesSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${spacing.xl};
  max-width: 1200px;
  margin: 0 auto;
`;

const FeatureCard = styled.div`
  text-align: center;
  padding: ${spacing.lg};
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: ${spacing.md};
`;

const FeatureTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: ${spacing.md};
  font-weight: 600;
`;

const FeatureDescription = styled.p`
  opacity: 0.9;
  line-height: 1.6;
`;

const StatsSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  text-align: center;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${spacing.lg};
  max-width: 800px;
  margin: 0 auto;
`;

const StatCard = styled.div`
  padding: ${spacing.lg};
`;

const StatNumber = styled.div`
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: ${spacing.sm};
`;

const StatLabel = styled.div`
  opacity: 0.9;
  font-size: 1.1rem;
`;

const TestimonialsSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(0, 0, 0, 0.2);
`;

const TestimonialCard = styled.div`
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
  padding: ${spacing.lg};
`;

const TestimonialQuote = styled.blockquote`
  font-size: 1.25rem;
  font-style: italic;
  margin-bottom: ${spacing.lg};
  line-height: 1.6;
`;

const TestimonialAuthor = styled.div`
  font-weight: 600;
  margin-bottom: ${spacing.sm};
`;

const TestimonialRole = styled.div`
  opacity: 0.8;
`;

export const LandingScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta(defaultPageMeta.home);
    
    // Add structured data
    addStructuredData(generatePageSchema('home'));
    
    // Track page view
    trackPageView('/', 'Creator Equity Partnerships | Turn Sponsorships Into Ownership');
  }, []);

  const handleCreatorSignup = () => {
    navigate('/auth/signup?type=creator');
  };

  const handleBrandSignup = () => {
    navigate('/auth/signup?type=brand');
  };

  return (
    <LandingContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Nav>
          <NavLink href="/for-creators">For Creators</NavLink>
          <NavLink href="/for-brands">For Brands</NavLink>
          <NavLink href="/how-it-works">How It Works</NavLink>
          <NavLink href="/blog">Blog</NavLink>
        </Nav>
      </Header>

      <HeroSection>
        <HeroTitle>Turn Your Sponsorships Into Ownership</HeroTitle>
        <HeroSubtitle>
          Join the marketplace where creators build equity partnerships with brands. 
          Transform one-time sponsorships into long-term wealth through ownership stakes.
        </HeroSubtitle>
        
        <CTASection>
          <CTAButton onClick={handleCreatorSignup}>
            Join as Creator
          </CTAButton>
          <CTAButton variant="secondary" onClick={handleBrandSignup}>
            Join as Brand
          </CTAButton>
        </CTASection>
      </HeroSection>

      <FeaturesSection>
        <FeaturesGrid>
          <FeatureCard>
            <FeatureIcon>🤝</FeatureIcon>
            <FeatureTitle>Authentic Partnerships</FeatureTitle>
            <FeatureDescription>
              Connect with brands you truly believe in. Our AI matching ensures alignment 
              between your values and brand missions for authentic collaborations.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>📈</FeatureIcon>
            <FeatureTitle>Build Long-Term Wealth</FeatureTitle>
            <FeatureDescription>
              Move beyond one-time payments. Get equity stakes in growing companies 
              and build generational wealth through strategic partnerships.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>⚖️</FeatureIcon>
            <FeatureTitle>Legal Protection</FeatureTitle>
            <FeatureDescription>
              All partnerships include comprehensive legal agreements. Our platform 
              handles contracts, equity management, and compliance automatically.
            </FeatureDescription>
          </FeatureCard>
        </FeaturesGrid>
      </FeaturesSection>

      <StatsSection>
        <Typography variant="h2" style={{ marginBottom: spacing.xl, textAlign: 'center' }}>
          Trusted by Top Creators and Brands
        </Typography>
        
        <StatsGrid>
          <StatCard>
            <StatNumber>500+</StatNumber>
            <StatLabel>Active Creators</StatLabel>
          </StatCard>
          
          <StatCard>
            <StatNumber>150+</StatNumber>
            <StatLabel>Partner Brands</StatLabel>
          </StatCard>
          
          <StatCard>
            <StatNumber>$2M+</StatNumber>
            <StatLabel>Equity Distributed</StatLabel>
          </StatCard>
          
          <StatCard>
            <StatNumber>95%</StatNumber>
            <StatLabel>Success Rate</StatLabel>
          </StatCard>
        </StatsGrid>
      </StatsSection>

      <TestimonialsSection>
        <Typography variant="h2" style={{ marginBottom: spacing.xl, textAlign: 'center' }}>
          Success Stories
        </Typography>
        
        <TestimonialCard>
          <TestimonialQuote>
            "Creator Market transformed my business model. Instead of chasing monthly 
            sponsorships, I now own equity in 5 amazing companies I genuinely love."
          </TestimonialQuote>
          <TestimonialAuthor>Sarah Chen</TestimonialAuthor>
          <TestimonialRole>Lifestyle Creator, 2.3M Followers</TestimonialRole>
        </TestimonialCard>
      </TestimonialsSection>
    </LandingContainer>
  );
};