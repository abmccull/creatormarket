/**
 * Deterministic creator-brand compatibility scoring.
 * Returns a score on the 0-100 scale used by matches.match_score.
 */

function clampScore(score) {
  return Math.max(0, Math.min(100, Math.round(score * 100) / 100));
}

function scoreCompatibility(creator = {}, brand = {}) {
  let score = 50;

  const followerCount = Number(creator.total_followers ?? creator.follower_count ?? 0);
  const idealProfile = brand.ideal_creator_profile || brand.ideal_profile || {};
  const idealFollowers = Number(idealProfile.min_followers ?? 1000);

  if (followerCount >= idealFollowers) {
    score += 20;
  } else {
    score -= 10;
  }

  const engagementRate = Number(creator.avg_engagement_rate ?? creator.engagement_rate ?? 0);
  if (engagementRate > 3) {
    score += 15;
  } else if (engagementRate > 1) {
    score += 5;
  }

  const platforms = [];
  if (creator.youtube_channel_id || creator.youtube_id) platforms.push('youtube');
  if (creator.tiktok_username || creator.tiktok_id) platforms.push('tiktok');

  const preferredPlatforms = idealProfile.platforms || brand.preferred_platforms || [];
  if (platforms.some((platform) => preferredPlatforms.includes(platform))) {
    score += 10;
  }

  const targetNiches = idealProfile.target_niches || [];
  if (targetNiches.length === 0) {
    score += 5;
  }

  return clampScore(score);
}

function canAccessMatch(match, userId) {
  if (!match || !userId) return false;
  return match.creator_id === userId || match.brand_id === userId;
}

module.exports = {
  clampScore,
  scoreCompatibility,
  canAccessMatch,
};
