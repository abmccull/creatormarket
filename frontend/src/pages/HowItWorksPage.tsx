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

const PageTitle = styled.h1`
  font-size: 3rem;
  font-weight: bold;
  color: white;
  text-align: center;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.9);
  text-align: center;
  margin-bottom: 4rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`;

const StepsContainer = styled.div`
  display: grid;
  gap: 3rem;
  margin-bottom: 4rem;
`;

const StepCard = styled.div<{ reverse?: boolean }>`
  display: grid;
  grid-template-columns: ${props => props.reverse ? '1fr 300px' : '300px 1fr'};
  gap: 3rem;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 3rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 2rem;
    padding: 2rem;
    text-align: center;
  }
`;

const StepNumber = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  margin-bottom: 1rem;
`;

const StepContent = styled.div``;

const StepTitle = styled.h3`
  font-size: 1.8rem;
  font-weight: bold;
  color: white;
  margin-bottom: 1rem;
`;

const StepDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  font-size: 1.1rem;
`;

const StepVisual = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  font-size: 4rem;
  color: white;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const BenefitsSection = styled.section`
  background: rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 3rem;
  margin-bottom: 3rem;
`;

const BenefitsTitle = styled.h2`
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  text-align: center;
  margin-bottom: 2rem;
`;

const BenefitsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
`;

const BenefitCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
`;

const BenefitIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: 1rem;
`;

const BenefitTitle = styled.h4`
  font-size: 1.2rem;
  font-weight: bold;
  color: white;
  margin-bottom: 0.5rem;
`;

const BenefitDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  line-height: 1.5;
`;

const CTASection = styled.section`
  text-align: center;
  padding: 3rem 0;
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

export const HowItWorksPage: React.FC = () => {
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
        <PageTitle>How Creator Market Works</PageTitle>
        <Subtitle>
          Transform your influence into ownership with our revolutionary equity partnership platform
        </Subtitle>

        <StepsContainer>
          <StepCard>
            <div>
              <StepNumber>1</StepNumber>
              <StepContent>
                <StepTitle>Create Your Profile</StepTitle>
                <StepDescription>
                  Join Creator Market by setting up your comprehensive creator profile. 
                  Connect your social media accounts, showcase your content style, and 
                  define your brand values to attract the perfect brand partners.
                </StepDescription>
              </StepContent>
            </div>
            <StepVisual>👤</StepVisual>
          </StepCard>

          <StepCard reverse>
            <StepVisual>💕</StepVisual>
            <div>
              <StepNumber>2</StepNumber>
              <StepContent>
                <StepTitle>Swipe & Match</StepTitle>
                <StepDescription>
                  Use our intuitive swipe interface to discover brands that align with 
                  your values and audience. When both you and a brand swipe right, 
                  it's a match! Our AI ensures high compatibility for successful partnerships.
                </StepDescription>
              </StepContent>
            </div>
          </StepCard>

          <StepCard>
            <div>
              <StepNumber>3</StepNumber>
              <StepContent>
                <StepTitle>Negotiate Equity Deals</StepTitle>
                <StepDescription>
                  Go beyond traditional sponsorships. Negotiate equity stakes, revenue 
                  sharing, and long-term partnership terms that grow with the brand's 
                  success. Build wealth, not just income.
                </StepDescription>
              </StepContent>
            </div>
            <StepVisual>🤝</StepVisual>
          </StepCard>

          <StepCard reverse>
            <StepVisual>📈</StepVisual>
            <div>
              <StepNumber>4</StepNumber>
              <StepContent>
                <StepTitle>Build & Earn Together</StepTitle>
                <StepDescription>
                  Execute your partnership and watch your equity grow as you help 
                  build the brand. Track performance, receive payouts, and participate 
                  in the brand's long-term success story.
                </StepDescription>
              </StepContent>
            </div>
          </StepCard>
        </StepsContainer>

        <BenefitsSection>
          <BenefitsTitle>Why Choose Equity Partnerships?</BenefitsTitle>
          <BenefitsGrid>
            <BenefitCard>
              <BenefitIcon>💰</BenefitIcon>
              <BenefitTitle>Long-term Wealth</BenefitTitle>
              <BenefitDescription>
                Build generational wealth through equity stakes instead of one-time payments
              </BenefitDescription>
            </BenefitCard>
            
            <BenefitCard>
              <BenefitIcon>🎯</BenefitIcon>
              <BenefitTitle>Authentic Partnerships</BenefitTitle>
              <BenefitDescription>
                Work with brands you truly believe in and have a vested interest in their success
              </BenefitDescription>
            </BenefitCard>
            
            <BenefitCard>
              <BenefitIcon>📊</BenefitIcon>
              <BenefitTitle>Passive Income</BenefitTitle>
              <BenefitDescription>
                Earn ongoing revenue as your partner brands grow and succeed in the market
              </BenefitDescription>
            </BenefitCard>
            
            <BenefitCard>
              <BenefitIcon>🏆</BenefitIcon>
              <BenefitTitle>Strategic Influence</BenefitTitle>
              <BenefitDescription>
                Have a real voice in brand decisions and product development as an equity partner
              </BenefitDescription>
            </BenefitCard>
          </BenefitsGrid>
        </BenefitsSection>

        <CTASection>
          <CTATitle>Ready to Start Building Equity?</CTATitle>
          <CTADescription>
            Join thousands of creators who are already building wealth through strategic brand partnerships
          </CTADescription>
          <CTAButton onClick={handleGetStarted}>
            Get Started Today
          </CTAButton>
        </CTASection>
      </Content>
    </Container>
  );
};