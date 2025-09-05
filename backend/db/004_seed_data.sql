-- Seed Data for Creator-Brand Equity Partnership Marketplace
-- Version: 1.0.0
-- Description: Initial seed data for development and testing
-- Author: Database Architecture Team
-- Date: 2025-01-21
-- WARNING: This file contains test data only. Do not run in production.

BEGIN;

-- Create test users
INSERT INTO users (id, email, password_hash, role, first_name, last_name, email_verified, created_at) VALUES
-- Creators
('11111111-1111-1111-1111-111111111111', 'sarah.tech@example.com', '$2b$10$YourHashHere', 'creator', 'Sarah', 'Johnson', TRUE, NOW() - INTERVAL '90 days'),
('22222222-2222-2222-2222-222222222222', 'mike.fitness@example.com', '$2b$10$YourHashHere', 'creator', 'Mike', 'Chen', TRUE, NOW() - INTERVAL '75 days'),
('33333333-3333-3333-3333-333333333333', 'emma.lifestyle@example.com', '$2b$10$YourHashHere', 'creator', 'Emma', 'Williams', TRUE, NOW() - INTERVAL '60 days'),
('44444444-4444-4444-4444-444444444444', 'alex.gaming@example.com', '$2b$10$YourHashHere', 'creator', 'Alex', 'Rodriguez', TRUE, NOW() - INTERVAL '45 days'),
('55555555-5555-5555-5555-555555555555', 'lisa.beauty@example.com', '$2b$10$YourHashHere', 'creator', 'Lisa', 'Kim', TRUE, NOW() - INTERVAL '30 days'),

-- Brands
('66666666-6666-6666-6666-666666666666', 'contact@techstartup.com', '$2b$10$YourHashHere', 'brand', 'John', 'Smith', TRUE, NOW() - INTERVAL '80 days'),
('77777777-7777-7777-7777-777777777777', 'marketing@fitnessbrand.com', '$2b$10$YourHashHere', 'brand', 'Jennifer', 'Davis', TRUE, NOW() - INTERVAL '70 days'),
('88888888-8888-8888-8888-888888888888', 'team@fashionco.com', '$2b$10$YourHashHere', 'brand', 'Robert', 'Taylor', TRUE, NOW() - INTERVAL '55 days'),
('99999999-9999-9999-9999-999999999999', 'hello@gamingstudio.com', '$2b$10$YourHashHere', 'brand', 'Michelle', 'Brown', TRUE, NOW() - INTERVAL '40 days'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'info@beautyproducts.com', '$2b$10$YourHashHere', 'brand', 'David', 'Wilson', TRUE, NOW() - INTERVAL '25 days'),

-- Admin
('00000000-0000-0000-0000-000000000000', 'admin@creatormarket.com', '$2b$10$YourHashHere', 'admin', 'System', 'Admin', TRUE, NOW() - INTERVAL '100 days');

-- Create creator profiles
INSERT INTO creators (
    user_id, display_name, bio, content_categories, primary_platform,
    youtube_channel_id, tiktok_username, instagram_username,
    total_followers, avg_engagement_rate, monthly_views,
    content_frequency, location, languages, is_verified,
    min_equity_percentage, max_equity_percentage, preferred_industries,
    onboarding_completed
) VALUES
(
    '11111111-1111-1111-1111-111111111111',
    'TechWithSarah',
    'Tech educator and software engineer sharing coding tutorials and career advice.',
    ARRAY['Technology', 'Education', 'Career Development'],
    'youtube',
    'UC_TechWithSarah',
    '@techwithsarah',
    '@techwithsarah',
    250000,
    4.5,
    2000000,
    'weekly',
    'San Francisco, CA',
    ARRAY['English', 'Spanish'],
    TRUE,
    2.0,
    10.0,
    ARRAY['Technology', 'Education', 'SaaS'],
    TRUE
),
(
    '22222222-2222-2222-2222-222222222222',
    'FitWithMike',
    'Certified personal trainer helping people achieve their fitness goals through science-based workouts.',
    ARRAY['Fitness', 'Health', 'Nutrition'],
    'tiktok',
    'UC_FitWithMike',
    '@fitwithmike',
    '@fitwithmike',
    500000,
    6.2,
    5000000,
    'daily',
    'Los Angeles, CA',
    ARRAY['English'],
    TRUE,
    3.0,
    15.0,
    ARRAY['Fitness', 'Health', 'Sports'],
    TRUE
),
(
    '33333333-3333-3333-3333-333333333333',
    'EmmaLifestyle',
    'Lifestyle blogger covering fashion, travel, and sustainable living.',
    ARRAY['Lifestyle', 'Fashion', 'Travel', 'Sustainability'],
    'instagram',
    'UC_EmmaLifestyle',
    '@emmalifestyle',
    '@emmalifestyle',
    150000,
    5.8,
    1500000,
    'bi-weekly',
    'New York, NY',
    ARRAY['English', 'French'],
    FALSE,
    1.5,
    8.0,
    ARRAY['Fashion', 'Travel', 'Sustainability'],
    TRUE
),
(
    '44444444-4444-4444-4444-444444444444',
    'AlexGamingPro',
    'Professional gamer and streamer focusing on competitive FPS and strategy games.',
    ARRAY['Gaming', 'Entertainment', 'Technology'],
    'youtube',
    'UC_AlexGamingPro',
    '@alexgamingpro',
    '@alexgamingpro',
    750000,
    7.5,
    10000000,
    'daily',
    'Austin, TX',
    ARRAY['English', 'Korean'],
    TRUE,
    5.0,
    20.0,
    ARRAY['Gaming', 'Technology', 'Entertainment'],
    TRUE
),
(
    '55555555-5555-5555-5555-555555555555',
    'BeautyByLisa',
    'Makeup artist and beauty educator creating tutorials for all skill levels.',
    ARRAY['Beauty', 'Fashion', 'Education'],
    'tiktok',
    'UC_BeautyByLisa',
    '@beautybylisa',
    '@beautybylisa',
    300000,
    8.2,
    3000000,
    'bi-weekly',
    'Miami, FL',
    ARRAY['English', 'Portuguese'],
    FALSE,
    2.5,
    12.0,
    ARRAY['Beauty', 'Fashion', 'Cosmetics'],
    TRUE
);

-- Create brand profiles
INSERT INTO brands (
    user_id, company_name, company_website, industry, sub_industry,
    company_size, funding_stage, headquarters_location, year_founded,
    company_description, mission_statement,
    min_creator_followers, preferred_platforms,
    is_verified, onboarding_completed
) VALUES
(
    '66666666-6666-6666-6666-666666666666',
    'TechStartup Inc.',
    'https://techstartup.com',
    'Technology',
    'SaaS',
    '11-50',
    'series-a',
    'San Francisco, CA',
    2021,
    'AI-powered productivity tools for remote teams.',
    'Making remote work more efficient and enjoyable.',
    100000,
    ARRAY['youtube', 'linkedin'],
    TRUE,
    TRUE
),
(
    '77777777-7777-7777-7777-777777777777',
    'FitnessBrand Co.',
    'https://fitnessbrand.com',
    'Health & Fitness',
    'Fitness Equipment',
    '51-200',
    'series-b',
    'Los Angeles, CA',
    2019,
    'Smart home gym equipment and fitness tracking solutions.',
    'Democratizing access to professional fitness training.',
    200000,
    ARRAY['tiktok', 'instagram', 'youtube'],
    TRUE,
    TRUE
),
(
    '88888888-8888-8888-8888-888888888888',
    'Fashion Forward',
    'https://fashionforward.com',
    'Fashion',
    'Sustainable Fashion',
    '11-50',
    'seed',
    'New York, NY',
    2022,
    'Sustainable and ethically-sourced fashion for the modern consumer.',
    'Fashion that doesn''t cost the earth.',
    50000,
    ARRAY['instagram', 'tiktok'],
    FALSE,
    TRUE
),
(
    '99999999-9999-9999-9999-999999999999',
    'Gaming Studio X',
    'https://gamingstudiox.com',
    'Gaming',
    'Mobile Gaming',
    '201-500',
    'series-c',
    'Austin, TX',
    2018,
    'Creating immersive mobile gaming experiences.',
    'Games that bring people together.',
    500000,
    ARRAY['youtube', 'twitch'],
    TRUE,
    TRUE
),
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    'Beauty Products Plus',
    'https://beautyproductsplus.com',
    'Beauty',
    'Skincare',
    '11-50',
    'series-a',
    'Miami, FL',
    2020,
    'Natural and organic skincare products for all skin types.',
    'Beauty through nature and science.',
    100000,
    ARRAY['tiktok', 'instagram', 'youtube'],
    FALSE,
    TRUE
);

-- Create preferences
INSERT INTO creator_preferences (creator_id, preferred_brand_size, preferred_funding_stages, auto_match_enabled)
SELECT user_id, 
       ARRAY['11-50', '51-200'],
       ARRAY['seed', 'series-a', 'series-b'],
       TRUE
FROM creators;

INSERT INTO brand_preferences (brand_id, min_engagement_rate, preferred_content_categories, auto_match_enabled)
SELECT user_id,
       3.0,
       ARRAY['Technology', 'Lifestyle', 'Education'],
       TRUE
FROM brands;

-- Create sample social metrics
INSERT INTO social_metrics (
    creator_id, platform, metric_date, followers_count, views_count,
    likes_count, comments_count, shares_count, engagement_rate
)
SELECT 
    c.user_id,
    'youtube',
    CURRENT_DATE - (n || ' days')::INTERVAL,
    c.total_followers + (RANDOM() * 10000)::INT,
    c.monthly_views / 30 + (RANDOM() * 50000)::INT,
    (c.monthly_views / 30 * 0.1 + RANDOM() * 5000)::INT,
    (c.monthly_views / 30 * 0.01 + RANDOM() * 500)::INT,
    (c.monthly_views / 30 * 0.005 + RANDOM() * 250)::INT,
    c.avg_engagement_rate + (RANDOM() * 2 - 1)
FROM creators c
CROSS JOIN generate_series(0, 30) AS n
WHERE c.youtube_channel_id IS NOT NULL;

-- Create sample matches
INSERT INTO matches (
    id, creator_id, brand_id, match_score, status,
    creator_decision, brand_decision, created_at
) VALUES
-- Accepted matches
('m1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', 85.5, 'accepted', 'liked', 'liked', NOW() - INTERVAL '10 days'),
('m2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', '77777777-7777-7777-7777-777777777777', 92.0, 'accepted', 'liked', 'liked', NOW() - INTERVAL '8 days'),

-- Pending matches
('m3333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', '88888888-8888-8888-8888-888888888888', 78.5, 'pending', 'liked', NULL, NOW() - INTERVAL '5 days'),
('m4444444-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444444', '99999999-9999-9999-9999-999999999999', 88.0, 'pending', NULL, 'liked', NOW() - INTERVAL '3 days'),

-- Rejected matches
('m5555555-5555-5555-5555-555555555555', '55555555-5555-5555-5555-555555555555', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 65.0, 'rejected', 'passed', 'liked', NOW() - INTERVAL '7 days');

-- Create sample negotiations for accepted matches
INSERT INTO negotiations (id, match_id, status, created_at) VALUES
('n1111111-1111-1111-1111-111111111111', 'm1111111-1111-1111-1111-111111111111', 'active', NOW() - INTERVAL '9 days'),
('n2222222-2222-2222-2222-222222222222', 'm2222222-2222-2222-2222-222222222222', 'active', NOW() - INTERVAL '7 days');

-- Create sample negotiation messages
INSERT INTO negotiation_messages (negotiation_id, sender_id, content, created_at) VALUES
('n1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Hi! I''m excited about the possibility of partnering with TechStartup Inc.', NOW() - INTERVAL '9 days'),
('n1111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', 'Great to connect! We love your tech content and think there''s great synergy here.', NOW() - INTERVAL '9 days' + INTERVAL '2 hours'),
('n1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'I typically look for 5-7% equity for long-term partnerships. What are your thoughts?', NOW() - INTERVAL '8 days'),
('n1111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', 'That seems reasonable. Let''s discuss the specific deliverables and milestones.', NOW() - INTERVAL '8 days' + INTERVAL '3 hours');

-- Create sample agreements
INSERT INTO agreements (
    id, match_id, negotiation_id, agreement_number, status,
    agreement_type, equity_percentage, start_date, created_at
) VALUES
(
    'a1111111-1111-1111-1111-111111111111',
    'm1111111-1111-1111-1111-111111111111',
    'n1111111-1111-1111-1111-111111111111',
    'AGR-2025-00001',
    'draft',
    'equity',
    6.5,
    CURRENT_DATE + INTERVAL '30 days',
    NOW() - INTERVAL '5 days'
);

-- Create initial admin metrics
INSERT INTO admin_metrics (
    metric_date, total_users, total_creators, total_brands,
    new_users_daily, total_matches, successful_matches,
    match_success_rate, avg_match_score
)
SELECT 
    CURRENT_DATE - n,
    11,
    5,
    5,
    CASE WHEN n % 3 = 0 THEN 1 ELSE 0 END,
    5,
    2,
    40.0,
    78.8
FROM generate_series(0, 7) AS n;

-- Update aggregated metrics
SELECT update_creator_aggregated_metrics(user_id) FROM creators;

COMMIT;

-- Verification queries
SELECT 'Users created:' AS check, COUNT(*) AS count FROM users
UNION ALL
SELECT 'Creators created:', COUNT(*) FROM creators
UNION ALL
SELECT 'Brands created:', COUNT(*) FROM brands
UNION ALL
SELECT 'Matches created:', COUNT(*) FROM matches
UNION ALL
SELECT 'Negotiations created:', COUNT(*) FROM negotiations
UNION ALL
SELECT 'Social metrics created:', COUNT(*) FROM social_metrics;