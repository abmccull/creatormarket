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

const ROISection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}05, ${colors.gradients.accent[0]}10);

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const ROIGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: ${theme.spacing.xl}px;
  margin-bottom: ${theme.spacing['2xl']}px;
`;

const ComparisonSection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  background: ${colors.backgroundSecondary};

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const ComparisonContainer = styled.div`
  max-width: 900px;
  margin: 0 auto;
`;

const ComparisonTable = styled.div`
  background: ${colors.background};
  border-radius: ${theme.borderRadius.lg}px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
`;

const ComparisonHeader = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  color: ${colors.textInverse};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ComparisonHeaderCell = styled.div`
  padding: ${theme.spacing.lg}px;
  text-align: center;
  font-weight: bold;

  @media (max-width: 768px) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    
    &:last-child {
      border-bottom: none;
    }
  }
`;

const ComparisonRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  border-bottom: 1px solid ${colors.border};

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ComparisonCell = styled.div<{ highlight?: boolean }>`
  padding: ${theme.spacing.lg}px;
  text-align: center;
  background: ${({ highlight }) => highlight ? colors.glass.accent : 'transparent'};
  
  @media (max-width: 768px) {
    border-bottom: 1px solid ${colors.border};
    text-align: left;
    
    &:last-child {
      border-bottom: none;
    }
  }
`;

const IdealForSection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const IdealForGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${theme.spacing.xl}px;
`;

const IdealForCard = styled.div`
  padding: ${theme.spacing.xl}px;
  background: ${colors.background};
  border: 2px solid ${colors.border};
  border-radius: ${theme.borderRadius.lg}px;
  text-align: center;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
    border-color: ${colors.primary};
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  }
`;

const IdealForIcon = styled.div`
  font-size: 48px;
  margin-bottom: ${theme.spacing.lg}px;
`;

const CaseStudiesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: ${theme.spacing.xl}px;
`;

const CTASection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  text-align: center;

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
`;

const CTAContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

export const ForBrandsPage: React.FC = () => {
  const handleSignup = () => {
    window.location.href = '/auth/signup?type=brand';
  };

  const benefits = [
    {
      icon: '📉',
      title: 'Lower Customer Acquisition Costs',
      description: 'Equity-aligned creators work harder to drive conversions since their success depends on your growth, reducing CAC by up to 60%.',
      variant: 'gradient' as const
    },
    {
      icon: '🎯',
      title: 'Authentic Brand Advocacy',
      description: 'When creators own equity, they become genuine advocates who naturally promote your brand beyond contracted content.',
      variant: 'glass' as const
    },
    {
      icon: '🤝',
      title: 'Long-term Partnership Commitment',
      description: 'Equity partnerships create lasting relationships, not one-off campaigns, ensuring consistent brand messaging.',
      variant: 'default' as const
    },
    {
      icon: '💰',
      title: 'Cost-Effective Distribution',
      description: 'Pay with equity instead of large upfront cash payments, preserving working capital for growth initiatives.',
      variant: 'gradient' as const
    },
    {
      icon: '📊',
      title: 'Performance-Driven Results',
      description: 'Equity-aligned creators focus on metrics that matter - conversions, retention, and long-term customer value.',
      variant: 'glass' as const
    },
    {
      icon: '🚀',
      title: 'Scalable Growth Strategy',
      description: 'Build a network of equity-holding creators who scale your marketing efforts as your company grows.',
      variant: 'default' as const
    }
  ];

  const idealFor = [
    {
      icon: '🚀',
      title: 'Early-Stage Startups',
      description: 'Pre-Series A companies with limited marketing budgets but high growth potential',
      features: ['Preserve cash flow', 'Build brand awareness', 'Validate product-market fit']
    },
    {
      icon: '🛍️',
      title: 'DTC Brands',
      description: 'Direct-to-consumer companies looking to scale customer acquisition efficiently',
      features: ['Reduce paid ad costs', 'Build authentic trust', 'Improve retention rates']
    },
    {
      icon: '💻',
      title: 'SaaS Companies',
      description: 'B2B and B2C software companies seeking to expand their user base',
      features: ['Demonstrate product value', 'Build developer community', 'Increase trial conversions']
    },
    {
      icon: '💡',
      title: 'Innovative Products',
      description: 'Companies with unique products that benefit from authentic creator demonstrations',
      features: ['Show product in action', 'Build category awareness', 'Educate target market']
    }
  ];

  const comparisonData = [
    {
      metric: 'Upfront Cost',
      traditional: '$50K - $500K per campaign',
      equity: 'Equity stake (0.1% - 2%)'
    },
    {
      metric: 'Creator Motivation',
      traditional: 'Complete deliverables only',
      equity: 'Drive long-term success'
    },
    {
      metric: 'Content Quality',
      traditional: 'Meets minimum requirements',
      equity: 'Exceeds expectations'
    },
    {
      metric: 'Partnership Duration',
      traditional: '1-3 months',
      equity: '12-24 months'
    },
    {
      metric: 'Performance Focus',
      traditional: 'Views and engagement',
      equity: 'Conversions and retention'
    },
    {
      metric: 'Brand Advocacy',
      traditional: 'During campaign only',
      equity: 'Ongoing relationship'
    }
  ];

  const caseStudies = [
    {
      quote: "Our CAC dropped 60% after switching to equity partnerships. Creators became true advocates, promoting us organically beyond their contracted content. Revenue grew 400% in 18 months.",
      author: {
        name: "Sarah Kim",
        role: "CMO",
        company: "FitTech Startup"
      },
      metrics: {
        label: "CAC Reduction",
        value: "60%"
      },
      variant: 'featured' as const
    },
    {
      quote: "We gave 1.5% equity to 5 creators instead of spending $300K on traditional sponsorships. The content quality was incredible and conversions were 3x higher than paid ads.",
      author: {
        name: "Marcus Chen",
        role: "Founder",
        company: "EcoHome Products"
      },
      metrics: {
        label: "Conversion Rate vs Paid Ads",
        value: "3.2x"
      }
    },
    {
      quote: "Equity partnerships transformed our B2B SaaS marketing. Creators understood our product deeply and created educational content that generated 500+ enterprise leads.",
      author: {
        name: "Jennifer Lopez",
        role: "VP Marketing",
        company: "CloudTech Solutions"
      },
      metrics: {
        label: "Enterprise Leads Generated",
        value: "500+"
      }
    }
  ];

  return (
    <PageContainer>
      {/* Hero Section */}
      <Hero
        title="Cost-Effective Distribution Through Aligned Creators"
        subtitle="Partner with creators who are genuinely invested in your success. Reduce customer acquisition costs, build authentic brand advocacy, and scale efficiently with equity-based partnerships."
        primaryCTA={{
          text: "Find Your Creators",
          onClick: handleSignup
        }}
        secondaryCTA={{
          text: "View Case Studies",
          onClick: () => document.getElementById('case-studies')?.scrollIntoView({ behavior: 'smooth' })
        }}
      />

      {/* Benefits Section */}
      <Section>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Why Leading Brands Choose Equity Partnerships
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Discover how equity-based creator partnerships deliver superior ROI compared to traditional sponsorships.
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

      {/* ROI Metrics Section */}
      <ROISection>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Proven ROI Metrics
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                See the quantifiable benefits that brands experience with equity partnerships.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <ROIGrid>
            <StatCard
              value="60"
              suffix="%"
              label="Average CAC Reduction"
              description="Lower customer acquisition costs vs traditional ads"
              variant="primary"
            />
            <StatCard
              value="3.2"
              suffix="x"
              label="Higher Conversion Rates"
              description="Compared to standard influencer marketing"
              variant="accent"
            />
            <StatCard
              value="85"
              suffix="%"
              label="Retention Improvement"
              description="Customers acquired through equity partners"
            />
            <StatCard
              value="12"
              suffix="mo"
              label="Average Partnership Length"
              description="vs 2-3 months for traditional campaigns"
            />
          </ROIGrid>
        </SectionContainer>
      </ROISection>

      {/* Ideal For Section */}
      <IdealForSection>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Perfect for Growth-Stage Companies
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Equity partnerships work best for companies with high growth potential and limited marketing budgets.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <IdealForGrid>
            {idealFor.map((type, index) => (
              <IdealForCard key={index}>
                <IdealForIcon>{type.icon}</IdealForIcon>
                <Typography variant="h4" color="text" style={{ marginBottom: theme.spacing.md }}>
                  {type.title}
                </Typography>
                <Typography variant="body1" color="textSecondary" style={{ marginBottom: theme.spacing.lg }}>
                  {type.description}
                </Typography>
                <div style={{ textAlign: 'left' }}>
                  {type.features.map((feature, featureIndex) => (
                    <div key={featureIndex} style={{ display: 'flex', alignItems: 'center', marginBottom: theme.spacing.sm }}>
                      <span style={{ color: colors.accent, marginRight: theme.spacing.sm }}>✓</span>
                      <Typography variant="body2" color="textSecondary">
                        {feature}
                      </Typography>
                    </div>
                  ))}
                </div>
              </IdealForCard>
            ))}
          </IdealForGrid>
        </SectionContainer>
      </IdealForSection>

      {/* Comparison Section */}
      <ComparisonSection>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Traditional Sponsorships vs. Equity Partnerships
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Compare the key differences and see why equity partnerships deliver better results.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <ComparisonContainer>
            <ComparisonTable>
              <ComparisonHeader>
                <ComparisonHeaderCell>
                  <Typography variant="h5" color="textInverse">Metric</Typography>
                </ComparisonHeaderCell>
                <ComparisonHeaderCell>
                  <Typography variant="h5" color="textInverse">Traditional Sponsorships</Typography>
                </ComparisonHeaderCell>
                <ComparisonHeaderCell>
                  <Typography variant="h5" color="textInverse">Equity Partnerships</Typography>
                </ComparisonHeaderCell>
              </ComparisonHeader>

              {comparisonData.map((row, index) => (
                <ComparisonRow key={index}>
                  <ComparisonCell>
                    <Typography variant="body1" color="text" style={{ fontWeight: 'medium' }}>
                      {row.metric}
                    </Typography>
                  </ComparisonCell>
                  <ComparisonCell>
                    <Typography variant="body2" color="textSecondary">
                      {row.traditional}
                    </Typography>
                  </ComparisonCell>
                  <ComparisonCell highlight>
                    <Typography variant="body2" color="text" style={{ fontWeight: 'medium' }}>
                      {row.equity}
                    </Typography>
                  </ComparisonCell>
                </ComparisonRow>
              ))}
            </ComparisonTable>
          </ComparisonContainer>
        </SectionContainer>
      </ComparisonSection>

      {/* Case Studies Section */}
      <Section id="case-studies">
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Brand Success Stories
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                See how companies like yours are achieving exceptional results with equity partnerships.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <CaseStudiesGrid>
            {caseStudies.map((study, index) => (
              <TestimonialCard key={index} {...study} />
            ))}
          </CaseStudiesGrid>
        </SectionContainer>
      </Section>

      {/* CTA Section */}
      <CTASection>
        <CTAContainer>
          <Typography variant="h2" color="text" style={{ marginBottom: theme.spacing.lg }}>
            Ready to Transform Your Marketing Strategy?
          </Typography>
          <Typography variant="body1" color="textSecondary" style={{ marginBottom: theme.spacing.xl }}>
            Join hundreds of brands that are reducing costs and increasing conversions through 
            equity-based creator partnerships. Find your perfect creator matches today.
          </Typography>
          <Button variant="primary" size="large" onClick={handleSignup}>
            Find Your Creators
          </Button>
        </CTAContainer>
      </CTASection>
    </PageContainer>
  );
};