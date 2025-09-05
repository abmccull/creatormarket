// Content Index for Creator-Brand Equity Partnership Marketplace

// Landing Page Content
export { landingPageCopy } from './landing-page-copy.js';

// How It Works Content
export { howItWorksContent } from './how-it-works.js';

// Success Stories Content
export { successStories } from './success-stories.js';

// FAQ Content
export { faqContent } from './faq.js';

// Blog Posts
export { creatorEconomyEvolutionPost } from './blog/creator-economy-evolution.js';
export { startupsEquityNotCashPost } from './blog/startups-equity-not-cash.js';
export { creatorsMillionairesEquityPost } from './blog/creators-millionaires-equity.js';

// Content categories for easy organization
export const contentCategories = {
  marketing: {
    landingPage: 'landing-page-copy',
    howItWorks: 'how-it-works',
    successStories: 'success-stories',
    faq: 'faq'
  },
  blog: {
    creatorEconomyEvolution: 'blog/creator-economy-evolution',
    startupsEquityNotCash: 'blog/startups-equity-not-cash', 
    creatorsMillionairesEquity: 'blog/creators-millionaires-equity'
  }
};

// SEO metadata for all content
export const seoMetadata = {
  site: {
    name: "Creator Market",
    description: "The first marketplace where creators earn equity in the brands they promote. Build a portfolio of ownership, not just one-time payments.",
    url: "https://creatormarket.com",
    twitter: "@CreatorMarket",
    logo: "/logo.png"
  },
  pages: {
    home: {
      title: "Turn One-Off Sponsorships Into Long-Term Wealth | Creator Market",
      description: "The first marketplace where creators earn equity in brands they promote. Build wealth through ownership, not just one-time payments. Join 5,000+ creators and brands.",
      keywords: "creator equity, influencer investing, brand partnerships, creator wealth, equity marketplace"
    },
    howItWorks: {
      title: "How Creator Equity Partnerships Work | Creator Market",
      description: "Learn how to build wealth through equity partnerships. From AI matching to legal agreements, discover how creators and brands create lasting partnerships.",
      keywords: "creator equity process, how equity partnerships work, creator investing guide"
    },
    successStories: {
      title: "Creator Success Stories - From Sponsorships to Millionaire | Creator Market",
      description: "Real stories of creators who built million-dollar portfolios through equity partnerships. See how they turned influence into ownership and wealth.",
      keywords: "creator success stories, creator millionaires, equity partnership results"
    },
    faq: {
      title: "Creator Equity Partnerships FAQ | Creator Market",
      description: "Everything you need to know about creator equity partnerships. Get answers about equity percentages, legal requirements, and how to get started.",
      keywords: "creator equity FAQ, equity partnership questions, how much equity for creators"
    }
  }
};

// Content delivery helpers
export const getContentByType = (type) => {
  const contentMap = {
    'landing-page': landingPageCopy,
    'how-it-works': howItWorksContent,
    'success-stories': successStories,
    'faq': faqContent,
    'blog-creator-economy': creatorEconomyEvolutionPost,
    'blog-startups-equity': startupsEquityNotCashPost,
    'blog-millionaires': creatorsMillionairesEquityPost
  };
  
  return contentMap[type] || null;
};

export const getAllBlogPosts = () => [
  creatorEconomyEvolutionPost,
  startupsEquityNotCashPost,
  creatorsMillionairesEquityPost
];

export const getBlogPostBySlug = (slug) => {
  const posts = getAllBlogPosts();
  return posts.find(post => post.metadata.slug === slug);
};