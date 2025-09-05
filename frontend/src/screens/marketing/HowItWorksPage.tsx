import React from 'react';
import styled from 'styled-components';
import { Hero, FeatureCard } from '../../components/marketing';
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

const StepsContainer = styled.div`
  position: relative;
`;

const StepsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing['3xl']}px;
`;

const StepContainer = styled.div<{ index: number }>`
  display: grid;
  grid-template-columns: ${({ index }) => index % 2 === 0 ? '1fr 1fr' : '1fr 1fr'};
  gap: ${theme.spacing['2xl']}px;
  align-items: center;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: ${theme.spacing.xl}px;
  }
`;

const StepContent = styled.div<{ reverse?: boolean }>`
  order: ${({ reverse }) => reverse ? 2 : 1};

  @media (max-width: 768px) {
    order: 1;
  }
`;

const StepVisual = styled.div<{ reverse?: boolean }>`
  order: ${({ reverse }) => reverse ? 1 : 2};
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}10, ${colors.gradients.accent[0]}15);
  border-radius: ${theme.borderRadius.lg}px;
  border: 1px solid ${colors.border};
  position: relative;
  overflow: hidden;

  @media (max-width: 768px) {
    order: 2;
    min-height: 200px;
  }
`;

const StepNumber = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  color: ${colors.textInverse};
  border-radius: 50%;
  font-weight: bold;
  font-size: 18px;
  margin-bottom: ${theme.spacing.lg}px;
`;

const StepTitle = styled.div`
  margin-bottom: ${theme.spacing.md}px;
`;

const StepDescription = styled.div`
  margin-bottom: ${theme.spacing.lg}px;
  line-height: 1.6;
`;

const StepFeatures = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const StepFeature = styled.li`
  display: flex;
  align-items: center;
  margin-bottom: ${theme.spacing.sm}px;
  color: ${colors.textSecondary};
  font-size: ${theme.typography.body2.fontSize}px;

  &::before {
    content: '✓';
    color: ${colors.accent};
    font-weight: bold;
    margin-right: ${theme.spacing.sm}px;
  }
`;

const ComparisonSection = styled.section`
  padding: ${theme.spacing['4xl']}px ${theme.spacing.xl}px;
  background: ${colors.backgroundSecondary};

  @media (max-width: 768px) {
    padding: ${theme.spacing['3xl']}px ${theme.spacing.lg}px;
  }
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

const IconPlaceholder = styled.div`
  font-size: 80px;
  opacity: 0.6;
`;

export const HowItWorksPage: React.FC = () => {
  const handleGetStarted = () => {
    window.location.href = '/auth/signup';
  };

  const steps = [
    {
      number: 1,
      title: "Sign Up & Create Profile",
      description: "Create your account as either a creator or brand. Complete your profile with audience demographics, content style, and partnership preferences.",
      features: [
        "Verify your social media accounts",
        "Set your partnership criteria",
        "Upload portfolio content",
        "Complete due diligence checks"
      ],
      icon: "👤"
    },
    {
      number: 2,
      title: "Get Matched with Partners",
      description: "Our AI algorithm analyzes audience fit, brand values, and growth potential to suggest perfect partnership opportunities.",
      features: [
        "AI-powered compatibility scoring",
        "Audience overlap analysis",
        "Values and goals alignment",
        "Growth trajectory matching"
      ],
      icon: "🎯"
    },
    {
      number: 3,
      title: "Negotiate Terms",
      description: "Use our built-in negotiation tools to discuss equity percentages, content requirements, and performance milestones.",
      features: [
        "Template equity agreements",
        "Performance milestone setting",
        "Content deliverable planning",
        "Timeline and deadline management"
      ],
      icon: "🤝"
    },
    {
      number: 4,
      title: "Sign Legal Agreements",
      description: "Professional legal documents are generated and signed digitally through our DocuSign integration with Carta equity management.",
      features: [
        "Professional legal documentation",
        "Digital signature via DocuSign",
        "Carta equity management setup",
        "409A valuation integration"
      ],
      icon: "📋"
    },
    {
      number: 5,
      title: "Grow Together",
      description: "Execute your partnership, track performance, and watch your equity portfolio grow as your partner brands succeed.",
      features: [
        "Real-time performance tracking",
        "Equity value monitoring",
        "Automated dividend distributions",
        "Portfolio analytics dashboard"
      ],
      icon: "📈"
    }
  ];

  const comparisonData = [
    {
      feature: "Payment Structure",
      traditional: "One-time payment",
      equity: "Equity ownership + potential dividends"
    },
    {
      feature: "Partnership Duration",
      traditional: "Single campaign (1-3 months)",
      equity: "Long-term relationship (12-24 months)"
    },
    {
      feature: "Upside Potential",
      traditional: "Fixed amount only",
      equity: "Unlimited growth potential"
    },
    {
      feature: "Brand Alignment",
      traditional: "Transactional",
      equity: "True partnership & shared success"
    },
    {
      feature: "Content Quality",
      traditional: "Variable effort",
      equity: "Maximum effort (skin in the game)"
    },
    {
      feature: "Long-term Value",
      traditional: "No ongoing value",
      equity: "Portfolio appreciation over time"
    },
    {
      feature: "Risk Level",
      traditional: "No risk",
      equity: "Moderate risk, high reward"
    }
  ];

  return (
    <PageContainer>
      {/* Hero Section */}
      <Hero
        title="How Equity Partnerships Work"
        subtitle="Discover the step-by-step process that's revolutionizing creator partnerships. From initial matching to long-term wealth building, see how we make equity partnerships simple and profitable."
        primaryCTA={{
          text: "Start Your Journey",
          onClick: handleGetStarted
        }}
      />

      {/* Steps Section */}
      <Section>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Your Path to Partnership Success
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Follow these five simple steps to transform your creator partnerships and start building long-term wealth.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <StepsContainer>
            <StepsList>
              {steps.map((step, index) => (
                <StepContainer key={step.number} index={index}>
                  <StepContent reverse={index % 2 !== 0}>
                    <StepNumber>{step.number}</StepNumber>
                    <StepTitle>
                      <Typography variant="h3" color="text">
                        {step.title}
                      </Typography>
                    </StepTitle>
                    <StepDescription>
                      <Typography variant="body1" color="textSecondary">
                        {step.description}
                      </Typography>
                    </StepDescription>
                    <StepFeatures>
                      {step.features.map((feature, featureIndex) => (
                        <StepFeature key={featureIndex}>
                          {feature}
                        </StepFeature>
                      ))}
                    </StepFeatures>
                  </StepContent>
                  
                  <StepVisual reverse={index % 2 !== 0}>
                    <IconPlaceholder>{step.icon}</IconPlaceholder>
                  </StepVisual>
                </StepContainer>
              ))}
            </StepsList>
          </StepsContainer>
        </SectionContainer>
      </Section>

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
                See how equity partnerships stack up against traditional sponsorship deals across key metrics.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <ComparisonTable>
            <ComparisonHeader>
              <ComparisonHeaderCell>
                <Typography variant="h5" color="textInverse">Feature</Typography>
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
                    {row.feature}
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
        </SectionContainer>
      </ComparisonSection>

      {/* CTA Section */}
      <CTASection>
        <CTAContainer>
          <Typography variant="h2" color="text" style={{ marginBottom: theme.spacing.lg }}>
            Ready to Start Your Partnership Journey?
          </Typography>
          <Typography variant="body1" color="textSecondary" style={{ marginBottom: theme.spacing.xl }}>
            Join thousands of creators and brands who are already building wealth through equity partnerships.
            The process is simple, secure, and designed for long-term success.
          </Typography>
          <CTAButtons>
            <Button
              variant="primary"
              size="large"
              onClick={handleGetStarted}
            >
              Get Started Today
            </Button>
            <Button
              variant="outline"
              size="large"
              onClick={() => window.location.href = '/pricing'}
            >
              View Pricing
            </Button>
          </CTAButtons>
        </CTAContainer>
      </CTASection>
    </PageContainer>
  );
};