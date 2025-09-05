import React from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { colors } from '../theme/colors';
import { Button } from '../components/atoms';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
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

const ProblemsSection = styled.section`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 3rem;
  margin-bottom: 4rem;
`;

const SectionTitle = styled.h2`
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  text-align: center;
  margin-bottom: 3rem;
`;

const ProblemsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
`;

const ProblemCard = styled.div`
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 100, 100, 0.3);
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
`;

const ProblemIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: 1rem;
`;

const ProblemTitle = styled.h4`
  font-size: 1.2rem;
  font-weight: bold;
  color: white;
  margin-bottom: 0.5rem;
`;

const ProblemDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  line-height: 1.5;
`;

const SolutionsSection = styled.section`
  margin-bottom: 4rem;
`;

const SolutionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
`;

const SolutionCard = styled.div`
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

const SolutionIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const SolutionTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  margin-bottom: 1rem;
`;

const SolutionDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  margin-bottom: 1rem;
`;

const SolutionFeatures = styled.ul`
  list-style: none;
  padding: 0;
`;

const SolutionFeature = styled.li`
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

const ROISection = styled.section`
  background: rgba(0, 255, 0, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(100, 255, 100, 0.3);
  border-radius: 20px;
  padding: 3rem;
  margin-bottom: 4rem;
`;

const ROIGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
`;

const ROICard = styled.div`
  text-align: center;
`;

const ROINumber = styled.div`
  font-size: 3rem;
  font-weight: bold;
  color: #4ade80;
  margin-bottom: 0.5rem;
`;

const ROILabel = styled.div`
  color: rgba(255, 255, 255, 0.9);
  font-size: 1rem;
  font-weight: 500;
`;

const CaseStudiesSection = styled.section`
  margin-bottom: 4rem;
`;

const CaseStudiesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
`;

const CaseStudyCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 2rem;
`;

const CaseStudyBrand = styled.div`
  font-size: 1.2rem;
  font-weight: bold;
  color: white;
  margin-bottom: 0.5rem;
`;

const CaseStudyCategory = styled.div`
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  margin-bottom: 1rem;
`;

const CaseStudyResult = styled.p`
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
  margin-bottom: 1rem;
`;

const CaseStudyMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
`;

const MetricItem = styled.div`
  text-align: center;
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
`;

const MetricValue = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: #4ade80;
`;

const MetricLabel = styled.div`
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.8);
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

export const ForBrandsPage: React.FC = () => {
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
          <PageTitle>Scale Your Brand with Creator Equity</PageTitle>
          <Subtitle>
            Partner with creators who are invested in your success. Build authentic relationships that drive real growth.
          </Subtitle>
        </HeroSection>

        <ProblemsSection>
          <SectionTitle>Traditional Influencer Marketing Problems</SectionTitle>
          <ProblemsGrid>
            <ProblemCard>
              <ProblemIcon>💸</ProblemIcon>
              <ProblemTitle>High Upfront Costs</ProblemTitle>
              <ProblemDescription>
                Paying large fees with no guarantee of return on investment
              </ProblemDescription>
            </ProblemCard>
            
            <ProblemCard>
              <ProblemIcon>🎭</ProblemIcon>
              <ProblemTitle>Inauthentic Partnerships</ProblemTitle>
              <ProblemDescription>
                Creators promoting products they don't believe in for a quick paycheck
              </ProblemDescription>
            </ProblemCard>
            
            <ProblemCard>
              <ProblemIcon>📉</ProblemIcon>
              <ProblemTitle>Short-term Relationships</ProblemTitle>
              <ProblemDescription>
                One-time campaigns with no long-term brand advocacy or loyalty
              </ProblemDescription>
            </ProblemCard>
            
            <ProblemCard>
              <ProblemIcon>🔍</ProblemIcon>
              <ProblemTitle>Poor Tracking</ProblemTitle>
              <ProblemDescription>
                Difficulty measuring true impact and ROI of influencer campaigns
              </ProblemDescription>
            </ProblemCard>
          </ProblemsGrid>
        </ProblemsSection>

        <SolutionsSection>
          <SectionTitle>The Creator Market Solution</SectionTitle>
          <SolutionsGrid>
            <SolutionCard>
              <SolutionIcon>🤝</SolutionIcon>
              <SolutionTitle>Aligned Incentives</SolutionTitle>
              <SolutionDescription>
                When creators have equity in your brand, their success depends on your success. This creates authentic, long-term partnerships.
              </SolutionDescription>
              <SolutionFeatures>
                <SolutionFeature>Equity-based partnerships</SolutionFeature>
                <SolutionFeature>Long-term brand advocacy</SolutionFeature>
                <SolutionFeature>Authentic product promotion</SolutionFeature>
              </SolutionFeatures>
            </SolutionCard>

            <SolutionCard>
              <SolutionIcon>🎯</SolutionIcon>
              <SolutionTitle>Perfect Creator Matching</SolutionTitle>
              <SolutionDescription>
                Our AI matches you with creators whose values, audience, and content style perfectly align with your brand identity.
              </SolutionDescription>
              <SolutionFeatures>
                <SolutionFeature>Values-based matching</SolutionFeature>
                <SolutionFeature>Audience compatibility analysis</SolutionFeature>
                <SolutionFeature>Content style alignment</SolutionFeature>
              </SolutionFeatures>
            </SolutionCard>

            <SolutionCard>
              <SolutionIcon>💰</SolutionIcon>
              <SolutionTitle>Cost-Effective Growth</SolutionTitle>
              <SolutionDescription>
                Pay with equity instead of cash upfront. Scale your marketing budget and only pay as your brand grows and succeeds.
              </SolutionDescription>
              <SolutionFeatures>
                <SolutionFeature>Equity-based compensation</SolutionFeature>
                <SolutionFeature>Performance-based payments</SolutionFeature>
                <SolutionFeature>Scalable marketing budget</SolutionFeature>
              </SolutionFeatures>
            </SolutionCard>

            <SolutionCard>
              <SolutionIcon>📊</SolutionIcon>
              <SolutionTitle>Comprehensive Analytics</SolutionTitle>
              <SolutionDescription>
                Track every aspect of your creator partnerships with detailed analytics, ROI measurements, and performance insights.
              </SolutionDescription>
              <SolutionFeatures>
                <SolutionFeature>Real-time performance tracking</SolutionFeature>
                <SolutionFeature>ROI measurement tools</SolutionFeature>
                <SolutionFeature>Creator engagement analytics</SolutionFeature>
              </SolutionFeatures>
            </SolutionCard>
          </SolutionsGrid>
        </SolutionsSection>

        <ROISection>
          <SectionTitle style={{ color: '#4ade80' }}>Proven Results</SectionTitle>
          <ROIGrid>
            <ROICard>
              <ROINumber>450%</ROINumber>
              <ROILabel>Average ROI Increase</ROILabel>
            </ROICard>
            <ROICard>
              <ROINumber>73%</ROINumber>
              <ROILabel>Lower Customer Acquisition Cost</ROILabel>
            </ROICard>
            <ROICard>
              <ROINumber>5.2x</ROINumber>
              <ROILabel>Higher Brand Engagement</ROILabel>
            </ROICard>
            <ROICard>
              <ROINumber>89%</ROINumber>
              <ROILabel>Creator Retention Rate</ROILabel>
            </ROICard>
          </ROIGrid>
        </ROISection>

        <CaseStudiesSection>
          <SectionTitle>Success Stories</SectionTitle>
          <CaseStudiesGrid>
            <CaseStudyCard>
              <CaseStudyBrand>EcoTech Startups</CaseStudyBrand>
              <CaseStudyCategory>Sustainable Technology</CaseStudyCategory>
              <CaseStudyResult>
                "Partnering with environmental creators through equity deals helped us grow from $100K to $2M ARR in 18 months. 
                Our creator partners are now our biggest advocates."
              </CaseStudyResult>
              <CaseStudyMetrics>
                <MetricItem>
                  <MetricValue>1,900%</MetricValue>
                  <MetricLabel>Revenue Growth</MetricLabel>
                </MetricItem>
                <MetricItem>
                  <MetricValue>15</MetricValue>
                  <MetricLabel>Creator Partners</MetricLabel>
                </MetricItem>
              </CaseStudyMetrics>
            </CaseStudyCard>

            <CaseStudyCard>
              <CaseStudyBrand>FitLife Nutrition</CaseStudyBrand>
              <CaseStudyCategory>Health & Wellness</CaseStudyCategory>
              <CaseStudyResult>
                "Creator Market connected us with fitness influencers who truly believe in our products. 
                Their equity partnerships drive authentic recommendations and sustainable growth."
              </CaseStudyResult>
              <CaseStudyMetrics>
                <MetricItem>
                  <MetricValue>340%</MetricValue>
                  <MetricLabel>Sales Increase</MetricLabel>
                </MetricItem>
                <MetricItem>
                  <MetricValue>28</MetricValue>
                  <MetricLabel>Creator Partners</MetricLabel>
                </MetricItem>
              </CaseStudyMetrics>
            </CaseStudyCard>

            <CaseStudyCard>
              <CaseStudyBrand>Urban Style Co</CaseStudyBrand>
              <CaseStudyCategory>Fashion & Lifestyle</CaseStudyCategory>
              <CaseStudyResult>
                "Working with fashion creators as equity partners transformed our brand. They're not just promoting us; 
                they're helping design our future collections."
              </CaseStudyResult>
              <CaseStudyMetrics>
                <MetricItem>
                  <MetricValue>520%</MetricValue>
                  <MetricLabel>Brand Awareness</MetricLabel>
                </MetricItem>
                <MetricItem>
                  <MetricValue>42</MetricValue>
                  <MetricLabel>Creator Partners</MetricLabel>
                </MetricItem>
              </CaseStudyMetrics>
            </CaseStudyCard>
          </CaseStudiesGrid>
        </CaseStudiesSection>

        <CTASection>
          <CTATitle>Ready to Transform Your Brand Growth?</CTATitle>
          <CTADescription>
            Join innovative brands that are building the future of creator partnerships. 
            Start finding your perfect creator matches today.
          </CTADescription>
          <CTAButton onClick={handleGetStarted}>
            Find Your Creator Partners
          </CTAButton>
        </CTASection>
      </Content>
    </Container>
  );
};