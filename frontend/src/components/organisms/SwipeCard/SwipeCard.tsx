import React, { forwardRef, useImperativeHandle } from 'react';
import TinderCard from 'react-tinder-card';
import styled from 'styled-components';
import { theme } from '../../../theme';
import { colors } from '../../../theme/colors';
import { SwipeCard as SwipeCardType } from '../../../types';
import { Card } from '../../molecules/Card/Card';
import { Typography } from '../../atoms/Typography/Typography';

export interface SwipeCardRef {
  swipe: (direction: 'left' | 'right') => void;
}

interface SwipeCardProps {
  card: SwipeCardType;
  onSwipeLeft: (card: SwipeCardType) => void;
  onSwipeRight: (card: SwipeCardType) => void;
  isTopCard?: boolean;
  index?: number;
}

const SwipeContainer = styled.div`
  position: absolute;
  width: 90%;
  height: 70%;
  max-width: 400px;
  max-height: 600px;
  left: 50%;
  transform: translateX(-50%);
  cursor: grab;
  
  &:active {
    cursor: grabbing;
  }
  
  @media (max-width: 768px) {
    width: 95%;
    height: 75%;
  }
`;

const CardContent = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: ${theme.spacing.xl}px;
  overflow: hidden;
  
  @media (max-width: 768px) {
    padding: ${theme.spacing.lg}px;
  }
`;

const ProfileImage = styled.img`
  width: 120px;
  height: 120px;
  border-radius: 60px;
  align-self: center;
  margin-bottom: ${theme.spacing.lg}px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  object-fit: cover;
  
  @media (max-width: 768px) {
    width: 100px;
    height: 100px;
    border-radius: 50px;
  }
`;

const BadgeContainer = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: ${theme.spacing.xs}px;
  margin-top: ${theme.spacing.base}px;
`;

const Badge = styled.div`
  background: rgba(102, 126, 234, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(102, 126, 234, 0.3);
  border-radius: ${theme.borderRadius.full}px;
  padding: ${theme.spacing.xs}px ${theme.spacing.sm}px;
`;

const ScoreContainer = styled.div`
  position: absolute;
  top: ${theme.spacing.lg}px;
  right: ${theme.spacing.lg}px;
  background: ${colors.accent};
  border-radius: ${theme.borderRadius.full}px;
  padding: ${theme.spacing.sm}px ${theme.spacing.base}px;
  backdrop-filter: blur(10px);
`;

const SwipeIndicator = styled.div<{ type: 'like' | 'pass'; opacity: number }>`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: ${({ type }) => type === 'like' ? colors.accent : colors.error};
  border-radius: ${theme.borderRadius.base}px;
  padding: ${theme.spacing.base}px ${theme.spacing.xl}px;
  border: 2px solid white;
  opacity: ${({ opacity }) => opacity};
  pointer-events: none;
  transition: opacity 0.1s ease;
`;

const DescriptionText = styled.div`
  margin-top: ${theme.spacing.base}px;
  flex-grow: 1;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
`;

const MatchReasonsText = styled.div`
  margin-top: auto;
  padding-top: ${theme.spacing.lg}px;
`;

export const SwipeCard = forwardRef<SwipeCardRef, SwipeCardProps>(({
  card,
  onSwipeLeft,
  onSwipeRight,
  isTopCard = false,
  index = 0,
}, ref) => {
  const [cardRef, setCardRef] = React.useState<any>(null);
  const [likeOpacity, setLikeOpacity] = React.useState(0);
  const [passOpacity, setPassOpacity] = React.useState(0);

  useImperativeHandle(ref, () => ({
    swipe: (direction: 'left' | 'right') => {
      if (cardRef) {
        cardRef.swipe(direction);
      }
    }
  }));

  const handleSwipe = (direction: string) => {
    if (direction === 'left') {
      onSwipeLeft(card);
    } else if (direction === 'right') {
      onSwipeRight(card);
    }
  };

  const handleCardLeftScreen = () => {
    // Card has completely left the screen
  };

  const getProfileData = () => {
    if (card.type === 'creator') {
      const profile = card.profile as any; // CreatorProfile
      return {
        name: profile.displayName,
        image: profile.avatar,
        description: profile.bio,
        badges: profile.contentCategories,
        metrics: `${profile.audienceMetrics.totalFollowers.toLocaleString()} followers`,
      };
    } else {
      const profile = card.profile as any; // BrandProfile
      return {
        name: profile.companyName,
        image: profile.logo,
        description: profile.description,
        badges: [profile.industry, profile.fundingStage],
        metrics: `${profile.equityOfferRange.min}-${profile.equityOfferRange.max}% equity`,
      };
    }
  };

  const profileData = getProfileData();

  return (
    <TinderCard
      ref={(ref) => setCardRef(ref)}
      onSwipe={handleSwipe}
      onCardLeftScreen={handleCardLeftScreen}
      preventSwipe={['up', 'down']}
      swipeRequirementType="position"
      swipeThreshold={100}
      className="swipe-card"
    >
      <SwipeContainer style={{ zIndex: 1000 - index }}>
        <Card variant="glass" borderRadius="xl" padding="none">
          <CardContent>
            {card.audienceFitScore && (
              <ScoreContainer>
                <Typography variant="buttonSmall" color="textInverse">
                  {card.audienceFitScore}% match
                </Typography>
              </ScoreContainer>
            )}

            <ProfileImage
              src={profileData.image || 'https://via.placeholder.com/120'}
              alt={profileData.name}
            />

            <Typography variant="h3" align="center" color="text">
              {profileData.name}
            </Typography>

            <Typography variant="body2" align="center" color="textSecondary">
              {profileData.metrics}
            </Typography>

            <DescriptionText>
              <Typography variant="body1" align="center" color="text">
                {profileData.description}
              </Typography>
            </DescriptionText>

            <BadgeContainer>
              {profileData.badges.map((badge, index) => (
                <Badge key={index}>
                  <Typography variant="caption" color="primary">
                    {badge}
                  </Typography>
                </Badge>
              ))}
            </BadgeContainer>

            {card.matchReasons.length > 0 && (
              <MatchReasonsText>
                <Typography variant="body2" color="textSecondary">
                  Why this match: {card.matchReasons.join(', ')}
                </Typography>
              </MatchReasonsText>
            )}
          </CardContent>

          {/* Swipe Indicators */}
          <SwipeIndicator type="like" opacity={likeOpacity}>
            <Typography variant="button" color="textInverse">
              LIKE
            </Typography>
          </SwipeIndicator>

          <SwipeIndicator type="pass" opacity={passOpacity}>
            <Typography variant="button" color="textInverse">
              PASS
            </Typography>
          </SwipeIndicator>
        </Card>
      </SwipeContainer>
    </TinderCard>
  );
});