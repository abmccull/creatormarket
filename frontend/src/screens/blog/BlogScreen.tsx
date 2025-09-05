import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, generatePageSchema, defaultPageMeta, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const BlogContainer = styled.div`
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

const HeroSection = styled.section`
  text-align: center;
  padding: ${spacing.xl} ${spacing.lg};
  max-width: 1200px;
  margin: 0 auto;
`;

const HeroTitle = styled.h1`
  font-size: 3rem;
  font-weight: bold;
  margin-bottom: ${spacing.lg};
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const HeroSubtitle = styled.h2`
  font-size: 1.25rem;
  margin-bottom: ${spacing.xl};
  opacity: 0.9;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`;

const CategoriesSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
`;

const CategoriesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${spacing.lg};
  max-width: 1000px;
  margin: 0 auto;
`;

const CategoryCard = styled(Link)`
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  text-decoration: none;
  color: white;
  text-align: center;
  transition: transform 0.3s ease, background 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    background: rgba(255, 255, 255, 0.2);
  }
`;

const CategoryIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: ${spacing.md};
`;

const CategoryTitle = styled.h3`
  font-size: 1.25rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
`;

const CategoryCount = styled.div`
  opacity: 0.8;
  font-size: 0.9rem;
`;

const FeaturedSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
`;

const FeaturedGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: ${spacing.xl};
  max-width: 1200px;
  margin: 0 auto;
`;

const ArticleCard = styled(Link)`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  overflow: hidden;
  text-decoration: none;
  color: white;
  transition: transform 0.3s ease, background 0.3s ease;
  display: block;

  &:hover {
    transform: translateY(-4px);
    background: rgba(255, 255, 255, 0.15);
  }
`;

const ArticleImage = styled.div`
  height: 200px;
  background: linear-gradient(45deg, #FFD700, #FFA500);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
`;

const ArticleContent = styled.div`
  padding: ${spacing.lg};
`;

const ArticleTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
  line-height: 1.3;
`;

const ArticleExcerpt = styled.p`
  opacity: 0.9;
  line-height: 1.6;
  margin-bottom: ${spacing.md};
`;

const ArticleMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  opacity: 0.8;
  font-size: 0.9rem;
`;

const ReadTime = styled.span`
  background: rgba(255, 215, 0, 0.2);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
`;

const RecentSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(0, 0, 0, 0.2);
`;

const RecentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: ${spacing.lg};
  max-width: 1200px;
  margin: 0 auto;
`;

const RecentCard = styled(Link)`
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  text-decoration: none;
  color: white;
  display: block;
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-2px);
  }
`;

const RecentTitle = styled.h4`
  font-size: 1.25rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
  line-height: 1.3;
`;

const RecentExcerpt = styled.p`
  opacity: 0.9;
  line-height: 1.5;
  margin-bottom: ${spacing.sm};
  font-size: 0.95rem;
`;

const RecentMeta = styled.div`
  opacity: 0.8;
  font-size: 0.85rem;
`;

// Mock blog data
const featuredArticles = [
  {
    id: 'ultimate-guide-creator-equity',
    title: 'Ultimate Guide to Creator Equity Partnerships',
    excerpt: 'Everything you need to know about building wealth through creator equity deals, from valuation to legal structures.',
    readTime: '12 min read',
    date: 'August 20, 2024',
    icon: '📚'
  },
  {
    id: 'how-to-value-creator-partnerships',
    title: 'How to Value Creator Partnerships in 2024',
    excerpt: 'Learn the frameworks and methodologies brands and creators use to determine fair equity percentages.',
    readTime: '8 min read',
    date: 'August 18, 2024',
    icon: '💰'
  },
  {
    id: 'equity-vs-cash-creators-guide',
    title: 'Equity vs Cash: What Creators Should Know',
    excerpt: 'Compare the benefits and risks of equity compensation versus traditional cash sponsorships.',
    readTime: '10 min read',
    date: 'August 15, 2024',
    icon: '⚖️'
  }
];

const recentArticles = [
  {
    id: 'creator-equity-tax-implications',
    title: 'Tax Implications of Creator Equity Deals',
    excerpt: 'Navigate the complex tax landscape of equity compensation.',
    date: 'August 12, 2024'
  },
  {
    id: 'building-creator-portfolio',
    title: 'Building a Diversified Creator Portfolio',
    excerpt: 'How to spread risk across multiple equity partnerships.',
    date: 'August 10, 2024'
  },
  {
    id: 'legal-frameworks-creator-equity',
    title: 'Legal Frameworks for Creator Equity',
    excerpt: 'Understanding contracts and protection mechanisms.',
    date: 'August 8, 2024'
  }
];

const categories = [
  { name: 'Equity Basics', icon: '📈', count: 12, path: '/blog/category/equity-basics' },
  { name: 'Legal & Contracts', icon: '⚖️', count: 8, path: '/blog/category/legal' },
  { name: 'Success Stories', icon: '🌟', count: 15, path: '/blog/category/success-stories' },
  { name: 'Market Trends', icon: '📊', count: 10, path: '/blog/category/trends' },
  { name: 'Tax & Finance', icon: '💼', count: 6, path: '/blog/category/finance' }
];

export const BlogScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta(defaultPageMeta.blog);
    
    // Add structured data
    addStructuredData({
      "@context": "https://schema.org",
      "@type": "Blog",
      "name": "Creator Equity Blog",
      "description": "Expert insights on creator equity partnerships, brand collaboration strategies, and success stories",
      "url": "https://creatormarket.io/blog",
      "publisher": {
        "@type": "Organization",
        "name": "Creator Market"
      }
    });
    
    // Track page view
    trackPageView('/blog', 'Creator Equity Blog | Tips, Strategies & Success Stories');
  }, []);

  return (
    <BlogContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={() => navigate('/')} variant="outline">
          Back to Home
        </Button>
      </Header>

      <HeroSection>
        <HeroTitle>Creator Equity Insights</HeroTitle>
        <HeroSubtitle>
          Expert tips, strategies, and success stories from the world of creator equity partnerships
        </HeroSubtitle>
      </HeroSection>

      <CategoriesSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Explore by Category
        </Typography>
        
        <CategoriesGrid>
          {categories.map((category) => (
            <CategoryCard key={category.name} to={category.path}>
              <CategoryIcon>{category.icon}</CategoryIcon>
              <CategoryTitle>{category.name}</CategoryTitle>
              <CategoryCount>{category.count} articles</CategoryCount>
            </CategoryCard>
          ))}
        </CategoriesGrid>
      </CategoriesSection>

      <FeaturedSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Featured Articles
        </Typography>
        
        <FeaturedGrid>
          {featuredArticles.map((article) => (
            <ArticleCard key={article.id} to={`/blog/${article.id}`}>
              <ArticleImage>
                {article.icon}
              </ArticleImage>
              <ArticleContent>
                <ArticleTitle>{article.title}</ArticleTitle>
                <ArticleExcerpt>{article.excerpt}</ArticleExcerpt>
                <ArticleMeta>
                  <span>{article.date}</span>
                  <ReadTime>{article.readTime}</ReadTime>
                </ArticleMeta>
              </ArticleContent>
            </ArticleCard>
          ))}
        </FeaturedGrid>
      </FeaturedSection>

      <RecentSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Recent Articles
        </Typography>
        
        <RecentGrid>
          {recentArticles.map((article) => (
            <RecentCard key={article.id} to={`/blog/${article.id}`}>
              <RecentTitle>{article.title}</RecentTitle>
              <RecentExcerpt>{article.excerpt}</RecentExcerpt>
              <RecentMeta>{article.date}</RecentMeta>
            </RecentCard>
          ))}
        </RecentGrid>
      </RecentSection>
    </BlogContainer>
  );
};