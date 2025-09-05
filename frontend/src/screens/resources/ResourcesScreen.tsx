import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const ResourcesContainer = styled.div`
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

const ResourcesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: ${spacing.xl};
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${spacing.lg};
`;

const ResourceCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  overflow: hidden;
  transition: transform 0.3s ease, background 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    background: rgba(255, 255, 255, 0.15);
  }
`;

const ResourceHeader = styled.div`
  padding: ${spacing.lg} ${spacing.lg} ${spacing.md};
  text-align: center;
`;

const ResourceIcon = styled.div`
  font-size: 3rem;
  margin-bottom: ${spacing.md};
`;

const ResourceTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
  color: #FFD700;
`;

const ResourceDescription = styled.p`
  opacity: 0.9;
  line-height: 1.6;
  margin-bottom: ${spacing.lg};
`;

const ResourceContent = styled.div`
  padding: 0 ${spacing.lg} ${spacing.lg};
`;

const ResourceList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0 0 ${spacing.lg} 0;
`;

const ResourceListItem = styled.li`
  padding: ${spacing.sm} 0;
  position: relative;
  padding-left: ${spacing.lg};
  opacity: 0.9;

  &:before {
    content: "→";
    position: absolute;
    left: 0;
    color: #FFD700;
    font-weight: bold;
  }
`;

const ResourceButton = styled(Button)`
  width: 100%;
  padding: ${spacing.md};
  background: #FFD700;
  color: ${colors.primary};
  border: none;
  border-radius: 8px;
  font-weight: 600;

  &:hover {
    background: #FFC700;
    transform: translateY(-1px);
  }
`;

const DownloadLink = styled.a`
  color: white;
  text-decoration: none;
  padding: ${spacing.sm} ${spacing.md};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  margin: ${spacing.sm} 0;
  display: inline-block;
  transition: background 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    text-decoration: underline;
  }
`;

const ToolsSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
  background: rgba(0, 0, 0, 0.2);
`;

const ToolsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${spacing.lg};
  max-width: 1000px;
  margin: 0 auto;
`;

const ToolCard = styled.div`
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  text-align: center;
`;

const ToolIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: ${spacing.md};
`;

const ToolTitle = styled.h4`
  font-size: 1.25rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
  color: #FFD700;
`;

const ToolDescription = styled.p`
  opacity: 0.9;
  line-height: 1.5;
  margin-bottom: ${spacing.lg};
  font-size: 0.95rem;
`;

const ToolButton = styled(Button)`
  padding: ${spacing.sm} ${spacing.md};
  background: transparent;
  color: white;
  border: 1px solid #FFD700;
  border-radius: 6px;
  font-size: 0.9rem;

  &:hover {
    background: #FFD700;
    color: ${colors.primary};
  }
`;

const FAQSection = styled.section`
  padding: ${spacing.xl} ${spacing.lg};
`;

const FAQContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
`;

const FAQItem = styled.div`
  margin-bottom: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: ${spacing.lg};
  backdrop-filter: blur(10px);
`;

const FAQQuestion = styled.h4`
  font-size: 1.25rem;
  margin-bottom: ${spacing.md};
  color: #FFD700;
  font-weight: 600;
`;

const FAQAnswer = styled.p`
  opacity: 0.9;
  line-height: 1.6;
  margin: 0;
`;

const resources = [
  {
    icon: '📊',
    title: 'Equity Valuation Calculator',
    description: 'Calculate fair equity percentages based on your audience size, engagement, and brand value.',
    items: [
      'Audience size analysis',
      'Engagement rate calculator',
      'Market value estimation',
      'Equity percentage suggestions'
    ],
    buttonText: 'Use Calculator',
    action: 'calculator'
  },
  {
    icon: '📋',
    title: 'Contract Templates',
    description: 'Professional legal templates for creator equity partnerships, reviewed by experienced lawyers.',
    items: [
      'Partnership agreement template',
      'Equity grant documentation',
      'Content licensing agreements',
      'NDA templates'
    ],
    buttonText: 'Download Templates',
    action: 'download'
  },
  {
    icon: '📚',
    title: 'Creator Equity Playbook',
    description: 'Comprehensive guide covering everything from finding partners to managing your equity portfolio.',
    items: [
      '50+ page comprehensive guide',
      'Step-by-step processes',
      'Real case studies',
      'Expert interviews'
    ],
    buttonText: 'Get Playbook',
    action: 'download'
  },
  {
    icon: '💰',
    title: 'Tax Planning Guide',
    description: 'Navigate the complex tax implications of equity compensation with expert guidance.',
    items: [
      'Tax obligation timelines',
      '83(b) election guidance',
      'Capital gains optimization',
      'International considerations'
    ],
    buttonText: 'Download Guide',
    action: 'download'
  }
];

const tools = [
  {
    icon: '📈',
    title: 'Portfolio Tracker',
    description: 'Track all your equity partnerships and their current valuations.',
    action: 'Coming Soon'
  },
  {
    icon: '🔍',
    title: 'Brand Discovery',
    description: 'Find brands that align with your values and audience.',
    action: 'Try Tool'
  },
  {
    icon: '📊',
    title: 'Performance Analytics',
    description: 'Monitor the success of your equity partnerships.',
    action: 'View Analytics'
  },
  {
    icon: '💼',
    title: 'Legal Document Builder',
    description: 'Generate custom legal documents for your partnerships.',
    action: 'Build Documents'
  }
];

const faqs = [
  {
    question: 'What\'s the difference between equity and stock options?',
    answer: 'Equity gives you immediate ownership shares in the company, while stock options give you the right to purchase shares at a predetermined price in the future. Equity typically has immediate value, whereas options only have value if the company\'s valuation exceeds the option price.'
  },
  {
    question: 'How do I know if an equity deal is fair?',
    answer: 'Fair equity deals depend on your audience size, engagement rate, content quality, brand alignment, and the company\'s current valuation. Our valuation calculator can help you determine appropriate equity percentages based on these factors.'
  },
  {
    question: 'What happens to my equity if the company gets acquired?',
    answer: 'In most cases, your equity gets converted to cash or shares in the acquiring company based on the acquisition terms. The exact treatment depends on your equity agreement and whether you hold common or preferred shares.'
  },
  {
    question: 'Do I need a lawyer for equity partnerships?',
    answer: 'While our templates provide a good starting point, we strongly recommend having an experienced lawyer review any equity agreement before signing. The legal and tax implications can be complex and vary by jurisdiction.'
  }
];

export const ResourcesScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta({
      title: 'Creator Equity Resources | Tools, Guides & Templates',
      description: 'Free resources for creator equity partnerships including valuation calculators, contract templates, tax guides, and comprehensive playbooks.',
      keywords: 'creator equity resources, partnership templates, equity calculator, creator tools, legal templates',
      canonical: 'https://creatormarket.io/resources'
    });
    
    // Add structured data
    addStructuredData({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Creator Equity Resources",
      "description": "Free resources and tools for creator equity partnerships",
      "url": "https://creatormarket.io/resources"
    });
    
    // Track page view
    trackPageView('/resources', 'Creator Equity Resources | Tools, Guides & Templates');
  }, []);

  const handleResourceAction = (action: string) => {
    switch (action) {
      case 'calculator':
        navigate('/tools/equity-calculator');
        break;
      case 'download':
        // In a real app, this would trigger a download
        alert('Download would start here');
        break;
      default:
        break;
    }
  };

  return (
    <ResourcesContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={() => navigate('/')} variant="outline">
          Back to Home
        </Button>
      </Header>

      <HeroSection>
        <HeroTitle>Creator Equity Resources</HeroTitle>
        <HeroSubtitle>
          Everything you need to succeed in creator equity partnerships - tools, templates, 
          guides, and expert insights, all completely free.
        </HeroSubtitle>
      </HeroSection>

      <section style={{ padding: `${spacing.xl} ${spacing.lg}` }}>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Essential Resources
        </Typography>
        
        <ResourcesGrid>
          {resources.map((resource) => (
            <ResourceCard key={resource.title}>
              <ResourceHeader>
                <ResourceIcon>{resource.icon}</ResourceIcon>
                <ResourceTitle>{resource.title}</ResourceTitle>
                <ResourceDescription>{resource.description}</ResourceDescription>
              </ResourceHeader>
              
              <ResourceContent>
                <ResourceList>
                  {resource.items.map((item) => (
                    <ResourceListItem key={item}>{item}</ResourceListItem>
                  ))}
                </ResourceList>
                
                <ResourceButton onClick={() => handleResourceAction(resource.action)}>
                  {resource.buttonText}
                </ResourceButton>
              </ResourceContent>
            </ResourceCard>
          ))}
        </ResourcesGrid>
      </section>

      <ToolsSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Creator Tools
        </Typography>
        
        <ToolsGrid>
          {tools.map((tool) => (
            <ToolCard key={tool.title}>
              <ToolIcon>{tool.icon}</ToolIcon>
              <ToolTitle>{tool.title}</ToolTitle>
              <ToolDescription>{tool.description}</ToolDescription>
              <ToolButton>{tool.action}</ToolButton>
            </ToolCard>
          ))}
        </ToolsGrid>
      </ToolsSection>

      <FAQSection>
        <Typography variant="h2" style={{ textAlign: 'center', marginBottom: spacing.xl }}>
          Frequently Asked Questions
        </Typography>
        
        <FAQContainer>
          {faqs.map((faq) => (
            <FAQItem key={faq.question}>
              <FAQQuestion>{faq.question}</FAQQuestion>
              <FAQAnswer>{faq.answer}</FAQAnswer>
            </FAQItem>
          ))}
        </FAQContainer>
      </FAQSection>

      <section style={{ textAlign: 'center', padding: `${spacing.xl} ${spacing.lg}` }}>
        <Typography variant="h2" style={{ marginBottom: spacing.lg }}>
          Need More Help?
        </Typography>
        <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.xl, maxWidth: '600px', margin: '0 auto' }}>
          Join our community of creators and get personalized guidance on your equity partnership journey.
        </Typography>
        
        <Button 
          onClick={() => navigate('/auth/signup?type=creator')}
          style={{ 
            padding: `${spacing.lg} ${spacing.xl}`,
            fontSize: '1.1rem',
            background: '#FFD700',
            color: colors.primary,
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600'
          }}
        >
          Join Creator Market
        </Button>
      </section>
    </ResourcesContainer>
  );
};