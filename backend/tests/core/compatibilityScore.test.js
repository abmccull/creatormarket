const {
  clampScore,
  scoreCompatibility,
  canAccessMatch,
} = require('../../src/services/compatibilityScore');

describe('compatibilityScore', () => {
  test('clampScore keeps values between 0 and 100', () => {
    expect(clampScore(-12)).toBe(0);
    expect(clampScore(140)).toBe(100);
    expect(clampScore(55.555)).toBe(55.56);
  });

  test('rewards creators who meet follower and engagement targets', () => {
    const score = scoreCompatibility(
      {
        total_followers: 25000,
        avg_engagement_rate: 4.2,
        youtube_channel_id: 'abc',
      },
      {
        ideal_creator_profile: {
          min_followers: 10000,
          platforms: ['youtube'],
        },
      }
    );

    expect(score).toBeGreaterThan(70);
    expect(score).toBeLessThanOrEqual(100);
  });

  test('penalizes creators below the brand follower floor', () => {
    const low = scoreCompatibility(
      { total_followers: 200, avg_engagement_rate: 0.4 },
      { ideal_creator_profile: { min_followers: 10000, platforms: ['tiktok'] } }
    );
    const high = scoreCompatibility(
      { total_followers: 20000, avg_engagement_rate: 4, tiktok_username: 'creator' },
      { ideal_creator_profile: { min_followers: 10000, platforms: ['tiktok'] } }
    );

    expect(low).toBeLessThan(high);
  });

  test('is deterministic for the same inputs', () => {
    const creator = { total_followers: 5000, avg_engagement_rate: 2.1, youtube_channel_id: 'x' };
    const brand = { ideal_creator_profile: { min_followers: 1000, platforms: ['youtube'] } };
    expect(scoreCompatibility(creator, brand)).toBe(scoreCompatibility(creator, brand));
  });

  test('canAccessMatch allows only the creator or brand on the match', () => {
    const match = { creator_id: 'c1', brand_id: 'b1' };
    expect(canAccessMatch(match, 'c1')).toBe(true);
    expect(canAccessMatch(match, 'b1')).toBe(true);
    expect(canAccessMatch(match, 'other')).toBe(false);
    expect(canAccessMatch(null, 'c1')).toBe(false);
  });
});
