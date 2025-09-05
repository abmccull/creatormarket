import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, generatePageSchema, defaultPageMeta, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const CreatorsContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${spacing.lg} ${spacing.xl};

  @media (max-width: 768px) {
    padding: ${spacing.md} ${spacing.lg};
  }
`;

const Logo = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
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
`;

const HeroSubtitle = styled.h2`
  font-size: 1.25rem;
  margin-bottom: ${spacing.xl};
  opacity: 0.9;
  max-width: 700px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`;

const BenefitsSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
`;

const BenefitsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: ${spacing.xl};
  max-width: 1200px;
  margin: 0 auto;
`;

const BenefitCard = styled.div`
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
`;

const BenefitTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: ${spacing.md};
  font-weight: 600;
  color: #FFD700;
`;

const BenefitDescription = styled.p`
  opacity: 0.9;
  line-height: 1.6;
  margin-bottom: ${spacing.md};
`;

const BenefitList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const BenefitListItem = styled.li`
  padding: ${spacing.sm} 0;
  position: relative;
  padding-left: ${spacing.lg};

  &:before {
    content: "✓";
    position: absolute;
    left: 0;
    color: #00FF88;
    font-weight: bold;
  }
`;

const ProcessSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  text-align: center;
`;

const ProcessGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${spacing.lg};
  max-width: 1000px;
  margin: ${spacing.xl} auto 0;
`;

const ProcessStep = styled.div`
  position: relative;
`;

const StepNumber = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #FFD700;
  color: ${colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  margin: 0 auto ${spacing.md};
`;

const StepTitle = styled.h4`
  font-size: 1.25rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
`;

const StepDescription = styled.p`
  opacity: 0.9;
  line-height: 1.5;
`;

const SuccessStoriesSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(0, 0, 0, 0.2);
`;

const StoriesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${spacing.xl};
  max-width: 1200px;
  margin: 0 auto;
`;

const StoryCard = styled.div`
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
`;

const StoryQuote = styled.blockquote`
  font-style: italic;
  margin-bottom: ${spacing.lg};
  line-height: 1.6;
  font-size: 1.1rem;
`;

const StoryAuthor = styled.div`
  font-weight: 600;
  margin-bottom: ${spacing.sm};
`;

const StoryStats = styled.div`
  opacity: 0.8;
  font-size: 0.9rem;
`;

const CTASection = styled.section`
  text-align: center;
  padding: ${spacing.xl} ${spacing.lg};
`;

const CTAButton = styled(Button)`
  padding: ${spacing.lg} ${spacing.xl};
  font-size: 1.25rem;
  background: #FFD700;
  color: ${colors.primary};
  border: none;
  border-radius: 8px;
  font-weight: 600;

  &:hover {
    background: #FFC700;
    transform: translateY(-2px);
  }
`;

export const ForCreatorsScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta(defaultPageMeta.forCreators);
    
    // Add structured data
    addStructuredData(generatePageSchema('service', {
      title: 'Creator Equity Partnerships',
      description: 'Platform for creators to build equity partnerships with brands'
    }));
    
    // Track page view
    trackPageView('/for-creators', 'Equity Partnerships for Creators | Build Long-Term Wealth');
  }, []);

  const handleSignup = () => {
    navigate('/auth/signup?type=creator');
  };

  return (
    <CreatorsContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={() => navigate('/')} variant="outline">
          Back to Home
        </Button>
      </Header>

      <HeroSection>
        <HeroTitle>Build Wealth Through Creator Equity</HeroTitle>
        <HeroSubtitle>
          Stop trading time for money. Join top creators who are building generational wealth 
          through strategic equity partnerships with brands they love and believe in.
        </HeroSubtitle>
      </HeroSection>

      <BenefitsSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Why Choose Equity Over Cash?
        </Typography>
        
        <BenefitsGrid>
          <BenefitCard>
            <BenefitTitle>Long-Term Wealth Building</BenefitTitle>
            <BenefitDescription>
              Transform one-time sponsorship payments into ownership stakes that grow with the company.
            </BenefitDescription>
            <BenefitList>
              <BenefitListItem>Participate in company growth and success</BenefitListItem>
              <BenefitListItem>Potential for exponential returns</BenefitListItem>
              <BenefitListItem>Build diversified investment portfolio</BenefitListItem>
              <BenefitListItem>Create passive income streams</BenefitListItem>
            </BenefitList>
          </BenefitCard>

          <BenefitCard>
            <BenefitTitle>Authentic Brand Alignment</BenefitTitle>
            <BenefitDescription>
              Partner only with brands that match your values and audience interests.
            </BenefitDescription>
            <BenefitList>
              <BenefitListItem>AI-powered brand matching</BenefitListItem>
              <BenefitListItem>Values and mission alignment</BenefitListItem>
              <BenefitListItem>Audience demographic matching</BenefitListItem>
              <BenefitListItem>Content style compatibility</BenefitListItem>
            </BenefitList>
          </BenefitCard>

          <BenefitCard>
            <BenefitTitle>Professional Support</BenefitTitle>
            <BenefitDescription>
              Get expert guidance throughout the entire partnership process.
            </BenefitDescription>
            <BenefitList>
              <BenefitListItem>Legal contract review and protection</BenefitListItem>
              <BenefitListItem>Equity valuation and negotiation support</BenefitListItem>
              <BenefitListItem>Tax optimization strategies</BenefitListItem>
              <BenefitListItem>Ongoing partnership management</BenefitListItem>
            </BenefitList>
          </BenefitCard>
        </BenefitsGrid>
      </BenefitsSection>

      <ProcessSection>
        <Typography variant="h2" style={{ marginBottom: spacing.lg }}>
          How It Works for Creators
        </Typography>
        <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.xl, maxWidth: '600px', margin: '0 auto' }}>
          Our streamlined process makes it easy to find, negotiate, and finalize equity partnerships with your ideal brands.
        </Typography>
        
        <ProcessGrid>
          <ProcessStep>
            <StepNumber>1</StepNumber>
            <StepTitle>Complete Your Profile</StepTitle>
            <StepDescription>
              Share your content style, audience demographics, values, and partnership preferences.
            </StepDescription>
          </ProcessStep>

          <ProcessStep>
            <StepNumber>2</StepNumber>
            <StepTitle>Get Matched with Brands</StepTitle>
            <StepDescription>
              Our AI algorithm connects you with brands that align with your values and audience.
            </StepDescription>
          </ProcessStep>

          <ProcessStep>
            <StepNumber>3</StepNumber>
            <StepTitle>Negotiate Terms</StepTitle>
            <StepDescription>
              Work with brands to define content requirements, equity percentage, and partnership scope.
            </StepDescription>
          </ProcessStep>

          <ProcessStep>
            <StepNumber>4</StepNumber>
            <StepTitle>Sign Legal Agreements</StepTitle>
            <StepDescription>
              Execute comprehensive contracts with legal protection and clear equity terms.
            </StepDescription>
          </ProcessStep>
        </ProcessGrid>
      </ProcessSection>

      <SuccessStoriesSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Creator Success Stories
        </Typography>
        
        <StoriesGrid>
          <StoryCard>
            <StoryQuote>
              "I went from making $5K per sponsored post to owning equity in 3 fast-growing startups. 
              My partnership with GreenTech alone is now worth $150K and growing."
            </StoryQuote>
            <StoryAuthor>Maria Rodriguez</StoryAuthor>
            <StoryStats>Sustainability Creator • 890K Followers • 3 Equity Partnerships</StoryStats>
          </StoryCard>

          <StoryCard>
            <StoryQuote>
              "Creator Market helped me transition from being just an influencer to becoming 
              an actual business partner. I'm now involved in product development and strategy."
            </StoryQuote>
            <StoryAuthor>James Kim</StoryAuthor>
            <StoryStats>Tech Reviewer • 1.2M Followers • 5 Equity Partnerships</StoryStats>
          </StoryCard>

          <StoryCard>
            <StoryQuote>
              "The platform's legal support was incredible. They helped me understand every 
              aspect of equity ownership and negotiate terms I never would have known to ask for."
            </StoryQuote>
            <StoryAuthor>Zoe Thompson</StoryAuthor>
            <StoryStats>Fitness Creator • 650K Followers • 2 Equity Partnerships</StoryStats>
          </StoryCard>
        </StoriesGrid>
      </SuccessStoriesSection>

      <CTASection>
        <Typography variant="h2" style={{ marginBottom: spacing.lg }}>
          Ready to Build Your Creator Empire?
        </Typography>
        <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.xl, maxWidth: '500px', margin: '0 auto' }}>
          Join thousands of creators who are building long-term wealth through strategic equity partnerships.
        </Typography>
        
        <CTAButton onClick={handleSignup}>
          Start Building Equity Today
        </CTAButton>
      </CTASection>
    </CreatorsContainer>
  );
};