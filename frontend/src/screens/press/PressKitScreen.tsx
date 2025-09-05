import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '../../components/atoms';
import { updatePageMeta, addStructuredData, trackPageView } from '../../utils/seoUtils';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const PressContainer = styled.div`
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

const ContentSection = styled.section`
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 ${spacing.lg} ${spacing.xl};
`;

const SectionCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  padding: ${spacing.xl};
  margin-bottom: ${spacing.xl};
`;

const SectionTitle = styled.h3`
  font-size: 1.8rem;
  margin-bottom: ${spacing.lg};
  color: #FFD700;
  font-weight: 600;
`;

const CompanyInfo = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${spacing.lg};
  margin-bottom: ${spacing.xl};
`;

const InfoCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: ${spacing.lg};
  backdrop-filter: blur(10px);
`;

const InfoTitle = styled.h4`
  font-size: 1.25rem;
  margin-bottom: ${spacing.md};
  color: #FFA500;
  font-weight: 600;
`;

const InfoText = styled.p`
  opacity: 0.9;
  line-height: 1.6;
  margin: 0;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${spacing.lg};
  margin: ${spacing.lg} 0;
`;

const StatCard = styled.div`
  text-align: center;
  padding: ${spacing.lg};
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  color: #FFD700;
  margin-bottom: ${spacing.sm};
`;

const StatLabel = styled.div`
  opacity: 0.9;
  font-size: 1rem;
`;

const DownloadSection = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${spacing.lg};
  margin: ${spacing.lg} 0;
`;

const DownloadCard = styled.div`
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  padding: ${spacing.lg};
  text-align: center;
`;

const DownloadIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: ${spacing.md};
`;

const DownloadTitle = styled.h5`
  font-size: 1.1rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
`;

const DownloadDescription = styled.p`
  opacity: 0.8;
  font-size: 0.9rem;
  margin-bottom: ${spacing.md};
`;

const DownloadButton = styled(Button)`
  padding: ${spacing.sm} ${spacing.md};
  background: #FFD700;
  color: ${colors.primary};
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;

  &:hover {
    background: #FFC700;
  }
`;

const TeamGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${spacing.lg};
  margin: ${spacing.lg} 0;
`;

const TeamCard = styled.div`
  text-align: center;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  padding: ${spacing.lg};
`;

const TeamPhoto = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(45deg, #FFD700, #FFA500);
  margin: 0 auto ${spacing.md};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
`;

const TeamName = styled.h5`
  font-size: 1.1rem;
  margin-bottom: ${spacing.sm};
  font-weight: 600;
`;

const TeamRole = styled.p`
  opacity: 0.8;
  font-size: 0.9rem;
  margin-bottom: ${spacing.sm};
`;

const TeamEmail = styled.a`
  color: #FFD700;
  text-decoration: none;
  font-size: 0.9rem;

  &:hover {
    text-decoration: underline;
  }
`;

const ContactSection = styled.div`
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  padding: ${spacing.xl};
  text-align: center;
`;

const ContactTitle = styled.h4`
  font-size: 1.5rem;
  margin-bottom: ${spacing.lg};
  color: #FFD700;
`;

const ContactInfo = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${spacing.lg};
  margin-bottom: ${spacing.lg};
`;

const ContactCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: ${spacing.lg};
`;

const ContactType = styled.h5`
  font-size: 1.1rem;
  margin-bottom: ${spacing.sm};
  color: #FFA500;
`;

const ContactDetails = styled.p`
  opacity: 0.9;
  margin: 0;
`;

const companyStats = [
  { number: '500+', label: 'Active Creators' },
  { number: '150+', label: 'Partner Brands' },
  { number: '$2M+', label: 'Equity Distributed' },
  { number: '95%', label: 'Success Rate' }
];

const downloadAssets = [
  {
    icon: '🎨',
    title: 'Brand Assets',
    description: 'Logos, colors, and brand guidelines',
    filename: 'creator-market-brand-assets.zip'
  },
  {
    icon: '📷',
    title: 'High-Res Photos',
    description: 'Product screenshots and team photos',
    filename: 'creator-market-photos.zip'
  },
  {
    icon: '📊',
    title: 'Company Fact Sheet',
    description: 'Key statistics and company overview',
    filename: 'creator-market-fact-sheet.pdf'
  },
  {
    icon: '📰',
    title: 'Press Releases',
    description: 'Recent announcements and news',
    filename: 'creator-market-press-releases.zip'
  }
];

const teamMembers = [
  {
    name: 'Sarah Johnson',
    role: 'CEO & Co-Founder',
    email: 'sarah@creatormarket.io',
    avatar: '👩‍💼'
  },
  {
    name: 'Mike Chen',
    role: 'CTO & Co-Founder',
    email: 'mike@creatormarket.io',
    avatar: '👨‍💻'
  },
  {
    name: 'Lisa Rodriguez',
    role: 'VP of Marketing',
    email: 'lisa@creatormarket.io',
    avatar: '👩‍🎨'
  },
  {
    name: 'David Kim',
    role: 'VP of Partnerships',
    email: 'david@creatormarket.io',
    avatar: '👨‍💼'
  }
];

export const PressKitScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Update SEO meta tags
    updatePageMeta({
      title: 'Press Kit | Creator Market Media Resources',
      description: 'Media resources for Creator Market including brand assets, company information, team bios, and press contacts. Download high-quality assets for media coverage.',
      keywords: 'creator market press kit, media resources, brand assets, press contacts, company information',
      canonical: 'https://creatormarket.io/press-kit'
    });
    
    // Add structured data
    addStructuredData({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "Creator Market Press Kit",
      "description": "Media resources and press information for Creator Market",
      "url": "https://creatormarket.io/press-kit"
    });
    
    // Track page view
    trackPageView('/press-kit', 'Press Kit | Creator Market Media Resources');
  }, []);

  const handleDownload = (filename: string) => {
    // In a real app, this would trigger a download
    alert(`Download ${filename} would start here`);
  };

  return (
    <PressContainer>
      <Header>
        <Logo>Creator Market</Logo>
        <Button onClick={() => navigate('/')} variant="outline">
          Back to Home
        </Button>
      </Header>

      <HeroSection>
        <HeroTitle>Press Kit</HeroTitle>
        <HeroSubtitle>
          Media resources, company information, and high-quality assets for journalists, 
          bloggers, and media professionals covering Creator Market.
        </HeroSubtitle>
      </HeroSection>

      <ContentSection>
        <SectionCard>
          <SectionTitle>About Creator Market</SectionTitle>
          
          <CompanyInfo>
            <InfoCard>
              <InfoTitle>Company Overview</InfoTitle>
              <InfoText>
                Creator Market is the leading platform connecting creators and brands for equity partnerships. 
                We're transforming the creator economy by enabling authentic, long-term relationships that 
                build wealth for creators and drive growth for brands.
              </InfoText>
            </InfoCard>

            <InfoCard>
              <InfoTitle>Mission Statement</InfoTitle>
              <InfoText>
                To empower creators to build generational wealth through strategic equity partnerships 
                while helping brands find authentic advocates who truly believe in their mission.
              </InfoText>
            </InfoCard>

            <InfoCard>
              <InfoTitle>Founded</InfoTitle>
              <InfoText>
                2024 in San Francisco, California. Founded by experienced entrepreneurs with backgrounds 
                in creator economy, fintech, and marketplace platforms.
              </InfoText>
            </InfoCard>

            <InfoCard>
              <InfoTitle>Industry</InfoTitle>
              <InfoText>
                Creator Economy, Influencer Marketing, Equity Platforms, Digital Marketplaces, 
                Financial Technology
              </InfoText>
            </InfoCard>
          </CompanyInfo>

          <Typography variant="h4" style={{ marginBottom: spacing.lg, color: '#FFA500' }}>
            Key Statistics
          </Typography>
          
          <StatsGrid>
            {companyStats.map((stat) => (
              <StatCard key={stat.label}>
                <StatNumber>{stat.number}</StatNumber>
                <StatLabel>{stat.label}</StatLabel>
              </StatCard>
            ))}
          </StatsGrid>
        </SectionCard>

        <SectionCard>
          <SectionTitle>Download Assets</SectionTitle>
          <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.lg }}>
            High-quality brand assets, photos, and documents for media use. All assets are available 
            for editorial use with proper attribution.
          </Typography>
          
          <DownloadSection>
            {downloadAssets.map((asset) => (
              <DownloadCard key={asset.title}>
                <DownloadIcon>{asset.icon}</DownloadIcon>
                <DownloadTitle>{asset.title}</DownloadTitle>
                <DownloadDescription>{asset.description}</DownloadDescription>
                <DownloadButton onClick={() => handleDownload(asset.filename)}>
                  Download
                </DownloadButton>
              </DownloadCard>
            ))}
          </DownloadSection>
        </SectionCard>

        <SectionCard>
          <SectionTitle>Leadership Team</SectionTitle>
          <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.lg }}>
            Meet the team building the future of creator-brand partnerships. Available for interviews 
            and expert commentary on creator economy trends.
          </Typography>
          
          <TeamGrid>
            {teamMembers.map((member) => (
              <TeamCard key={member.name}>
                <TeamPhoto>{member.avatar}</TeamPhoto>
                <TeamName>{member.name}</TeamName>
                <TeamRole>{member.role}</TeamRole>
                <TeamEmail href={`mailto:${member.email}`}>
                  {member.email}
                </TeamEmail>
              </TeamCard>
            ))}
          </TeamGrid>
        </SectionCard>

        <SectionCard>
          <ContactSection>
            <ContactTitle>Media Contacts</ContactTitle>
            <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.lg }}>
              For press inquiries, interview requests, or additional information, please contact our media team.
            </Typography>
            
            <ContactInfo>
              <ContactCard>
                <ContactType>Press Inquiries</ContactType>
                <ContactDetails>
                  press@creatormarket.io<br />
                  +1 (555) 123-4567
                </ContactDetails>
              </ContactCard>

              <ContactCard>
                <ContactType>Partnership Inquiries</ContactType>
                <ContactDetails>
                  partnerships@creatormarket.io<br />
                  +1 (555) 123-4568
                </ContactDetails>
              </ContactCard>

              <ContactCard>
                <ContactType>General Inquiries</ContactType>
                <ContactDetails>
                  hello@creatormarket.io<br />
                  +1 (555) 123-4569
                </ContactDetails>
              </ContactCard>
            </ContactInfo>

            <Typography variant="body2" style={{ opacity: 0.8 }}>
              Response time: We typically respond to media inquiries within 2-4 hours during business hours (9 AM - 6 PM PST).
            </Typography>
          </ContactSection>
        </SectionCard>

        <SectionCard>
          <SectionTitle>Recent Coverage</SectionTitle>
          <Typography variant="body1" style={{ opacity: 0.9, marginBottom: spacing.lg }}>
            Creator Market has been featured in leading publications covering the creator economy, 
            fintech, and startup ecosystems.
          </Typography>
          
          <Typography variant="body2" style={{ opacity: 0.8 }}>
            For the latest press coverage and media mentions, please contact our press team at press@creatormarket.io.
          </Typography>
        </SectionCard>
      </ContentSection>
    </PressContainer>
  );
};