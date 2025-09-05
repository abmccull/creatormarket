import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const NotFoundContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  flex-direction: column;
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

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: ${spacing.xl} ${spacing.lg};
`;

const ErrorCode = styled.div`
  font-size: 8rem;
  font-weight: bold;
  line-height: 1;
  margin-bottom: ${spacing.lg};
  background: linear-gradient(45deg, #FFD700, #FFA500);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 768px) {
    font-size: 6rem;
  }

  @media (max-width: 480px) {
    font-size: 4rem;
  }
`;

const ErrorTitle = styled.h1`
  font-size: 2.5rem;
  margin-bottom: ${spacing.lg};
  font-weight: 600;

  @media (max-width: 768px) {
    font-size: 2rem;
  }

  @media (max-width: 480px) {
    font-size: 1.5rem;
  }
`;

const ErrorMessage = styled.p`
  font-size: 1.25rem;
  margin-bottom: ${spacing.xl};
  opacity: 0.9;
  max-width: 600px;
  line-height: 1.6;

  @media (max-width: 768px) {
    font-size: 1.1rem;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: ${spacing.lg};
  margin-bottom: ${spacing.xl};

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const ActionButton = styled(Button)<{ variant?: 'primary' | 'secondary' }>`
  padding: ${spacing.md} ${spacing.xl};
  font-size: 1.1rem;
  min-width: 180px;
  background: ${props => props.variant === 'secondary' ? 'transparent' : '#FFD700'};
  color: ${props => props.variant === 'secondary' ? 'white' : colors.primary};
  border: 2px solid #FFD700;
  border-radius: 8px;
  font-weight: 600;

  &:hover {
    background: ${props => props.variant === 'secondary' ? '#FFD700' : 'transparent'};
    color: ${props => props.variant === 'secondary' ? colors.primary : 'white'};
    transform: translateY(-2px);
  }
`;

const HelpfulLinks = styled.section`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: ${spacing.xl};
  max-width: 800px;
  margin: 0 auto;
`;

const LinksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${spacing.lg};
  margin-top: ${spacing.lg};
`;

const LinkCard = styled(Link)`
  padding: ${spacing.lg};
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  text-decoration: none;
  color: white;
  text-align: center;
  transition: transform 0.3s ease, background 0.3s ease;
  display: block;

  &:hover {
    transform: translateY(-4px);
    background: rgba(255, 255, 255, 0.2);
  }
`;

const LinkIcon = styled.div`
  font-size: 2rem;
  margin-bottom: ${spacing.sm};
`;

const LinkTitle = styled.h3`
  font-size: 1.1rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
`;

const LinkDescription = styled.p`
  font-size: 0.9rem;
  opacity: 0.8;
  margin: 0;
`;

const SearchSection = styled.section`
  margin-top: ${spacing.xl};
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: ${spacing.md};
  font-size: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  backdrop-filter: blur(10px);

  &::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }

  &:focus {
    outline: none;
    border-color: #FFD700;
  }
`;

const helpfulLinks = [
  {
    to: '/',
    icon: '🏠',
    title: 'Home',
    description: 'Return to our homepage'
  },
  {
    to: '/for-creators',
    icon: '👤',
    title: 'For Creators',
    description: 'Learn about creator equity'
  },
  {
    to: '/for-brands',
    icon: '🏢',
    title: 'For Brands',
    description: 'Find aligned creators'
  },
  {
    to: '/how-it-works',
    icon: '❓',
    title: 'How It Works',
    description: 'Understand the process'
  },
  {
    to: '/blog',
    icon: '📝',
    title: 'Blog',
    description: 'Read our latest insights'
  },
  {
    to: '/resources',
    icon: '📚',
    title: 'Resources',
    description: 'Helpful tools and guides'
  }
];

export const NotFoundScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta({
      title: '404 - Page Not Found | Creator Market',
      description: 'Sorry, the page you are looking for could not be found. Explore Creator Market to find creator equity partnerships and opportunities.',
      canonical: window.location.href
    });
    
    // Track 404 page view
    trackPageView(window.location.pathname, '404 - Page Not Found');
  }, []);

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    window.history.back();
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = formData.get('search') as string;
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <NotFoundContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={handleGoHome} variant="outline">
          Home
        </Button>
      </Header>

      <MainContent>
        <ErrorCode>404</ErrorCode>
        <ErrorTitle>Oops! Page Not Found</ErrorTitle>
        <ErrorMessage>
          The page you're looking for seems to have vanished into the digital void. 
          Don't worry, we'll help you find your way back to creating amazing partnerships!
        </ErrorMessage>

        <ActionButtons>
          <ActionButton onClick={handleGoHome}>
            Go to Homepage
          </ActionButton>
          <ActionButton variant="secondary" onClick={handleGoBack}>
            Go Back
          </ActionButton>
        </ActionButtons>

        <HelpfulLinks>
          <Typography variant="h3" style={{ textAlign: 'center', marginBottom: spacing.lg }}>
            Explore These Popular Pages
          </Typography>
          
          <LinksGrid>
            {helpfulLinks.map((link) => (
              <LinkCard key={link.to} to={link.to}>
                <LinkIcon>{link.icon}</LinkIcon>
                <LinkTitle>{link.title}</LinkTitle>
                <LinkDescription>{link.description}</LinkDescription>
              </LinkCard>
            ))}
          </LinksGrid>
        </HelpfulLinks>

        <SearchSection>
          <Typography variant="h3" style={{ textAlign: 'center', marginBottom: spacing.md }}>
            Or Search for What You Need
          </Typography>
          <form onSubmit={handleSearch}>
            <SearchInput
              type="text"
              name="search"
              placeholder="Search for creators, brands, guides..."
              autoComplete="off"
            />
          </form>
        </SearchSection>
      </MainContent>
    </NotFoundContainer>
  );
};