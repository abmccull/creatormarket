import React from 'react';
import styled from 'styled-components';
import { Hero, FeatureCard, StatCard, TestimonialCard, FAQ } from '../../components/marketing';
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

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${theme.spacing.xl}px;
  margin-bottom: ${theme.spacing['2xl']}px;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${theme.spacing.xl}px;
`;

const TestimonialsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: ${theme.spacing.xl}px;
`;

const CTASection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}10, ${colors.gradients.accent[0]}15);
  text-align: center;

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const CTAContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const CTAButtons = styled.div`
  display: flex;
  gap: ${theme.spacing.lg}px;
  justify-content: center;
  margin-top: ${theme.spacing.xl}px;

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: center;
  }
`;

const HeroStats = styled.div`
  display: flex;
  justify-content: center;
  gap: ${theme.spacing['2xl']}px;
  margin-top: ${theme.spacing.xl}px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: ${theme.spacing.lg}px;
  }
`;

const HeroStat = styled.div`
  text-align: center;
`;

const HeroStatValue = styled.div`
  font-size: 32px;
  font-weight: bold;
  color: ${colors.primary};
  margin-bottom: 4px;
`;

const HeroStatLabel = styled.div`
  font-size: 14px;
  color: ${colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 1px;
`;

export const LandingPage: React.FC = () => {
  const handleCreatorSignup = () => {
    window.location.href = '/auth/signup?type=creator';
  };

  const handleBrandSignup = () => {
    window.location.href = '/auth/signup?type=brand';
  };

  const features = [
    {
      icon: '🤝',
      title: 'Smart Matching',
      description: 'Our AI-powered algorithm matches creators with brands based on audience alignment, values, and growth potential.',
      variant: 'glass' as const
    },
    {
      icon: '📈',
      title: 'Equity Management',
      description: 'Seamlessly manage equity stakes, track valuations, and receive dividends through our integrated platform.',
      variant: 'gradient' as const
    },
    {
      icon: '🔒',
      title: 'Secure Agreements',
      description: 'Legal contracts and equity documentation handled by our partners at Carta, DocuSign, and top law firms.',
      variant: 'default' as const
    },
    {
      icon: '📊',
      title: 'Performance Analytics',
      description: 'Track partnership performance, ROI metrics, and portfolio growth with comprehensive analytics.',
      variant: 'glass' as const
    },
    {
      icon: '💰',
      title: 'Payment Processing',
      description: 'Automated dividend distributions, equity vest tracking, and transparent financial reporting.',
      variant: 'gradient' as const
    },
    {
      icon: '🎯',
      title: 'Campaign Tools',
      description: 'Built-in content creation tools, scheduling, and performance tracking for effective campaigns.',
      variant: 'default' as const
    }
  ];

  const testimonials = [
    {
      quote: "CreatorMarket transformed my sponsorship strategy. Instead of one-off payments, I now own equity in 5 amazing startups that are growing rapidly. My portfolio is worth 10x what I made from traditional sponsorships.",
      author: {
        name: "Sarah Chen",
        role: "YouTube Creator",
        company: "1.2M Subscribers"
      },
      metrics: {
        label: "Portfolio Value Growth",
        value: "847%"
      },
      variant: 'featured' as const
    },
    {
      quote: "We found our perfect creator partners through CreatorMarket. They're not just promoting our product - they're invested in our success. Our CAC dropped by 60% and retention improved dramatically.",
      author: {
        name: "Marcus Rodriguez",
        role: "CMO",
        company: "FitTech Startup"
      },
      metrics: {
        label: "Customer Acquisition Cost Reduction",
        value: "60%"
      }
    },
    {
      quote: "The platform makes equity partnerships so simple. Legal docs, equity tracking, payments - everything is automated. I can focus on creating great content while building long-term wealth.",
      author: {
        name: "Alex Thompson",
        role: "TikTok Creator",
        company: "800K Followers"
      },
      metrics: {
        label: "Time Saved on Admin",
        value: "15hrs/week"
      }
    }
  ];

  const faqItems = [
    {
      question: "How does equity-based creator partnerships work?",
      answer: "Instead of traditional sponsorship payments, creators receive equity stakes in the brands they promote. This aligns incentives - creators are motivated to drive long-term success since they benefit from the company's growth through dividends and potential equity appreciation."
    },
    {
      question: "What types of creators and brands work best together?",
      answer: "We focus on creators with engaged audiences (10K+ followers) and growth-stage companies (pre-Series A to Series B). The best partnerships happen when there's strong audience-product fit and shared values between creator and brand."
    },
    {
      question: "How is equity valuation and tracking handled?",
      answer: "We partner with Carta for professional equity management. All equity grants are properly documented, tracked, and managed through their platform. Valuations are determined through professional 409A assessments or recent funding rounds."
    },
    {
      question: "What legal protections are in place?",
      answer: "All partnerships include comprehensive legal agreements covering equity terms, content requirements, and performance metrics. We work with top-tier law firms and use DocuSign for secure contract execution."
    },
    {
      question: "How long do these partnerships typically last?",
      answer: "Partnerships are typically 12-24 months with performance milestones. Equity vesting schedules are customized but often include cliff periods and gradual vesting to ensure long-term commitment from both parties."
    },
    {
      question: "What happens if a company fails or succeeds big?",
      answer: "Like any equity investment, there are risks and rewards. Failed companies result in worthless equity, but successful ones can generate significant returns. We recommend diversifying across multiple partnerships to manage risk."
    }
  ];

  return (
    <PageContainer>
      {/* Hero Section */}
      <Hero
        title="Turn One-Off Sponsorships Into Long-Term Wealth"
        subtitle="Join the future of creator partnerships. Own equity in the brands you promote and build generational wealth through aligned incentives and long-term growth."
        primaryCTA={{
          text: "I'm a Creator",
          onClick: handleCreatorSignup
        }}
        secondaryCTA={{
          text: "I'm a Brand",
          onClick: handleBrandSignup
        }}
      >
        <HeroStats>
          <HeroStat>
            <HeroStatValue>$2.1B</HeroStatValue>
            <HeroStatLabel>Equity Distributed</HeroStatLabel>
          </HeroStat>
          <HeroStat>
            <HeroStatValue>1,200+</HeroStatValue>
            <HeroStatLabel>Active Partnerships</HeroStatLabel>
          </HeroStat>
          <HeroStat>
            <HeroStatValue>247%</HeroStatValue>
            <HeroStatLabel>Avg. Portfolio Growth</HeroStatLabel>
          </HeroStat>
        </HeroStats>
      </Hero>

      {/* Statistics Section */}
      <Section style={{ background: colors.backgroundSecondary }}>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Trusted by Leading Creators and Brands
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Join thousands of creators and hundreds of brands who are building the future of partnerships together.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <StatsGrid>
            <StatCard
              value="2,847"
              label="Verified Creators"
              suffix="+"
              description="Across YouTube, TikTok, Instagram, and more"
              variant="primary"
            />
            <StatCard
              value="485"
              label="Partner Brands"
              suffix="+"
              description="From startups to unicorns"
              variant="accent"
            />
            <StatCard
              value="$127M"
              label="Creator Portfolio Value"
              description="Current market value of all creator equity"
            />
            <StatCard
              value="94%"
              label="Partnership Success Rate"
              description="Partnerships meeting performance goals"
            />
          </StatsGrid>
        </SectionContainer>
      </Section>

      {/* Features Section */}
      <Section>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Everything You Need for Successful Partnerships
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                From discovery to ongoing management, our platform handles every aspect of equity-based creator partnerships.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <FeaturesGrid>
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </FeaturesGrid>
        </SectionContainer>
      </Section>

      {/* Testimonials Section */}
      <Section style={{ background: colors.backgroundSecondary }}>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Success Stories from Our Community
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                See how creators and brands are building wealth and driving growth through equity partnerships.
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

      {/* FAQ Section */}
      <Section>
        <SectionContainer>
          <FAQ items={faqItems} />
        </SectionContainer>
      </Section>

      {/* CTA Section */}
      <CTASection>
        <CTAContainer>
          <Typography variant="h2" color="text" style={{ marginBottom: theme.spacing.lg }}>
            Ready to Build Your Partnership Portfolio?
          </Typography>
          <Typography variant="body1" color="textSecondary" style={{ marginBottom: theme.spacing.xl }}>
            Join thousands of creators and brands who are already building wealth through equity partnerships.
            Get started today and transform your creator economy strategy.
          </Typography>
          <CTAButtons>
            <Button
              variant="primary"
              size="large"
              onClick={handleCreatorSignup}
            >
              Start as Creator
            </Button>
            <Button
              variant="outline"
              size="large"
              onClick={handleBrandSignup}
            >
              Start as Brand
            </Button>
          </CTAButtons>
        </CTAContainer>
      </CTASection>
    </PageContainer>
  );
};