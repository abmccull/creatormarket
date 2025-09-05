import React, { useState } from 'react';
import styled from 'styled-components';
import { Hero, FeatureCard, StatCard, TestimonialCard } from '../../components/marketing';
import { Button } from '../../components/atoms/Button/Button';
import { Typography } from '../../components/atoms/Typography/Typography';
import { colors } from '../../theme/colors';
import { theme } from '../../theme';

const PageContainer = styled.div`
  width: 100%;
`;

const Section = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const SectionContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const SectionHeader = styled.div`
  text-align: center;
  margin-bottom: ${theme.spacing['3xl']}px;
`;

const SectionTitle = styled.div`
  margin-bottom: ${theme.spacing.lg}px;
`;

const SectionSubtitle = styled.div`
  max-width: 600px;
  margin: 0 auto;
`;

const BenefitsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: ${theme.spacing.xl}px;
`;

const CreatorTypesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${theme.spacing.lg}px;
`;

const CreatorTypeCard = styled.div`
  padding: ${theme.spacing.xl}px;
  background: ${colors.background};
  border: 1px solid ${colors.border};
  border-radius: ${theme.borderRadius.lg}px;
  text-align: center;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
    border-color: ${colors.primary};
  }
`;

const CreatorIcon = styled.div`
  font-size: 48px;
  margin-bottom: ${theme.spacing.lg}px;
`;

const CalculatorSection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}05, ${colors.gradients.accent[0]}10);

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const CalculatorContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  background: ${colors.background};
  padding: ${theme.spacing['2xl']}px;
  border-radius: ${theme.borderRadius.lg}px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
`;

const CalculatorGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${theme.spacing['2xl']}px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: ${theme.spacing.xl}px;
  }
`;

const CalculatorInputs = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.lg}px;
`;

const CalculatorResults = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.lg}px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm}px;
`;

const Input = styled.input`
  padding: ${theme.spacing.md}px;
  border: 1px solid ${colors.border};
  border-radius: ${theme.borderRadius.base}px;
  font-size: ${theme.typography.body1.fontSize}px;
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${colors.primary};
  }
`;

const Select = styled.select`
  padding: ${theme.spacing.md}px;
  border: 1px solid ${colors.border};
  border-radius: ${theme.borderRadius.base}px;
  font-size: ${theme.typography.body1.fontSize}px;
  background: ${colors.background};
  transition: border-color 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${colors.primary};
  }
`;

const ResultCard = styled.div`
  padding: ${theme.spacing.lg}px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}10, ${colors.gradients.accent[0]}15);
  border-radius: ${theme.borderRadius.base}px;
  border: 1px solid ${colors.border};
`;

const ResultValue = styled.div`
  font-size: 24px;
  font-weight: bold;
  color: ${colors.primary};
  margin-bottom: ${theme.spacing.sm}px;
`;

const ResultLabel = styled.div`
  color: ${colors.textSecondary};
  font-size: ${theme.typography.body2.fontSize}px;
`;

const TestimonialsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: ${theme.spacing.xl}px;
`;

const CTASection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  text-align: center;
  background: ${colors.backgroundSecondary};

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const CTAContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

export const ForCreatorsPage: React.FC = () => {
  const [followers, setFollowers] = useState(100000);
  const [engagement, setEngagement] = useState(3.5);
  const [partnerships, setPartnerships] = useState(3);
  const [platform, setPlatform] = useState('youtube');

  const handleSignup = () => {
    window.location.href = '/auth/signup?type=creator';
  };

  // Calculate potential earnings
  const calculateEarnings = () => {
    const baseEquity = Math.min(followers / 10000 * 0.1, 2); // Max 2% equity
    const engagementMultiplier = engagement / 3; // 3% is good engagement
    const partnershipMultiplier = Math.min(partnerships / 5, 1); // Max at 5 partnerships
    
    const platformMultipliers = {
      youtube: 1.2,
      tiktok: 1.0,
      instagram: 1.1,
      twitch: 1.3,
      podcast: 1.4
    };

    const totalEquity = baseEquity * engagementMultiplier * partnershipMultiplier * platformMultipliers[platform];
    
    // Assume average company valuation of $10M and 3x growth over 2 years
    const avgValuation = 10000000;
    const currentValue = totalEquity * avgValuation / 100;
    const projectedValue = currentValue * 3;
    
    return {
      equity: totalEquity.toFixed(2),
      currentValue: Math.round(currentValue),
      projectedValue: Math.round(projectedValue),
      monthlyDividends: Math.round(currentValue * 0.02 / 12) // 2% annual dividend yield
    };
  };

  const earnings = calculateEarnings();

  const benefits = [
    {
      icon: '💰',
      title: 'Own a Piece of What You Promote',
      description: 'Instead of one-time payments, receive equity stakes that can appreciate significantly as companies grow and succeed.',
      variant: 'gradient' as const
    },
    {
      icon: '🤝',
      title: 'Authentic Partnership Alignment',
      description: 'When you own equity, your success is directly tied to the brand\'s success, creating genuine advocacy and better content.',
      variant: 'glass' as const
    },
    {
      icon: '📈',
      title: 'Portfolio Diversification',
      description: 'Build a diversified portfolio of equity stakes across multiple high-growth companies in different industries.',
      variant: 'default' as const
    },
    {
      icon: '🎯',
      title: 'Long-term Wealth Building',
      description: 'Transform short-term creator income into generational wealth through strategic equity partnerships.',
      variant: 'gradient' as const
    },
    {
      icon: '🔒',
      title: 'Professional Legal Support',
      description: 'All equity agreements are professionally drafted and managed through our legal partners and Carta integration.',
      variant: 'glass' as const
    },
    {
      icon: '📊',
      title: 'Performance Tracking',
      description: 'Monitor your equity portfolio value, dividend payments, and partnership performance in real-time.',
      variant: 'default' as const
    }
  ];

  const creatorTypes = [
    { icon: '📹', title: 'YouTubers', description: '10K+ subscribers' },
    { icon: '🎵', title: 'TikTokers', description: '50K+ followers' },
    { icon: '📸', title: 'Instagrammers', description: '25K+ followers' },
    { icon: '🎮', title: 'Twitch Streamers', description: '5K+ followers' },
    { icon: '🎙️', title: 'Podcasters', description: '1K+ monthly downloads' },
    { icon: '📝', title: 'Newsletter Writers', description: '5K+ subscribers' }
  ];

  const testimonials = [
    {
      quote: "I went from making $5K per sponsorship to owning equity worth $200K+ in just 18 months. The companies I partnered with have grown tremendously, and I'm getting quarterly dividends now.",
      author: {
        name: "Jessica Park",
        role: "Lifestyle YouTuber",
        company: "850K subscribers"
      },
      metrics: {
        label: "Portfolio Growth",
        value: "4,000%"
      },
      variant: 'featured' as const
    },
    {
      quote: "CreatorMarket helped me transition from feast-or-famine sponsorship income to steady dividend payments. I now have equity in 7 companies and my portfolio keeps growing.",
      author: {
        name: "Mike Chen",
        role: "Tech Reviewer",
        company: "1.2M YouTube subscribers"
      },
      metrics: {
        label: "Monthly Dividend Income",
        value: "$3,200"
      }
    },
    {
      quote: "The platform made it so easy to find brands that align with my values. Since I have equity, I genuinely care about promoting these products and my audience can tell the difference.",
      author: {
        name: "Emma Thompson",
        role: "Fitness Influencer",
        company: "400K Instagram followers"
      },
      metrics: {
        label: "Engagement Rate Improvement",
        value: "45%"
      }
    }
  ];

  return (
    <PageContainer>
      {/* Hero Section */}
      <Hero
        title="Own a Piece of What You Promote"
        subtitle="Transform your creator business from short-term sponsorships to long-term wealth. Partner with growing brands and receive equity stakes that can appreciate dramatically over time."
        primaryCTA={{
          text: "Start Building Your Portfolio",
          onClick: handleSignup
        }}
        secondaryCTA={{
          text: "Calculate Potential Earnings",
          onClick: () => document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' })
        }}
      />

      {/* Benefits Section */}
      <Section>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Why Creators Choose Equity Partnerships
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Discover the advantages of equity-based partnerships over traditional sponsorship deals.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <BenefitsGrid>
            {benefits.map((benefit, index) => (
              <FeatureCard key={index} {...benefit} />
            ))}
          </BenefitsGrid>
        </SectionContainer>
      </Section>

      {/* Creator Types Section */}
      <Section style={{ background: colors.backgroundSecondary }}>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Perfect for All Types of Creators
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Whether you're a YouTuber, TikToker, or podcaster, we have partnership opportunities that fit your audience and niche.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <CreatorTypesGrid>
            {creatorTypes.map((type, index) => (
              <CreatorTypeCard key={index}>
                <CreatorIcon>{type.icon}</CreatorIcon>
                <Typography variant="h5" color="text" style={{ marginBottom: theme.spacing.sm }}>
                  {type.title}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {type.description}
                </Typography>
              </CreatorTypeCard>
            ))}
          </CreatorTypesGrid>
        </SectionContainer>
      </Section>

      {/* Income Calculator Section */}
      <CalculatorSection id="calculator">
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Calculate Your Potential Earnings
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                See how much your creator portfolio could be worth based on your current audience and engagement.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <CalculatorContainer>
            <CalculatorGrid>
              <CalculatorInputs>
                <Typography variant="h4" color="text" style={{ marginBottom: theme.spacing.lg }}>
                  Your Creator Stats
                </Typography>

                <InputGroup>
                  <Typography variant="label" color="text">Platform</Typography>
                  <Select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                    <option value="youtube">YouTube</option>
                    <option value="tiktok">TikTok</option>
                    <option value="instagram">Instagram</option>
                    <option value="twitch">Twitch</option>
                    <option value="podcast">Podcast</option>
                  </Select>
                </InputGroup>

                <InputGroup>
                  <Typography variant="label" color="text">Followers/Subscribers</Typography>
                  <Input
                    type="number"
                    value={followers}
                    onChange={(e) => setFollowers(Number(e.target.value))}
                    placeholder="100000"
                  />
                </InputGroup>

                <InputGroup>
                  <Typography variant="label" color="text">Engagement Rate (%)</Typography>
                  <Input
                    type="number"
                    step="0.1"
                    value={engagement}
                    onChange={(e) => setEngagement(Number(e.target.value))}
                    placeholder="3.5"
                  />
                </InputGroup>

                <InputGroup>
                  <Typography variant="label" color="text">Desired Partnerships</Typography>
                  <Input
                    type="number"
                    value={partnerships}
                    onChange={(e) => setPartnerships(Number(e.target.value))}
                    placeholder="3"
                  />
                </InputGroup>
              </CalculatorInputs>

              <CalculatorResults>
                <Typography variant="h4" color="text" style={{ marginBottom: theme.spacing.lg }}>
                  Projected Portfolio Value
                </Typography>

                <ResultCard>
                  <ResultValue>{earnings.equity}%</ResultValue>
                  <ResultLabel>Average Equity Per Partnership</ResultLabel>
                </ResultCard>

                <ResultCard>
                  <ResultValue>${earnings.currentValue.toLocaleString()}</ResultValue>
                  <ResultLabel>Current Portfolio Value</ResultLabel>
                </ResultCard>

                <ResultCard>
                  <ResultValue>${earnings.projectedValue.toLocaleString()}</ResultValue>
                  <ResultLabel>Projected Value (2 Years)</ResultLabel>
                </ResultCard>

                <ResultCard>
                  <ResultValue>${earnings.monthlyDividends.toLocaleString()}</ResultValue>
                  <ResultLabel>Monthly Dividend Income</ResultLabel>
                </ResultCard>
              </CalculatorResults>
            </CalculatorGrid>

            <div style={{ marginTop: theme.spacing.xl, textAlign: 'center' }}>
              <Typography variant="body2" color="textLight" style={{ marginBottom: theme.spacing.lg }}>
                * Projections based on historical data and assume 3x company growth over 2 years. Actual results may vary.
              </Typography>
              <Button variant="primary" size="large" onClick={handleSignup}>
                Start Building Your Portfolio
              </Button>
            </div>
          </CalculatorContainer>
        </SectionContainer>
      </CalculatorSection>

      {/* Success Stories Section */}
      <Section>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Creator Success Stories
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                See how creators like you are building wealth through equity partnerships.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <TestimonialsGrid>
            {testimonials.map((testimonial, index) => (
              <TestimonialCard key={index} {...testimonial} />
            ))}
          </TestimonialsGrid>
        </SectionContainer>
      </Section>

      {/* CTA Section */}
      <CTASection>
        <CTAContainer>
          <Typography variant="h2" color="text" style={{ marginBottom: theme.spacing.lg }}>
            Ready to Transform Your Creator Business?
          </Typography>
          <Typography variant="body1" color="textSecondary" style={{ marginBottom: theme.spacing.xl }}>
            Join thousands of creators who are building long-term wealth through equity partnerships.
            Start your portfolio today and own a piece of the brands you promote.
          </Typography>
          <Button variant="primary" size="large" onClick={handleSignup}>
            Start Building Your Portfolio
          </Button>
        </CTAContainer>
      </CTASection>
    </PageContainer>
  );
};