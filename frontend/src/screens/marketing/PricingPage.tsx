import React, { useState } from 'react';
import styled from 'styled-components';
import { Hero, FAQ } from '../../components/marketing';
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

const PricingToggle = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing.lg}px;
  margin-bottom: ${theme.spacing['2xl']}px;
`;

const ToggleButton = styled.button<{ active: boolean }>`
  padding: ${theme.spacing.md}px ${theme.spacing.lg}px;
  border: 2px solid ${({ active }) => active ? colors.primary : colors.border};
  background: ${({ active }) => active ? colors.primary : colors.background};
  color: ${({ active }) => active ? colors.textInverse : colors.text};
  border-radius: ${theme.borderRadius.base}px;
  font-weight: ${theme.typography.button.fontWeight};
  font-size: ${theme.typography.button.fontSize}px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${colors.primary};
    background: ${({ active }) => active ? colors.primaryDark : colors.glass.primary};
  }
`;

const PricingGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: ${theme.spacing.xl}px;
  margin-bottom: ${theme.spacing['3xl']}px;
`;

const PricingCard = styled.div<{ featured?: boolean }>`
  background: ${colors.background};
  border: 2px solid ${({ featured }) => featured ? colors.primary : colors.border};
  border-radius: ${theme.borderRadius.lg}px;
  padding: ${theme.spacing['2xl']}px;
  position: relative;
  transition: all 0.3s ease;

  ${({ featured }) => featured && `
    transform: scale(1.05);
    box-shadow: 0 12px 40px ${colors.primary}25;
  `}

  &:hover {
    transform: ${({ featured }) => featured ? 'scale(1.08)' : 'scale(1.02)'};
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
  }

  @media (max-width: 768px) {
    transform: none !important;
    &:hover {
      transform: none !important;
    }
  }
`;

const FeaturedBadge = styled.div`
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  color: ${colors.textInverse};
  padding: ${theme.spacing.sm}px ${theme.spacing.lg}px;
  border-radius: ${theme.borderRadius.base}px;
  font-size: ${theme.typography.body2.fontSize}px;
  font-weight: ${theme.typography.h6.fontWeight};
`;

const PricingHeader = styled.div`
  text-align: center;
  margin-bottom: ${theme.spacing['2xl']}px;
`;

const PlanName = styled.div`
  margin-bottom: ${theme.spacing.md}px;
`;

const PlanPrice = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: ${theme.spacing.sm}px;
`;

const Currency = styled.span`
  font-size: ${theme.typography.h4.fontSize}px;
  font-weight: ${theme.typography.h4.fontWeight};
  color: ${colors.primary};
`;

const Price = styled.span`
  font-size: 48px;
  font-weight: ${theme.typography.h1.fontWeight};
  color: ${colors.primary};
  margin: 0 4px;
`;

const PricePeriod = styled.span`
  font-size: ${theme.typography.body1.fontSize}px;
  color: ${colors.textSecondary};
`;

const PlanDescription = styled.div`
  text-align: center;
  margin-bottom: ${theme.spacing.xl}px;
`;

const FeaturesList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 ${theme.spacing['2xl']}px 0;
`;

const FeatureItem = styled.li<{ available: boolean }>`
  display: flex;
  align-items: center;
  margin-bottom: ${theme.spacing.md}px;
  opacity: ${({ available }) => available ? 1 : 0.5};

  &::before {
    content: '${({ available }) => available ? '✓' : '✗'}';
    color: ${({ available }) => available ? colors.accent : colors.error};
    font-weight: bold;
    margin-right: ${theme.spacing.md}px;
    font-size: 16px;
  }
`;

const CTAButton = styled(Button)<{ featured?: boolean }>`
  width: 100%;
  ${({ featured }) => featured && `
    background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
    box-shadow: 0 4px 20px ${colors.primary}35;
  `}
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
  overflow-x: auto;
`;

const TableContainer = styled.div`
  min-width: 600px;
`;

const ComparisonHeader = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  background: linear-gradient(135deg, ${colors.gradients.primary[0]}, ${colors.gradients.primary[1]});
  color: ${colors.textInverse};
`;

const ComparisonHeaderCell = styled.div`
  padding: ${theme.spacing.lg}px;
  text-align: center;
  font-weight: bold;

  &:first-child {
    text-align: left;
  }
`;

const ComparisonRow = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  border-bottom: 1px solid ${colors.border};

  &:last-child {
    border-bottom: none;
  }
`;

const ComparisonCell = styled.div`
  padding: ${theme.spacing.lg}px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;

  &:first-child {
    text-align: left;
    justify-content: flex-start;
  }
`;

const GuaranteeSection = styled.section`
  padding: ${theme.spacing['3xl']}px ${theme.spacing.xl}px;
  text-align: center;

  @media (max-width: 768px) {
    padding: ${theme.spacing['2xl']}px ${theme.spacing.lg}px;
  }
`;

const GuaranteeBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${theme.spacing.md}px;
  padding: ${theme.spacing.lg}px ${theme.spacing.xl}px;
  background: linear-gradient(135deg, ${colors.gradients.accent[0]}, ${colors.gradients.accent[1]});
  color: ${colors.textInverse};
  border-radius: ${theme.borderRadius.lg}px;
  font-weight: ${theme.typography.h5.fontWeight};
  font-size: ${theme.typography.h5.fontSize}px;
  margin-bottom: ${theme.spacing.lg}px;
`;

export const PricingPage: React.FC = () => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annual'>('monthly');

  const handleGetStarted = (plan: string) => {
    window.location.href = `/auth/signup?plan=${plan}&billing=${billingPeriod}`;
  };

  const pricingPlans = [
    {
      name: 'Free',
      price: billingPeriod === 'monthly' ? 0 : 0,
      description: 'Perfect for getting started with basic partnerships',
      features: [
        { text: 'Up to 2 active partnerships', available: true },
        { text: 'Basic profile and portfolio', available: true },
        { text: 'Standard matching algorithm', available: true },
        { text: 'Email support', available: true },
        { text: 'Basic analytics dashboard', available: true },
        { text: 'Advanced matching features', available: false },
        { text: 'Priority support', available: false },
        { text: 'Custom legal templates', available: false },
        { text: 'Portfolio management tools', available: false },
        { text: 'API access', available: false }
      ],
      cta: 'Get Started Free',
      featured: false
    },
    {
      name: 'Pro',
      price: billingPeriod === 'monthly' ? 99 : 79,
      description: 'Ideal for serious creators and growing brands',
      features: [
        { text: 'Unlimited partnerships', available: true },
        { text: 'Advanced profile customization', available: true },
        { text: 'AI-powered smart matching', available: true },
        { text: 'Priority email & chat support', available: true },
        { text: 'Advanced analytics & insights', available: true },
        { text: 'Performance tracking tools', available: true },
        { text: 'Custom contract templates', available: true },
        { text: 'Portfolio management dashboard', available: true },
        { text: 'Integration with Carta & DocuSign', available: true },
        { text: 'API access', available: false }
      ],
      cta: 'Start Pro Trial',
      featured: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      description: 'Tailored solutions for large organizations',
      features: [
        { text: 'Everything in Pro', available: true },
        { text: 'Dedicated account manager', available: true },
        { text: 'Custom integrations & API', available: true },
        { text: '24/7 phone support', available: true },
        { text: 'Advanced reporting & analytics', available: true },
        { text: 'Custom legal review process', available: true },
        { text: 'White-label options', available: true },
        { text: 'Bulk partnership management', available: true },
        { text: 'Custom onboarding & training', available: true },
        { text: 'SLA guarantees', available: true }
      ],
      cta: 'Contact Sales',
      featured: false
    }
  ];

  const comparisonFeatures = [
    {
      feature: 'Active Partnerships',
      free: '2',
      pro: 'Unlimited',
      enterprise: 'Unlimited'
    },
    {
      feature: 'AI Matching',
      free: 'Basic',
      pro: 'Advanced',
      enterprise: 'Custom'
    },
    {
      feature: 'Analytics Dashboard',
      free: 'Basic',
      pro: 'Advanced',
      enterprise: 'Enterprise'
    },
    {
      feature: 'Support',
      free: 'Email',
      pro: 'Email + Chat',
      enterprise: '24/7 Phone'
    },
    {
      feature: 'Legal Templates',
      free: '✗',
      pro: 'Standard',
      enterprise: 'Custom'
    },
    {
      feature: 'API Access',
      free: '✗',
      pro: '✗',
      enterprise: 'Full'
    },
    {
      feature: 'Dedicated Manager',
      free: '✗',
      pro: '✗',
      enterprise: 'Yes'
    }
  ];

  const faqItems = [
    {
      question: "What's included in the free plan?",
      answer: "The free plan allows you to create a profile, access basic matching features, and manage up to 2 active partnerships. You'll get email support and basic analytics to get started with equity partnerships."
    },
    {
      question: "Can I change plans at any time?",
      answer: "Yes, you can upgrade or downgrade your plan at any time. When upgrading, you'll get immediate access to new features. When downgrading, changes take effect at your next billing cycle."
    },
    {
      question: "Do you offer annual discounts?",
      answer: "Yes! Annual plans save you 20% compared to monthly billing. For example, Pro is $79/month when billed annually instead of $99/month."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards (Visa, MasterCard, American Express) and ACH bank transfers for Enterprise customers. All payments are processed securely through Stripe."
    },
    {
      question: "Is there a money-back guarantee?",
      answer: "Yes, we offer a 30-day money-back guarantee on all paid plans. If you're not satisfied within the first 30 days, we'll provide a full refund, no questions asked."
    },
    {
      question: "How does Enterprise pricing work?",
      answer: "Enterprise pricing is customized based on your specific needs, including number of users, partnership volume, custom integrations, and support requirements. Contact our sales team for a personalized quote."
    },
    {
      question: "Are there any setup fees or hidden costs?",
      answer: "No setup fees or hidden costs. The price you see is what you pay. For Pro and Enterprise plans, we also don't charge transaction fees on equity partnerships managed through our platform."
    }
  ];

  return (
    <PageContainer>
      {/* Hero Section */}
      <Hero
        title="Simple, Transparent Pricing"
        subtitle="Choose the plan that fits your needs. Start free, upgrade as you grow, and scale your equity partnerships with confidence."
        primaryCTA={{
          text: "Start Free Trial",
          onClick: () => handleGetStarted('free')
        }}
      />

      {/* Pricing Section */}
      <Section>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Plans for Every Stage of Growth
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                From individual creators to enterprise brands, we have the right plan for your equity partnership needs.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <PricingToggle>
            <ToggleButton
              active={billingPeriod === 'monthly'}
              onClick={() => setBillingPeriod('monthly')}
            >
              Monthly
            </ToggleButton>
            <ToggleButton
              active={billingPeriod === 'annual'}
              onClick={() => setBillingPeriod('annual')}
            >
              Annual (Save 20%)
            </ToggleButton>
          </PricingToggle>

          <PricingGrid>
            {pricingPlans.map((plan, index) => (
              <PricingCard key={index} featured={plan.featured}>
                {plan.featured && <FeaturedBadge>Most Popular</FeaturedBadge>}
                
                <PricingHeader>
                  <PlanName>
                    <Typography variant="h3" color="text">
                      {plan.name}
                    </Typography>
                  </PlanName>
                  
                  <PlanPrice>
                    {typeof plan.price === 'number' && (
                      <>
                        <Currency>$</Currency>
                        <Price>{plan.price}</Price>
                        <PricePeriod>/{billingPeriod === 'monthly' ? 'mo' : 'mo'}</PricePeriod>
                      </>
                    )}
                    {typeof plan.price === 'string' && (
                      <Price style={{ fontSize: '36px' }}>{plan.price}</Price>
                    )}
                  </PlanPrice>
                  
                  {billingPeriod === 'annual' && typeof plan.price === 'number' && plan.price > 0 && (
                    <Typography variant="body2" color="textLight">
                      Billed annually (${plan.price * 12}/year)
                    </Typography>
                  )}
                </PricingHeader>

                <PlanDescription>
                  <Typography variant="body1" color="textSecondary">
                    {plan.description}
                  </Typography>
                </PlanDescription>

                <FeaturesList>
                  {plan.features.map((feature, featureIndex) => (
                    <FeatureItem key={featureIndex} available={feature.available}>
                      <Typography variant="body2" color={feature.available ? 'text' : 'textLight'}>
                        {feature.text}
                      </Typography>
                    </FeatureItem>
                  ))}
                </FeaturesList>

                <CTAButton
                  variant={plan.featured ? 'primary' : 'outline'}
                  size="large"
                  featured={plan.featured}
                  onClick={() => handleGetStarted(plan.name.toLowerCase())}
                >
                  {plan.cta}
                </CTAButton>
              </PricingCard>
            ))}
          </PricingGrid>
        </SectionContainer>
      </Section>

      {/* Feature Comparison Section */}
      <ComparisonSection>
        <SectionContainer>
          <SectionHeader>
            <SectionTitle>
              <Typography variant="h2" color="text">
                Detailed Feature Comparison
              </Typography>
            </SectionTitle>
            <SectionSubtitle>
              <Typography variant="body1" color="textSecondary">
                Compare all features across our plans to find the perfect fit for your needs.
              </Typography>
            </SectionSubtitle>
          </SectionHeader>

          <ComparisonTable>
            <TableContainer>
              <ComparisonHeader>
                <ComparisonHeaderCell>
                  <Typography variant="h5" color="textInverse">Feature</Typography>
                </ComparisonHeaderCell>
                <ComparisonHeaderCell>
                  <Typography variant="h5" color="textInverse">Free</Typography>
                </ComparisonHeaderCell>
                <ComparisonHeaderCell>
                  <Typography variant="h5" color="textInverse">Pro</Typography>
                </ComparisonHeaderCell>
                <ComparisonHeaderCell>
                  <Typography variant="h5" color="textInverse">Enterprise</Typography>
                </ComparisonHeaderCell>
              </ComparisonHeader>

              {comparisonFeatures.map((row, index) => (
                <ComparisonRow key={index}>
                  <ComparisonCell>
                    <Typography variant="body1" color="text" style={{ fontWeight: 'medium' }}>
                      {row.feature}
                    </Typography>
                  </ComparisonCell>
                  <ComparisonCell>
                    <Typography variant="body2" color="textSecondary">
                      {row.free}
                    </Typography>
                  </ComparisonCell>
                  <ComparisonCell>
                    <Typography variant="body2" color="text" style={{ fontWeight: 'medium' }}>
                      {row.pro}
                    </Typography>
                  </ComparisonCell>
                  <ComparisonCell>
                    <Typography variant="body2" color="primary" style={{ fontWeight: 'medium' }}>
                      {row.enterprise}
                    </Typography>
                  </ComparisonCell>
                </ComparisonRow>
              ))}
            </TableContainer>
          </ComparisonTable>
        </SectionContainer>
      </ComparisonSection>

      {/* Guarantee Section */}
      <GuaranteeSection>
        <SectionContainer>
          <GuaranteeBadge>
            <span>🛡️</span>
            <span>30-Day Money-Back Guarantee</span>
          </GuaranteeBadge>
          <Typography variant="body1" color="textSecondary">
            Try any paid plan risk-free for 30 days. If you're not completely satisfied, 
            we'll refund your money, no questions asked.
          </Typography>
        </SectionContainer>
      </GuaranteeSection>

      {/* FAQ Section */}
      <Section>
        <SectionContainer>
          <FAQ items={faqItems} title="Pricing FAQ" />
        </SectionContainer>
      </Section>
    </PageContainer>
  );
};