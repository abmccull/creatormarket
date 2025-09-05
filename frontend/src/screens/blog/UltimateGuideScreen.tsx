import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, generatePageSchema, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const ArticleContainer = styled.div`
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

const Breadcrumbs = styled.nav`
  padding: ${spacing.md} ${spacing.xl};
  opacity: 0.8;

  @media (max-width: 768px) {
    padding: ${spacing.md} ${spacing.lg};
  }
`;

const BreadcrumbLink = styled(Link)`
  color: white;
  text-decoration: none;
  margin-right: ${spacing.sm};

  &:hover {
    text-decoration: underline;
  }

  &:after {
    content: " / ";
    margin-left: ${spacing.sm};
  }

  &:last-child:after {
    content: "";
  }
`;

const ArticleHero = styled.section`
  text-align: center;
  padding: ${spacing.xl} ${spacing.lg};
  max-width: 800px;
  margin: 0 auto;
`;

const ArticleTitle = styled.h1`
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: ${spacing.lg};
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const ArticleMeta = styled.div`
  display: flex;
  justify-content: center;
  gap: ${spacing.lg};
  margin-bottom: ${spacing.xl};
  opacity: 0.9;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: ${spacing.sm};
  }
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${spacing.sm};
`;

const ArticleContent = styled.article`
  max-width: 800px;
  margin: 0 auto;
  padding: 0 ${spacing.lg} ${spacing.xl};
  line-height: 1.8;
`;

const ContentSection = styled.section`
  margin-bottom: ${spacing.xl};
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  margin-bottom: ${spacing.lg};
  color: #FFD700;
  font-weight: 600;
`;

const SubSectionTitle = styled.h3`
  font-size: 1.5rem;
  margin: ${spacing.lg} 0 ${spacing.md};
  color: #FFA500;
  font-weight: 600;
`;

const Paragraph = styled.p`
  margin-bottom: ${spacing.lg};
  opacity: 0.95;
`;

const BulletList = styled.ul`
  margin: ${spacing.lg} 0;
  padding-left: ${spacing.lg};
`;

const BulletItem = styled.li`
  margin-bottom: ${spacing.md};
  opacity: 0.95;
`;

const HighlightBox = styled.div`
  background: rgba(255, 215, 0, 0.2);
  border-left: 4px solid #FFD700;
  padding: ${spacing.lg};
  margin: ${spacing.lg} 0;
  border-radius: 0 8px 8px 0;
`;

const QuoteBox = styled.blockquote`
  background: rgba(0, 0, 0, 0.3);
  border-left: 4px solid #00FF88;
  padding: ${spacing.lg};
  margin: ${spacing.lg} 0;
  font-style: italic;
  font-size: 1.1rem;
  border-radius: 0 8px 8px 0;
`;

const TableOfContents = styled.nav`
  background: rgba(0, 0, 0, 0.3);
  padding: ${spacing.lg};
  border-radius: 12px;
  margin-bottom: ${spacing.xl};
`;

const TOCTitle = styled.h3`
  margin-bottom: ${spacing.md};
  color: #FFD700;
`;

const TOCList = styled.ul`
  list-style: none;
  padding: 0;
`;

const TOCItem = styled.li`
  margin-bottom: ${spacing.sm};
`;

const TOCLink = styled.a`
  color: white;
  text-decoration: none;
  opacity: 0.9;

  &:hover {
    opacity: 1;
    text-decoration: underline;
  }
`;

const CTASection = styled.section`
  text-align: center;
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(0, 0, 0, 0.3);
  margin-top: ${spacing.xl};
`;

const CTAButton = styled(Button)`
  padding: ${spacing.lg} ${spacing.xl};
  font-size: 1.1rem;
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

export const UltimateGuideScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta({
      title: 'Ultimate Guide to Creator Equity Partnerships | Complete 2024 Guide',
      description: 'The complete guide to creator equity partnerships. Learn how to value deals, negotiate terms, understand legal structures, and build long-term wealth.',
      keywords: 'creator equity guide, influencer equity deals, creator ownership, equity partnerships, creator wealth building',
      canonical: 'https://creatormarket.io/blog/ultimate-guide-creator-equity'
    });
    
    // Add structured data
    addStructuredData(generatePageSchema('article', {
      title: 'Ultimate Guide to Creator Equity Partnerships',
      description: 'The complete guide to creator equity partnerships and wealth building',
      publishDate: '2024-08-20T10:00:00Z',
      modifiedDate: '2024-08-20T10:00:00Z',
      url: 'https://creatormarket.io/blog/ultimate-guide-creator-equity'
    }));
    
    // Track page view
    trackPageView('/blog/ultimate-guide-creator-equity', 'Ultimate Guide to Creator Equity Partnerships');
  }, []);

  return (
    <ArticleContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={() => navigate('/blog')} variant="outline">
          Back to Blog
        </Button>
      </Header>

      <Breadcrumbs>
        <BreadcrumbLink to="/">Home</BreadcrumbLink>
        <BreadcrumbLink to="/blog">Blog</BreadcrumbLink>
        <span>Ultimate Guide to Creator Equity</span>
      </Breadcrumbs>

      <ArticleHero>
        <ArticleTitle>Ultimate Guide to Creator Equity Partnerships</ArticleTitle>
        <ArticleMeta>
          <MetaItem>
            <span>📅</span>
            <span>August 20, 2024</span>
          </MetaItem>
          <MetaItem>
            <span>⏱️</span>
            <span>12 min read</span>
          </MetaItem>
          <MetaItem>
            <span>👤</span>
            <span>Creator Market Team</span>
          </MetaItem>
        </ArticleMeta>
      </ArticleHero>

      <ArticleContent>
        <TableOfContents>
          <TOCTitle>Table of Contents</TOCTitle>
          <TOCList>
            <TOCItem><TOCLink href="#what-is-creator-equity">1. What is Creator Equity?</TOCLink></TOCItem>
            <TOCItem><TOCLink href="#benefits">2. Benefits of Equity Partnerships</TOCLink></TOCItem>
            <TOCItem><TOCLink href="#valuation">3. How to Value Equity Deals</TOCLink></TOCItem>
            <TOCItem><TOCLink href="#negotiation">4. Negotiation Strategies</TOCLink></TOCItem>
            <TOCItem><TOCLink href="#legal-structure">5. Legal Structure & Protection</TOCLink></TOCItem>
            <TOCItem><TOCLink href="#getting-started">6. Getting Started</TOCLink></TOCItem>
          </TOCList>
        </TableOfContents>

        <ContentSection id="what-is-creator-equity">
          <SectionTitle>What is Creator Equity?</SectionTitle>
          
          <Paragraph>
            Creator equity partnerships represent a revolutionary shift in how creators and brands collaborate. 
            Instead of traditional one-time sponsorship payments, creators receive ownership stakes in the 
            companies they promote, aligning long-term interests and creating potential for exponential returns.
          </Paragraph>

          <HighlightBox>
            <strong>Key Point:</strong> Creator equity transforms creators from hired promoters into invested 
            business partners, fundamentally changing the relationship dynamic and potential outcomes.
          </HighlightBox>

          <SubSectionTitle>Types of Creator Equity</SubSectionTitle>
          <BulletList>
            <BulletItem><strong>Common Stock:</strong> Direct ownership shares with voting rights</BulletItem>
            <BulletItem><strong>Preferred Stock:</strong> Priority claims with potential conversion rights</BulletItem>
            <BulletItem><strong>Stock Options:</strong> Rights to purchase shares at predetermined prices</BulletItem>
            <BulletItem><strong>Revenue Sharing:</strong> Percentage of ongoing company revenue</BulletItem>
          </BulletList>
        </ContentSection>

        <ContentSection id="benefits">
          <SectionTitle>Benefits of Equity Partnerships</SectionTitle>
          
          <SubSectionTitle>For Creators</SubSectionTitle>
          <BulletList>
            <BulletItem><strong>Long-term Wealth Building:</strong> Potential for exponential returns as companies grow</BulletItem>
            <BulletItem><strong>Passive Income:</strong> Ongoing returns without additional work</BulletItem>
            <BulletItem><strong>Portfolio Diversification:</strong> Spread risk across multiple investments</BulletItem>
            <BulletItem><strong>Authentic Partnerships:</strong> Promote products you truly believe in</BulletItem>
            <BulletItem><strong>Strategic Input:</strong> Influence product development and company direction</BulletItem>
          </BulletList>

          <SubSectionTitle>For Brands</SubSectionTitle>
          <BulletList>
            <BulletItem><strong>Cost-Effective Marketing:</strong> Reduce upfront cash requirements</BulletItem>
            <BulletItem><strong>Aligned Incentives:</strong> Creators invested in long-term success</BulletItem>
            <BulletItem><strong>Authentic Advocacy:</strong> Genuine product enthusiasm from partners</BulletItem>
            <BulletItem><strong>Extended Relationships:</strong> Multi-year partnerships vs. one-off campaigns</BulletItem>
          </BulletList>

          <QuoteBox>
            "The best creator partnerships feel less like sponsorships and more like co-founding relationships. 
            When creators have skin in the game, the quality and authenticity of their content skyrockets."
            <footer>— Sarah Chen, Lifestyle Creator with 2.3M followers</footer>
          </QuoteBox>
        </ContentSection>

        <ContentSection id="valuation">
          <SectionTitle>How to Value Equity Deals</SectionTitle>
          
          <Paragraph>
            Valuing creator equity deals requires understanding both the creator's contribution and the 
            company's potential. Here's a framework for approaching valuations:
          </Paragraph>

          <SubSectionTitle>Creator Value Assessment</SubSectionTitle>
          <BulletList>
            <BulletItem><strong>Audience Size:</strong> Total followers across platforms</BulletItem>
            <BulletItem><strong>Engagement Rate:</strong> Quality of audience interaction</BulletItem>
            <BulletItem><strong>Demographic Alignment:</strong> Match with target customer profile</BulletItem>
            <BulletItem><strong>Content Quality:</strong> Production value and creativity</BulletItem>
            <BulletItem><strong>Brand Fit:</strong> Authenticity and values alignment</BulletItem>
          </BulletList>

          <SubSectionTitle>Company Valuation Factors</SubSectionTitle>
          <BulletList>
            <BulletItem><strong>Current Revenue:</strong> Existing business performance</BulletItem>
            <BulletItem><strong>Growth Trajectory:</strong> Historical and projected growth rates</BulletItem>
            <BulletItem><strong>Market Size:</strong> Total addressable market opportunity</BulletItem>
            <BulletItem><strong>Competitive Position:</strong> Market differentiation and advantages</BulletItem>
            <BulletItem><strong>Team Quality:</strong> Management experience and track record</BulletItem>
          </BulletList>

          <HighlightBox>
            <strong>Rule of Thumb:</strong> Creator equity typically ranges from 0.1% to 2% for most partnerships, 
            with exceptional cases reaching 5% for major influencers with perfect brand alignment.
          </HighlightBox>
        </ContentSection>

        <ContentSection id="negotiation">
          <SectionTitle>Negotiation Strategies</SectionTitle>
          
          <Paragraph>
            Successful equity negotiations require preparation, understanding of value propositions, 
            and clear communication of expectations from both parties.
          </Paragraph>

          <SubSectionTitle>Creator Preparation</SubSectionTitle>
          <BulletList>
            <BulletItem>Research the company's financials and growth prospects</BulletItem>
            <BulletItem>Prepare detailed audience analytics and engagement metrics</BulletItem>
            <BulletItem>Document past campaign performance and ROI</BulletItem>
            <BulletItem>Understand your unique value proposition</BulletItem>
            <BulletItem>Set minimum acceptable terms before negotiations</BulletItem>
          </BulletList>

          <SubSectionTitle>Key Negotiation Points</SubSectionTitle>
          <BulletList>
            <BulletItem><strong>Equity Percentage:</strong> Ownership stake amount</BulletItem>
            <BulletItem><strong>Vesting Schedule:</strong> Timeline for earning equity</BulletItem>
            <BulletItem><strong>Content Requirements:</strong> Specific deliverables and timelines</BulletItem>
            <BulletItem><strong>Exclusivity Terms:</strong> Competitor restrictions</BulletItem>
            <BulletItem><strong>Exit Rights:</strong> Liquidity event participation</BulletItem>
          </BulletList>
        </ContentSection>

        <ContentSection id="legal-structure">
          <SectionTitle>Legal Structure & Protection</SectionTitle>
          
          <Paragraph>
            Equity partnerships require comprehensive legal documentation to protect both parties 
            and ensure clear understanding of rights and obligations.
          </Paragraph>

          <SubSectionTitle>Essential Legal Documents</SubSectionTitle>
          <BulletList>
            <BulletItem><strong>Partnership Agreement:</strong> Overall terms and conditions</BulletItem>
            <BulletItem><strong>Equity Grant Agreement:</strong> Specific equity terms</BulletItem>
            <BulletItem><strong>Content License Agreement:</strong> Usage rights and restrictions</BulletItem>
            <BulletItem><strong>Non-Disclosure Agreement:</strong> Confidentiality protection</BulletItem>
            <BulletItem><strong>Cap Table Documentation:</strong> Ownership structure records</BulletItem>
          </BulletList>

          <HighlightBox>
            <strong>Legal Tip:</strong> Always work with experienced lawyers who understand both 
            creator economy and equity compensation. Generic templates can leave significant gaps in protection.
          </HighlightBox>

          <SubSectionTitle>Tax Considerations</SubSectionTitle>
          <Paragraph>
            Equity compensation has complex tax implications that vary by jurisdiction. Key considerations include:
          </Paragraph>
          <BulletList>
            <BulletItem>Timing of tax obligations (grant vs. vesting vs. sale)</BulletItem>
            <BulletItem>Ordinary income vs. capital gains treatment</BulletItem>
            <BulletItem>83(b) election opportunities for early-stage equity</BulletItem>
            <BulletItem>International tax implications for global creators</BulletItem>
          </BulletList>
        </ContentSection>

        <ContentSection id="getting-started">
          <SectionTitle>Getting Started with Creator Equity</SectionTitle>
          
          <Paragraph>
            Ready to explore creator equity partnerships? Here's your step-by-step action plan 
            to begin building long-term wealth through strategic partnerships.
          </Paragraph>

          <SubSectionTitle>Step 1: Assess Your Readiness</SubSectionTitle>
          <BulletList>
            <BulletItem>Evaluate your audience size and engagement quality</BulletItem>
            <BulletItem>Identify brands that align with your values and content</BulletItem>
            <BulletItem>Review your current sponsorship performance metrics</BulletItem>
            <BulletItem>Consider your long-term career and financial goals</BulletItem>
          </BulletList>

          <SubSectionTitle>Step 2: Build Your Investment Criteria</SubSectionTitle>
          <BulletList>
            <BulletItem>Define your minimum equity percentage requirements</BulletItem>
            <BulletItem>Identify preferred company stages (startup vs. established)</BulletItem>
            <BulletItem>Set industry preferences and exclusions</BulletItem>
            <BulletItem>Determine geographic and market limitations</BulletItem>
          </BulletList>

          <SubSectionTitle>Step 3: Start Building Relationships</SubSectionTitle>
          <BulletList>
            <BulletItem>Join creator economy networks and communities</BulletItem>
            <BulletItem>Attend industry events and conferences</BulletItem>
            <BulletItem>Connect with other creators doing equity deals</BulletItem>
            <BulletItem>Build relationships with startup founders and investors</BulletItem>
          </BulletList>

          <QuoteBox>
            "The creator equity space is still emerging, which means early adopters have significant 
            advantages. The creators who start building equity portfolios now will be the ones 
            building generational wealth in the next decade."
            <footer>— Maria Rodriguez, Creator Business Strategist</footer>
          </QuoteBox>
        </ContentSection>

        <CTASection>
          <Typography variant="h2" style={{ marginBottom: spacing.lg }}>
            Ready to Start Your Equity Journey?
          </Typography>
          <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.xl, maxWidth: '600px', margin: '0 auto' }}>
            Join Creator Market to connect with equity-forward brands and start building your 
            investment portfolio through strategic partnerships.
          </Typography>
          
          <CTAButton onClick={() => navigate('/auth/signup?type=creator')}>
            Join Creator Market Today
          </CTAButton>
        </CTASection>
      </ArticleContent>
    </ArticleContainer>
  );
};