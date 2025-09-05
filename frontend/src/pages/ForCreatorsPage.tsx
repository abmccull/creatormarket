import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme/colors';
import { Button } from '../components/atoms';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem 0;
`;

const Header = styled.header`
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  
  @media (max-width: 768px) {
    padding: 1rem;
  }
`;

const Logo = styled.h1`
  font-size: 1.8rem;
  font-weight: bold;
  color: white;
  margin: 0;
  cursor: pointer;
`;

const BackButton = styled(Button)`
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-weight: 600;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const Content = styled.main`
  max-width: 1200px;
  margin: 6rem auto 0;
  padding: 2rem;
  
  @media (max-width: 768px) {
    padding: 1rem;
    margin-top: 5rem;
  }
`;

const HeroSection = styled.section`
  text-align: center;
  margin-bottom: 4rem;
`;

const PageTitle = styled.h1`
  font-size: 3rem;
  font-weight: bold;
  color: white;
  margin-bottom: 1rem;
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  margin-bottom: 4rem;
`;

const StatCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
`;

const BenefitsSection = styled.section`
  margin-bottom: 4rem;
`;

const SectionTitle = styled.h2`
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  text-align: center;
  margin-bottom: 3rem;
`;

const BenefitsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
`;

const BenefitCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 2rem;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-5px);
    background: rgba(255, 255, 255, 0.15);
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  }
`;

const BenefitIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const BenefitTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  margin-bottom: 1rem;
`;

const BenefitDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  margin-bottom: 1rem;
`;

const BenefitFeatures = styled.ul`
  list-style: none;
  padding: 0;
`;

const BenefitFeature = styled.li`
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 0.5rem;
  padding-left: 1rem;
  position: relative;
  
  &:before {
    content: '✓';
    position: absolute;
    left: 0;
    color: #4ade80;
    font-weight: bold;
  }
`;

const TestimonialsSection = styled.section`
  margin-bottom: 4rem;
`;

const TestimonialsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const TestimonialCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 2rem;
`;

const TestimonialQuote = styled.p`
  color: rgba(255, 255, 255, 0.9);
  font-style: italic;
  line-height: 1.6;
  margin-bottom: 1rem;
  font-size: 1.1rem;
`;

const TestimonialAuthor = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const AuthorAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
`;

const AuthorInfo = styled.div``;

const AuthorName = styled.div`
  color: white;
  font-weight: bold;
  margin-bottom: 0.25rem;
`;

const AuthorHandle = styled.div`
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
`;

const CTASection = styled.section`
  background: rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 3rem;
  text-align: center;
`;

const CTATitle = styled.h2`
  font-size: 2rem;
  font-weight: bold;
  color: white;
  margin-bottom: 1rem;
`;

const CTADescription = styled.p`
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 2rem;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
`;

const CTAButton = styled(Button)`
  padding: 1rem 2rem;
  font-size: 1.1rem;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }
`;

export const ForCreatorsPage: React.FC = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/');
  };

  const handleGetStarted = () => {
    navigate('/auth/signup');
  };

  return (
    <Container>
      <Header>
        <Logo onClick={handleBack}>Creator Market</Logo>
        <BackButton onClick={handleBack}>← Back to Home</BackButton>
      </Header>

      <Content>
        <HeroSection>
          <PageTitle>Built for Creators</PageTitle>
          <Subtitle>
            Join the revolution in creator monetization. Build equity, not just income.
          </Subtitle>
          
          <StatsGrid>
            <StatCard>
              <StatNumber>$2.1M</StatNumber>
              <StatLabel>Avg. Creator Lifetime Value</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>340%</StatNumber>
              <StatLabel>Higher Earnings vs Traditional</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>89%</StatNumber>
              <StatLabel>Creator Satisfaction Rate</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>6 Months</StatNumber>
              <StatLabel>Avg. Time to First Equity Deal</StatLabel>
            </StatCard>
          </StatsGrid>
        </HeroSection>

        <BenefitsSection>
          <SectionTitle>Why Creators Love Creator Market</SectionTitle>
          <BenefitsGrid>
            <BenefitCard>
              <BenefitIcon>💎</BenefitIcon>
              <BenefitTitle>Equity Over Sponsorships</BenefitTitle>
              <BenefitDescription>
                Stop selling yourself short with one-time payments. Build real wealth through equity partnerships that grow with the brands you help build.
              </BenefitDescription>
              <BenefitFeatures>
                <BenefitFeature>Equity stakes in partner brands</BenefitFeature>
                <BenefitFeature>Revenue sharing agreements</BenefitFeature>
                <BenefitFeature>Long-term wealth building</BenefitFeature>
              </BenefitFeatures>
            </BenefitCard>

            <BenefitCard>
              <BenefitIcon>🎯</BenefitIcon>
              <BenefitTitle>Perfect Brand Matches</BenefitTitle>
              <BenefitDescription>
                Our AI-powered matching ensures you only work with brands that align with your values and audience, creating authentic partnerships.
              </BenefitDescription>
              <BenefitFeatures>
                <BenefitFeature>Values-based matching</BenefitFeature>
                <BenefitFeature>Audience compatibility analysis</BenefitFeature>
                <BenefitFeature>Brand authenticity scoring</BenefitFeature>
              </BenefitFeatures>
            </BenefitCard>

            <BenefitCard>
              <BenefitIcon>📊</BenefitIcon>
              <BenefitTitle>Transparent Analytics</BenefitTitle>
              <BenefitDescription>
                Track your equity growth, partnership performance, and overall portfolio value in real-time with comprehensive analytics.
              </BenefitDescription>
              <BenefitFeatures>
                <BenefitFeature>Real-time equity valuations</BenefitFeature>
                <BenefitFeature>Performance metrics dashboard</BenefitFeature>
                <BenefitFeature>Portfolio diversification insights</BenefitFeature>
              </BenefitFeatures>
            </BenefitCard>

            <BenefitCard>
              <BenefitIcon>🛡️</BenefitIcon>
              <BenefitTitle>Legal Protection</BenefitTitle>
              <BenefitDescription>
                All partnerships are backed by legally binding contracts with built-in protections for creators' rights and interests.
              </BenefitDescription>
              <BenefitFeatures>
                <BenefitFeature>Standardized equity agreements</BenefitFeature>
                <BenefitFeature>Creator rights protection</BenefitFeature>
                <BenefitFeature>Dispute resolution support</BenefitFeature>
              </BenefitFeatures>
            </BenefitCard>

            <BenefitCard>
              <BenefitIcon>🚀</BenefitIcon>
              <BenefitTitle>Growth Acceleration</BenefitTitle>
              <BenefitDescription>
                Access exclusive brand partnerships, growth resources, and networking opportunities to accelerate your creator journey.
              </BenefitDescription>
              <BenefitFeatures>
                <BenefitFeature>Exclusive partnership opportunities</BenefitFeature>
                <BenefitFeature>Creator community network</BenefitFeature>
                <BenefitFeature>Business development resources</BenefitFeature>
              </BenefitFeatures>
            </BenefitCard>

            <BenefitCard>
              <BenefitIcon>💸</BenefitIcon>
              <BenefitTitle>Multiple Revenue Streams</BenefitTitle>
              <BenefitDescription>
                Diversify your income with equity dividends, performance bonuses, and traditional sponsorship fees all in one platform.
              </BenefitDescription>
              <BenefitFeatures>
                <BenefitFeature>Equity dividend payments</BenefitFeature>
                <BenefitFeature>Performance-based bonuses</BenefitFeature>
                <BenefitFeature>Traditional sponsorship options</BenefitFeature>
              </BenefitFeatures>
            </BenefitCard>
          </BenefitsGrid>
        </BenefitsSection>

        <TestimonialsSection>
          <SectionTitle>What Creators Are Saying</SectionTitle>
          <TestimonialsGrid>
            <TestimonialCard>
              <TestimonialQuote>
                "Creator Market changed my entire approach to partnerships. Instead of $5K one-time payments, 
                I now own equity in three brands that are worth over $200K. This is the future of creator monetization."
              </TestimonialQuote>
              <TestimonialAuthor>
                <AuthorAvatar>🎨</AuthorAvatar>
                <AuthorInfo>
                  <AuthorName>Sarah Chen</AuthorName>
                  <AuthorHandle>@sarahcreates • 890K followers</AuthorHandle>
                </AuthorInfo>
              </TestimonialAuthor>
            </TestimonialCard>

            <TestimonialCard>
              <TestimonialQuote>
                "The swipe interface makes finding authentic brand partners so easy. I've built partnerships 
                with companies I genuinely love, and now I'm invested in their success just as much as my own."
              </TestimonialQuote>
              <TestimonialAuthor>
                <AuthorAvatar>📷</AuthorAvatar>
                <AuthorInfo>
                  <AuthorName>Marcus Johnson</AuthorName>
                  <AuthorHandle>@marcusshots • 1.2M followers</AuthorHandle>
                </AuthorInfo>
              </TestimonialAuthor>
            </TestimonialCard>

            <TestimonialCard>
              <TestimonialQuote>
                "As a micro-influencer, I never thought I'd have access to equity deals. Creator Market 
                opened doors I didn't know existed. My portfolio is now worth more than my day job salary."
              </TestimonialQuote>
              <TestimonialAuthor>
                <AuthorAvatar>🍳</AuthorAvatar>
                <AuthorInfo>
                  <AuthorName>Elena Rodriguez</AuthorName>
                  <AuthorHandle>@elenacooks • 150K followers</AuthorHandle>
                </AuthorInfo>
              </TestimonialAuthor>
            </TestimonialCard>
          </TestimonialsGrid>
        </TestimonialsSection>

        <CTASection>
          <CTATitle>Ready to Build Your Equity Portfolio?</CTATitle>
          <CTADescription>
            Join thousands of creators who are already transforming their influence into ownership. 
            Start building generational wealth today.
          </CTADescription>
          <CTAButton onClick={handleGetStarted}>
            Start Your Creator Journey
          </CTAButton>
        </CTASection>
      </Content>
    </Container>
  );
};