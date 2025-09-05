import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, generatePageSchema, defaultPageMeta, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const HowItWorksContainer = styled.div`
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

const StepsSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
`;

const StepsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${spacing.xl};
  max-width: 1400px;
  margin: 0 auto;
`;

const StepCard = styled.div`
  padding: ${spacing.xl};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  text-align: center;
  position: relative;
`;

const StepNumber = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(45deg, #FFD700, #FFA500);
  color: ${colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  margin: 0 auto ${spacing.lg};
  box-shadow: 0 10px 30px rgba(255, 215, 0, 0.3);
`;

const StepTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: ${spacing.md};
  font-weight: 600;
  color: #FFD700;
`;

const StepDescription = styled.p`
  opacity: 0.9;
  line-height: 1.6;
  margin-bottom: ${spacing.lg};
`;

const StepDetails = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  text-align: left;
`;

const StepDetailItem = styled.li`
  padding: ${spacing.sm} 0;
  position: relative;
  padding-left: ${spacing.lg};
  opacity: 0.8;
  font-size: 0.9rem;

  &:before {
    content: "→";
    position: absolute;
    left: 0;
    color: #FFD700;
    font-weight: bold;
  }
`;

const ProcessFlowSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(0, 0, 0, 0.2);
`;

const FlowDiagram = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: ${spacing.lg};
`;

const FlowStep = styled.div`
  display: flex;
  align-items: center;
  gap: ${spacing.lg};
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);

  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
  }
`;

const FlowIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #FFD700;
  color: ${colors.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  flex-shrink: 0;
`;

const FlowContent = styled.div`
  flex: 1;
`;

const FlowTitle = styled.h4`
  font-size: 1.25rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
`;

const FlowDescription = styled.p`
  opacity: 0.9;
  line-height: 1.5;
  margin: 0;
`;

const LegalSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  text-align: center;
`;

const LegalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${spacing.lg};
  max-width: 1000px;
  margin: ${spacing.xl} auto 0;
`;

const LegalCard = styled.div`
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
`;

const LegalIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: ${spacing.md};
`;

const LegalTitle = styled.h4`
  font-size: 1.25rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
  color: #FFD700;
`;

const LegalDescription = styled.p`
  opacity: 0.9;
  line-height: 1.5;
  font-size: 0.95rem;
`;

const CTASection = styled.section`
  text-align: center;
  padding: ${spacing.xl} ${spacing.lg};
`;

const CTAButtons = styled.div`
  display: flex;
  gap: ${spacing.lg};
  justify-content: center;
  margin-top: ${spacing.xl};

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const CTAButton = styled(Button)<{ variant?: 'primary' | 'secondary' }>`
  padding: ${spacing.lg} ${spacing.xl};
  font-size: 1.1rem;
  min-width: 200px;
  background: ${props => props.variant === 'secondary' ? 'transparent' : '#FFD700'};
  color: ${props => props.variant === 'secondary' ? 'white' : colors.primary};
  border: 2px solid #FFD700;
  border-radius: 8px;
  font-weight: 600;

  &:hover {
    background: ${props => props.variant === 'secondary' ? '#FFD700' : 'transparent'};
    color: ${props => props.variant === 'secondary' ? colors.primary : 'white'};
  }
`;

export const HowItWorksScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta(defaultPageMeta.howItWorks);
    
    // Add structured data
    addStructuredData(generatePageSchema('article', {
      title: 'How Creator Equity Partnerships Work',
      description: 'Step-by-step guide to creator equity partnerships process'
    }));
    
    // Track page view
    trackPageView('/how-it-works', 'How Creator Equity Partnerships Work | 5 Simple Steps');
  }, []);

  const handleCreatorSignup = () => {
    navigate('/auth/signup?type=creator');
  };

  const handleBrandSignup = () => {
    navigate('/auth/signup?type=brand');
  };

  return (
    <HowItWorksContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={() => navigate('/')} variant="outline">
          Back to Home
        </Button>
      </Header>

      <HeroSection>
        <HeroTitle>How Creator Equity Partnerships Work</HeroTitle>
        <HeroSubtitle>
          Our simple 5-step process connects creators and brands for authentic, 
          long-term equity partnerships that benefit everyone involved.
        </HeroSubtitle>
      </HeroSection>

      <StepsSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          The Creator Equity Process
        </Typography>
        
        <StepsGrid>
          <StepCard>
            <StepNumber>1</StepNumber>
            <StepTitle>Profile Creation & Verification</StepTitle>
            <StepDescription>
              Both creators and brands complete detailed profiles showcasing their values, 
              audience, and partnership goals.
            </StepDescription>
            <StepDetails>
              <StepDetailItem>Complete comprehensive profile</StepDetailItem>
              <StepDetailItem>Verify social media accounts</StepDetailItem>
              <StepDetailItem>Set partnership preferences</StepDetailItem>
              <StepDetailItem>Upload portfolio/brand materials</StepDetailItem>
            </StepDetails>
          </StepCard>

          <StepCard>
            <StepNumber>2</StepNumber>
            <StepTitle>AI-Powered Matching</StepTitle>
            <StepDescription>
              Our advanced algorithm analyzes values, audience demographics, content style, 
              and brand mission to find perfect matches.
            </StepDescription>
            <StepDetails>
              <StepDetailItem>Values alignment analysis</StepDetailItem>
              <StepDetailItem>Audience demographic matching</StepDetailItem>
              <StepDetailItem>Content style compatibility</StepDetailItem>
              <StepDetailItem>Partnership goal alignment</StepDetailItem>
            </StepDetails>
          </StepCard>

          <StepCard>
            <StepNumber>3</StepNumber>
            <StepTitle>Partnership Negotiation</StepTitle>
            <StepDescription>
              Matched parties engage in structured negotiations with platform support 
              to define partnership terms and expectations.
            </StepDescription>
            <StepDetails>
              <StepDetailItem>Initial interest confirmation</StepDetailItem>
              <StepDetailItem>Video call introductions</StepDetailItem>
              <StepDetailItem>Term sheet negotiations</StepDetailItem>
              <StepDetailItem>Content requirements planning</StepDetailItem>
            </StepDetails>
          </StepCard>

          <StepCard>
            <StepNumber>4</StepNumber>
            <StepTitle>Legal Agreement Execution</StepTitle>
            <StepDescription>
              Comprehensive legal contracts are created, reviewed, and executed with 
              full protection for both parties.
            </StepDescription>
            <StepDetails>
              <StepDetailItem>Contract generation and review</StepDetailItem>
              <StepDetailItem>Legal counsel consultation</StepDetailItem>
              <StepDetailItem>Digital signature process</StepDetailItem>
              <StepDetailItem>Equity documentation filing</StepDetailItem>
            </StepDetails>
          </StepCard>

          <StepCard>
            <StepNumber>5</StepNumber>
            <StepTitle>Partnership Management</StepTitle>
            <StepDescription>
              Ongoing support for content creation, performance tracking, and 
              relationship management throughout the partnership.
            </StepDescription>
            <StepDetails>
              <StepDetailItem>Content calendar planning</StepDetailItem>
              <StepDetailItem>Performance analytics tracking</StepDetailItem>
              <StepDetailItem>Regular check-ins and support</StepDetailItem>
              <StepDetailItem>Equity value updates</StepDetailItem>
            </StepDetails>
          </StepCard>
        </StepsGrid>
      </StepsSection>

      <ProcessFlowSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Partnership Timeline
        </Typography>
        
        <FlowDiagram>
          <FlowStep>
            <FlowIcon>📝</FlowIcon>
            <FlowContent>
              <FlowTitle>Week 1: Onboarding</FlowTitle>
              <FlowDescription>
                Complete profiles, undergo verification, and set partnership preferences. 
                Our team provides personalized onboarding support.
              </FlowDescription>
            </FlowContent>
          </FlowStep>

          <FlowStep>
            <FlowIcon>🤖</FlowIcon>
            <FlowContent>
              <FlowTitle>Week 2: Matching</FlowTitle>
              <FlowDescription>
                AI algorithm analyzes your profile and suggests highly compatible matches. 
                Review potential partners and express interest.
              </FlowDescription>
            </FlowContent>
          </FlowStep>

          <FlowStep>
            <FlowIcon>💬</FlowIcon>
            <FlowContent>
              <FlowTitle>Week 3-4: Negotiations</FlowTitle>
              <FlowDescription>
                Engage with matched partners through our platform. Discuss terms, 
                content requirements, and partnership scope with expert guidance.
              </FlowDescription>
            </FlowContent>
          </FlowStep>

          <FlowStep>
            <FlowIcon>⚖️</FlowIcon>
            <FlowContent>
              <FlowTitle>Week 5-6: Legal Process</FlowTitle>
              <FlowDescription>
                Finalize partnership agreements with comprehensive legal review. 
                Execute contracts and complete equity documentation.
              </FlowDescription>
            </FlowContent>
          </FlowStep>

          <FlowStep>
            <FlowIcon>🚀</FlowIcon>
            <FlowContent>
              <FlowTitle>Week 7+: Partnership Launch</FlowTitle>
              <FlowDescription>
                Begin content creation and partnership activities. Ongoing support 
                for performance tracking and relationship management.
              </FlowDescription>
            </FlowContent>
          </FlowStep>
        </FlowDiagram>
      </ProcessFlowSection>

      <LegalSection>
        <Typography variant="h2" style={{ marginBottom: spacing.lg }}>
          Legal Protection & Compliance
        </Typography>
        <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.xl, maxWidth: '800px', margin: '0 auto' }}>
          Every partnership is protected by comprehensive legal agreements created by our team of 
          experienced lawyers specializing in creator economy and equity transactions.
        </Typography>
        
        <LegalGrid>
          <LegalCard>
            <LegalIcon>📋</LegalIcon>
            <LegalTitle>Contract Templates</LegalTitle>
            <LegalDescription>
              Pre-vetted contract templates covering all aspects of creator-brand equity partnerships.
            </LegalDescription>
          </LegalCard>

          <LegalCard>
            <LegalIcon>🔒</LegalIcon>
            <LegalTitle>IP Protection</LegalTitle>
            <LegalDescription>
              Clear intellectual property rights and usage guidelines for both parties.
            </LegalDescription>
          </LegalCard>

          <LegalCard>
            <LegalIcon>💼</LegalIcon>
            <LegalTitle>Equity Management</LegalTitle>
            <LegalDescription>
              Professional equity documentation and cap table management services.
            </LegalDescription>
          </LegalCard>

          <LegalCard>
            <LegalIcon>🏛️</LegalIcon>
            <LegalTitle>Compliance</LegalTitle>
            <LegalDescription>
              Full regulatory compliance including SEC requirements and tax implications.
            </LegalDescription>
          </LegalCard>
        </LegalGrid>
      </LegalSection>

      <CTASection>
        <Typography variant="h2" style={{ marginBottom: spacing.lg }}>
          Ready to Start Your Equity Journey?
        </Typography>
        <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.xl, maxWidth: '600px', margin: '0 auto' }}>
          Join thousands of creators and brands who are building authentic, long-term partnerships 
          through our platform. Start your journey today.
        </Typography>
        
        <CTAButtons>
          <CTAButton onClick={handleCreatorSignup}>
            Join as Creator
          </CTAButton>
          <CTAButton variant="secondary" onClick={handleBrandSignup}>
            Join as Brand
          </CTAButton>
        </CTAButtons>
      </CTASection>
    </HowItWorksContainer>
  );
};