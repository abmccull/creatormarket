import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, generatePageSchema, defaultPageMeta, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const BrandsContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #764ba2 0%, #f093fb 100%);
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

const BenefitIcon = styled.div`
  font-size: 3rem;
  margin-bottom: ${spacing.md};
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

const ComparisonSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  text-align: center;
`;

const ComparisonTable = styled.div`
  max-width: 1000px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  overflow: hidden;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  background: rgba(0, 0, 0, 0.2);
  font-weight: 600;
  font-size: 1.1rem;
`;

const TableHeaderCell = styled.div`
  padding: ${spacing.lg};
  border-right: 1px solid rgba(255, 255, 255, 0.2);

  &:last-child {
    border-right: none;
  }
`;

const TableRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  &:last-child {
    border-bottom: none;
  }
`;

const TableCell = styled.div`
  padding: ${spacing.md} ${spacing.lg};
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;

  &:last-child {
    border-right: none;
  }
`;

const SuccessMetrics = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(0, 0, 0, 0.2);
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${spacing.lg};
  max-width: 1000px;
  margin: 0 auto;
`;

const MetricCard = styled.div`
  text-align: center;
  padding: ${spacing.lg};
`;

const MetricNumber = styled.div`
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: ${spacing.sm};
  color: #FFD700;
`;

const MetricLabel = styled.div`
  opacity: 0.9;
  font-size: 1.1rem;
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

export const ForBrandsScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta(defaultPageMeta.forBrands);
    
    // Add structured data
    addStructuredData(generatePageSchema('service', {
      title: 'Brand Creator Partnerships',
      description: 'Cost-effective influencer marketing through creator equity partnerships'
    }));
    
    // Track page view
    trackPageView('/for-brands', 'Find Aligned Creators | Cost-Effective Influencer Marketing');
  }, []);

  const handleSignup = () => {
    navigate('/auth/signup?type=brand');
  };

  return (
    <BrandsContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={() => navigate('/')} variant="outline">
          Back to Home
        </Button>
      </Header>

      <HeroSection>
        <HeroTitle>Find Creators Who Truly Believe in Your Brand</HeroTitle>
        <HeroSubtitle>
          Move beyond transactional sponsorships. Partner with creators who are genuinely 
          aligned with your mission and willing to invest their reputation in your success.
        </HeroSubtitle>
      </HeroSection>

      <BenefitsSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Why Choose Creator Equity Partnerships?
        </Typography>
        
        <BenefitsGrid>
          <BenefitCard>
            <BenefitIcon>💰</BenefitIcon>
            <BenefitTitle>Cost-Effective Marketing</BenefitTitle>
            <BenefitDescription>
              Reduce upfront cash costs while gaining passionate brand advocates who share in your success.
            </BenefitDescription>
            <BenefitList>
              <BenefitListItem>Lower initial marketing spend</BenefitListItem>
              <BenefitListItem>Pay based on performance</BenefitListItem>
              <BenefitListItem>Shared risk and reward model</BenefitListItem>
              <BenefitListItem>Better ROI on marketing budget</BenefitListItem>
            </BenefitList>
          </BenefitCard>

          <BenefitCard>
            <BenefitIcon>🎯</BenefitIcon>
            <BenefitTitle>Authentic Brand Advocacy</BenefitTitle>
            <BenefitDescription>
              Work with creators who genuinely believe in your brand and products.
            </BenefitDescription>
            <BenefitList>
              <BenefitListItem>Values-aligned partnerships</BenefitListItem>
              <BenefitListItem>Genuine product enthusiasm</BenefitListItem>
              <BenefitListItem>Long-term brand relationships</BenefitListItem>
              <BenefitListItem>Higher audience trust and engagement</BenefitListItem>
            </BenefitList>
          </BenefitCard>

          <BenefitCard>
            <BenefitIcon>📈</BenefitIcon>
            <BenefitTitle>Long-Term Growth Partners</BenefitTitle>
            <BenefitDescription>
              Transform influencers into invested business partners who grow with your company.
            </BenefitDescription>
            <BenefitList>
              <BenefitListItem>Ongoing content creation</BenefitListItem>
              <BenefitListItem>Product feedback and insights</BenefitListItem>
              <BenefitListItem>Community building support</BenefitListItem>
              <BenefitListItem>Strategic business input</BenefitListItem>
            </BenefitList>
          </BenefitCard>
        </BenefitsGrid>
      </BenefitsSection>

      <ComparisonSection>
        <Typography variant="h2" style={{ marginBottom: spacing.xl }}>
          Traditional Sponsorship vs. Equity Partnerships
        </Typography>
        
        <ComparisonTable>
          <TableHeader>
            <TableHeaderCell>Aspect</TableHeaderCell>
            <TableHeaderCell>Traditional Sponsorship</TableHeaderCell>
            <TableHeaderCell>Equity Partnership</TableHeaderCell>
          </TableHeader>
          
          <TableRow>
            <TableCell><strong>Upfront Cost</strong></TableCell>
            <TableCell>$5K - $50K+ per post</TableCell>
            <TableCell>Equity stake (0.1% - 2%)</TableCell>
          </TableRow>
          
          <TableRow>
            <TableCell><strong>Creator Motivation</strong></TableCell>
            <TableCell>One-time payment</TableCell>
            <TableCell>Long-term success alignment</TableCell>
          </TableRow>
          
          <TableRow>
            <TableCell><strong>Content Quality</strong></TableCell>
            <TableCell>Variable, often generic</TableCell>
            <TableCell>High quality, authentic</TableCell>
          </TableRow>
          
          <TableRow>
            <TableCell><strong>Relationship Duration</strong></TableCell>
            <TableCell>Campaign-based</TableCell>
            <TableCell>Multi-year partnership</TableCell>
          </TableRow>
          
          <TableRow>
            <TableCell><strong>Business Impact</strong></TableCell>
            <TableCell>Short-term awareness</TableCell>
            <TableCell>Long-term growth</TableCell>
          </TableRow>
        </ComparisonTable>
      </ComparisonSection>

      <SuccessMetrics>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Partner Brand Results
        </Typography>
        
        <MetricsGrid>
          <MetricCard>
            <MetricNumber>40%</MetricNumber>
            <MetricLabel>Lower Marketing Costs</MetricLabel>
          </MetricCard>
          
          <MetricCard>
            <MetricNumber>3.2x</MetricNumber>
            <MetricLabel>Higher Engagement Rates</MetricLabel>
          </MetricCard>
          
          <MetricCard>
            <MetricNumber>85%</MetricNumber>
            <MetricLabel>Creator Retention Rate</MetricLabel>
          </MetricCard>
          
          <MetricCard>
            <MetricNumber>250%</MetricNumber>
            <MetricLabel>Average ROI Increase</MetricLabel>
          </MetricCard>
        </MetricsGrid>
      </SuccessMetrics>

      <CTASection>
        <Typography variant="h2" style={{ marginBottom: spacing.lg }}>
          Ready to Find Your Brand Advocates?
        </Typography>
        <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.xl, maxWidth: '500px', margin: '0 auto' }}>
          Join innovative brands that are building authentic, long-term partnerships with aligned creators.
        </Typography>
        
        <CTAButton onClick={handleSignup}>
          Find Your Creator Partners
        </CTAButton>
      </CTASection>
    </BrandsContainer>
  );
};