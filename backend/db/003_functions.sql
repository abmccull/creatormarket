-- Database Functions and Stored Procedures for Creator-Brand Equity Partnership Marketplace
-- Version: 1.0.0
-- Description: Business logic functions, triggers, and stored procedures
-- Author: Database Architecture Team
-- Date: 2025-01-21

-- ============================================
-- USER MANAGEMENT FUNCTIONS
-- ============================================

-- Function to create a new user with profile
CREATE OR REPLACE FUNCTION create_user_with_profile(
    p_email VARCHAR(255),
    p_password_hash TEXT,
    p_role user_role,
    p_first_name VARCHAR(100) DEFAULT NULL,
    p_last_name VARCHAR(100) DEFAULT NULL,
    p_profile_data JSONB DEFAULT '{}'
) RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Insert user
    INSERT INTO users (email, password_hash, role, first_name, last_name)
    VALUES (p_email, p_password_hash, p_role, p_first_name, p_last_name)
    RETURNING id INTO v_user_id;
    
    -- Create role-specific profile
    IF p_role = 'creator' THEN
        INSERT INTO creators (user_id, display_name, bio)
        VALUES (
            v_user_id,
            COALESCE(p_profile_data->>'display_name', p_first_name || ' ' || p_last_name),
            p_profile_data->>'bio'
        );
        
        -- Initialize creator preferences
        INSERT INTO creator_preferences (creator_id)
        VALUES (v_user_id);
        
    ELSIF p_role = 'brand' THEN
        INSERT INTO brands (user_id, company_name, company_description)
        VALUES (
            v_user_id,
            p_profile_data->>'company_name',
            p_profile_data->>'company_description'
        );
        
        -- Initialize brand preferences
        INSERT INTO brand_preferences (brand_id)
        VALUES (v_user_id);
    END IF;
    
    RETURN v_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to soft delete user (GDPR compliance)
CREATE OR REPLACE FUNCTION soft_delete_user(p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE users 
    SET 
        is_deleted = TRUE,
        deleted_at = NOW(),
        email = 'deleted_' || p_user_id || '@deleted.com',
        first_name = 'Deleted',
        last_name = 'User',
        phone = NULL,
        avatar_url = NULL,
        password_hash = 'DELETED',
        metadata = '{}'
    WHERE id = p_user_id;
    
    -- Anonymize creator data
    UPDATE creators 
    SET 
        display_name = 'Deleted Creator',
        bio = NULL,
        youtube_channel_id = NULL,
        tiktok_username = NULL,
        instagram_username = NULL,
        portfolio_url = NULL,
        media_kit_url = NULL,
        audience_demographics = '{}'
    WHERE user_id = p_user_id;
    
    -- Anonymize brand data
    UPDATE brands 
    SET 
        company_name = 'Deleted Company',
        company_website = NULL,
        company_description = NULL,
        mission_statement = NULL,
        target_audience = '{}',
        ideal_creator_profile = '{}',
        previous_partnerships = '[]'
    WHERE user_id = p_user_id;
    
    -- Revoke all sessions
    UPDATE user_sessions 
    SET revoked_at = NOW() 
    WHERE user_id = p_user_id AND revoked_at IS NULL;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- MATCHING ALGORITHM FUNCTIONS
-- ============================================

-- Function to calculate match score between creator and brand
CREATE OR REPLACE FUNCTION calculate_match_score(
    p_creator_id UUID,
    p_brand_id UUID
) RETURNS DECIMAL(5,2) AS $$
DECLARE
    v_score DECIMAL(5,2) := 0;
    v_creator creators%ROWTYPE;
    v_brand brands%ROWTYPE;
    v_creator_prefs creator_preferences%ROWTYPE;
    v_brand_prefs brand_preferences%ROWTYPE;
    v_engagement_score DECIMAL(5,2) := 0;
    v_audience_score DECIMAL(5,2) := 0;
    v_industry_score DECIMAL(5,2) := 0;
    v_platform_score DECIMAL(5,2) := 0;
    v_location_score DECIMAL(5,2) := 0;
BEGIN
    -- Get creator and brand data
    SELECT * INTO v_creator FROM creators WHERE user_id = p_creator_id;
    SELECT * INTO v_brand FROM brands WHERE user_id = p_brand_id;
    SELECT * INTO v_creator_prefs FROM creator_preferences WHERE creator_id = p_creator_id;
    SELECT * INTO v_brand_prefs FROM brand_preferences WHERE brand_id = p_brand_id;
    
    -- Calculate engagement score (25% weight)
    IF v_creator.avg_engagement_rate >= COALESCE(v_brand_prefs.min_engagement_rate, 0) AND
       (v_brand_prefs.max_engagement_rate IS NULL OR v_creator.avg_engagement_rate <= v_brand_prefs.max_engagement_rate) THEN
        v_engagement_score := 25;
    ELSE
        v_engagement_score := GREATEST(0, 25 - ABS(v_creator.avg_engagement_rate - COALESCE(v_brand_prefs.min_engagement_rate, v_creator.avg_engagement_rate)) * 2);
    END IF;
    
    -- Calculate audience match score (25% weight)
    IF v_creator.total_followers >= COALESCE(v_brand.min_creator_followers, 0) THEN
        v_audience_score := 25;
    ELSE
        v_audience_score := (v_creator.total_followers::DECIMAL / GREATEST(v_brand.min_creator_followers, 1)) * 25;
    END IF;
    
    -- Calculate industry match score (20% weight)
    IF v_creator.preferred_industries && ARRAY[v_brand.industry] THEN
        v_industry_score := 20;
    ELSIF NOT (v_creator_prefs.excluded_industries && ARRAY[v_brand.industry]) THEN
        v_industry_score := 10;
    END IF;
    
    -- Calculate platform match score (15% weight)
    IF v_brand.preferred_platforms @> ARRAY[v_creator.primary_platform] THEN
        v_platform_score := 15;
    ELSIF v_brand.preferred_platforms IS NULL OR array_length(v_brand.preferred_platforms, 1) = 0 THEN
        v_platform_score := 10;
    END IF;
    
    -- Calculate location score (15% weight)
    IF v_creator.location = v_brand.headquarters_location THEN
        v_location_score := 15;
    ELSIF v_creator.location IS NOT NULL AND v_brand.headquarters_location IS NOT NULL THEN
        -- Simple proximity scoring (could be enhanced with geocoding)
        v_location_score := 7.5;
    END IF;
    
    -- Calculate total score
    v_score := v_engagement_score + v_audience_score + v_industry_score + v_platform_score + v_location_score;
    
    -- Apply verification bonus
    IF v_creator.is_verified AND v_brand.is_verified THEN
        v_score := LEAST(100, v_score + 10);
    ELSIF v_creator.is_verified OR v_brand.is_verified THEN
        v_score := LEAST(100, v_score + 5);
    END IF;
    
    RETURN v_score;
END;
$$ LANGUAGE plpgsql;

-- Function to generate matches for a user
CREATE OR REPLACE FUNCTION generate_matches_for_user(
    p_user_id UUID,
    p_limit INTEGER DEFAULT 10
) RETURNS TABLE (
    match_id UUID,
    other_user_id UUID,
    score DECIMAL(5,2)
) AS $$
DECLARE
    v_user_role user_role;
BEGIN
    -- Get user role
    SELECT role INTO v_user_role FROM users WHERE id = p_user_id;
    
    IF v_user_role = 'creator' THEN
        RETURN QUERY
        WITH potential_matches AS (
            SELECT 
                b.user_id AS brand_id,
                calculate_match_score(p_user_id, b.user_id) AS match_score
            FROM brands b
            JOIN users u ON u.id = b.user_id
            WHERE u.is_active = TRUE 
            AND u.is_deleted = FALSE
            AND NOT EXISTS (
                SELECT 1 FROM matches m 
                WHERE m.creator_id = p_user_id 
                AND m.brand_id = b.user_id
            )
        )
        INSERT INTO matches (creator_id, brand_id, match_score, status)
        SELECT 
            p_user_id,
            brand_id,
            match_score,
            'pending'
        FROM potential_matches
        WHERE match_score >= 40 -- Minimum threshold
        ORDER BY match_score DESC
        LIMIT p_limit
        RETURNING id, brand_id, match_score;
        
    ELSIF v_user_role = 'brand' THEN
        RETURN QUERY
        WITH potential_matches AS (
            SELECT 
                c.user_id AS creator_id,
                calculate_match_score(c.user_id, p_user_id) AS match_score
            FROM creators c
            JOIN users u ON u.id = c.user_id
            WHERE u.is_active = TRUE 
            AND u.is_deleted = FALSE
            AND NOT EXISTS (
                SELECT 1 FROM matches m 
                WHERE m.creator_id = c.user_id 
                AND m.brand_id = p_user_id
            )
        )
        INSERT INTO matches (creator_id, brand_id, match_score, status)
        SELECT 
            creator_id,
            p_user_id,
            match_score,
            'pending'
        FROM potential_matches
        WHERE match_score >= 40
        ORDER BY match_score DESC
        LIMIT p_limit
        RETURNING id, creator_id, match_score;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- NEGOTIATION FUNCTIONS
-- ============================================

-- Function to start a negotiation
CREATE OR REPLACE FUNCTION start_negotiation(p_match_id UUID)
RETURNS UUID AS $$
DECLARE
    v_negotiation_id UUID;
    v_match matches%ROWTYPE;
BEGIN
    -- Get match details
    SELECT * INTO v_match FROM matches WHERE id = p_match_id;
    
    -- Check if both parties have accepted
    IF v_match.status != 'accepted' OR 
       v_match.creator_decision != 'liked' OR 
       v_match.brand_decision != 'liked' THEN
        RAISE EXCEPTION 'Both parties must accept the match before negotiation';
    END IF;
    
    -- Check if negotiation already exists
    SELECT id INTO v_negotiation_id FROM negotiations WHERE match_id = p_match_id;
    
    IF v_negotiation_id IS NOT NULL THEN
        RETURN v_negotiation_id;
    END IF;
    
    -- Create new negotiation
    INSERT INTO negotiations (match_id, status)
    VALUES (p_match_id, 'active')
    RETURNING id INTO v_negotiation_id;
    
    -- Send system message
    INSERT INTO negotiation_messages (
        negotiation_id, 
        sender_id, 
        message_type, 
        content
    )
    VALUES (
        v_negotiation_id,
        '00000000-0000-0000-0000-000000000000'::UUID, -- System user
        'system',
        'Negotiation started. You can now discuss partnership terms.'
    );
    
    RETURN v_negotiation_id;
END;
$$ LANGUAGE plpgsql;

-- Function to create an agreement from negotiation
CREATE OR REPLACE FUNCTION create_agreement_from_negotiation(
    p_negotiation_id UUID,
    p_terms JSONB
) RETURNS UUID AS $$
DECLARE
    v_agreement_id UUID;
    v_match_id UUID;
    v_agreement_number VARCHAR(50);
BEGIN
    -- Get match ID
    SELECT match_id INTO v_match_id FROM negotiations WHERE id = p_negotiation_id;
    
    -- Generate agreement number
    SELECT 'AGR-' || EXTRACT(YEAR FROM NOW()) || '-' || LPAD(
        (COUNT(*) + 1)::TEXT, 5, '0'
    ) INTO v_agreement_number
    FROM agreements
    WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM NOW());
    
    -- Create agreement
    INSERT INTO agreements (
        match_id,
        negotiation_id,
        agreement_number,
        status,
        agreement_type,
        terms,
        equity_percentage,
        revenue_share_percentage
    )
    VALUES (
        v_match_id,
        p_negotiation_id,
        v_agreement_number,
        'draft',
        p_terms->>'agreement_type',
        p_terms,
        (p_terms->>'equity_percentage')::DECIMAL,
        (p_terms->>'revenue_share_percentage')::DECIMAL
    )
    RETURNING id INTO v_agreement_id;
    
    -- Create first version
    INSERT INTO agreement_versions (
        agreement_id,
        version_number,
        terms,
        changes_summary
    )
    VALUES (
        v_agreement_id,
        1,
        p_terms,
        'Initial agreement draft'
    );
    
    -- Update negotiation status
    UPDATE negotiations 
    SET status = 'completed' 
    WHERE id = p_negotiation_id;
    
    RETURN v_agreement_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SOCIAL METRICS FUNCTIONS
-- ============================================

-- Function to import social metrics batch
CREATE OR REPLACE FUNCTION import_social_metrics_batch(
    p_metrics JSONB[]
) RETURNS INTEGER AS $$
DECLARE
    v_metric JSONB;
    v_count INTEGER := 0;
BEGIN
    FOREACH v_metric IN ARRAY p_metrics
    LOOP
        INSERT INTO social_metrics (
            creator_id,
            platform,
            metric_date,
            followers_count,
            views_count,
            likes_count,
            comments_count,
            shares_count,
            engagement_rate,
            audience_demographics,
            raw_data,
            import_source,
            import_batch_id
        )
        VALUES (
            (v_metric->>'creator_id')::UUID,
            (v_metric->>'platform')::platform_type,
            (v_metric->>'metric_date')::DATE,
            (v_metric->>'followers_count')::BIGINT,
            (v_metric->>'views_count')::BIGINT,
            (v_metric->>'likes_count')::BIGINT,
            (v_metric->>'comments_count')::BIGINT,
            (v_metric->>'shares_count')::BIGINT,
            (v_metric->>'engagement_rate')::DECIMAL,
            v_metric->'audience_demographics',
            v_metric,
            v_metric->>'import_source',
            (v_metric->>'import_batch_id')::UUID
        )
        ON CONFLICT (creator_id, platform, metric_date) 
        DO UPDATE SET
            followers_count = EXCLUDED.followers_count,
            views_count = EXCLUDED.views_count,
            likes_count = EXCLUDED.likes_count,
            comments_count = EXCLUDED.comments_count,
            shares_count = EXCLUDED.shares_count,
            engagement_rate = EXCLUDED.engagement_rate,
            audience_demographics = EXCLUDED.audience_demographics,
            raw_data = EXCLUDED.raw_data,
            import_source = EXCLUDED.import_source,
            import_batch_id = EXCLUDED.import_batch_id,
            created_at = NOW();
        
        v_count := v_count + 1;
    END LOOP;
    
    -- Update creator aggregated metrics
    PERFORM update_creator_aggregated_metrics(DISTINCT (v_metric->>'creator_id')::UUID);
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- Function to update creator aggregated metrics
CREATE OR REPLACE FUNCTION update_creator_aggregated_metrics(p_creator_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE creators
    SET 
        total_followers = (
            SELECT SUM(followers_count) 
            FROM (
                SELECT DISTINCT ON (platform) followers_count
                FROM social_metrics
                WHERE creator_id = p_creator_id
                ORDER BY platform, metric_date DESC
            ) latest_metrics
        ),
        avg_engagement_rate = (
            SELECT AVG(engagement_rate)
            FROM social_metrics
            WHERE creator_id = p_creator_id
            AND metric_date >= CURRENT_DATE - INTERVAL '30 days'
        ),
        monthly_views = (
            SELECT SUM(views_count)
            FROM social_metrics
            WHERE creator_id = p_creator_id
            AND metric_date >= CURRENT_DATE - INTERVAL '30 days'
        ),
        updated_at = NOW()
    WHERE user_id = p_creator_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- ADMIN METRICS FUNCTIONS
-- ============================================

-- Function to calculate daily admin metrics
CREATE OR REPLACE FUNCTION calculate_daily_admin_metrics(p_date DATE DEFAULT CURRENT_DATE)
RETURNS VOID AS $$
BEGIN
    INSERT INTO admin_metrics (
        metric_date,
        total_users,
        total_creators,
        total_brands,
        new_users_daily,
        new_creators_daily,
        new_brands_daily,
        active_users_daily,
        active_users_weekly,
        active_users_monthly,
        total_matches,
        new_matches_daily,
        successful_matches,
        match_success_rate,
        avg_match_score,
        active_negotiations,
        completed_negotiations,
        abandoned_negotiations,
        avg_negotiation_duration_hours,
        total_agreements,
        signed_agreements_daily,
        pending_agreements,
        total_equity_distributed,
        avg_equity_per_agreement,
        churn_rate,
        nps_score
    )
    VALUES (
        p_date,
        (SELECT COUNT(*) FROM users WHERE is_deleted = FALSE),
        (SELECT COUNT(*) FROM creators c JOIN users u ON u.id = c.user_id WHERE u.is_deleted = FALSE),
        (SELECT COUNT(*) FROM brands b JOIN users u ON u.id = b.user_id WHERE u.is_deleted = FALSE),
        (SELECT COUNT(*) FROM users WHERE DATE(created_at) = p_date),
        (SELECT COUNT(*) FROM creators WHERE DATE(created_at) = p_date),
        (SELECT COUNT(*) FROM brands WHERE DATE(created_at) = p_date),
        (SELECT COUNT(DISTINCT id) FROM users WHERE DATE(last_login_at) = p_date),
        (SELECT COUNT(DISTINCT id) FROM users WHERE last_login_at >= p_date - INTERVAL '7 days'),
        (SELECT COUNT(DISTINCT id) FROM users WHERE last_login_at >= p_date - INTERVAL '30 days'),
        (SELECT COUNT(*) FROM matches),
        (SELECT COUNT(*) FROM matches WHERE DATE(created_at) = p_date),
        (SELECT COUNT(*) FROM matches WHERE status = 'accepted'),
        (SELECT (COUNT(*) FILTER (WHERE status = 'accepted')::DECIMAL / NULLIF(COUNT(*), 0) * 100) FROM matches),
        (SELECT AVG(match_score) FROM matches),
        (SELECT COUNT(*) FROM negotiations WHERE status = 'active'),
        (SELECT COUNT(*) FROM negotiations WHERE status = 'completed'),
        (SELECT COUNT(*) FROM negotiations WHERE status = 'abandoned'),
        (SELECT AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/3600) FROM negotiations WHERE status = 'completed'),
        (SELECT COUNT(*) FROM agreements),
        (SELECT COUNT(*) FROM agreements WHERE DATE(created_at) = p_date AND status = 'signed'),
        (SELECT COUNT(*) FROM agreements WHERE status = 'pending_signatures'),
        (SELECT SUM(equity_percentage) FROM agreements WHERE status = 'signed'),
        (SELECT AVG(equity_percentage) FROM agreements WHERE status = 'signed' AND equity_percentage IS NOT NULL),
        0, -- Churn rate would need to be calculated based on subscription data
        0  -- NPS score would come from surveys
    )
    ON CONFLICT (metric_date) 
    DO UPDATE SET
        total_users = EXCLUDED.total_users,
        total_creators = EXCLUDED.total_creators,
        total_brands = EXCLUDED.total_brands,
        new_users_daily = EXCLUDED.new_users_daily,
        new_creators_daily = EXCLUDED.new_creators_daily,
        new_brands_daily = EXCLUDED.new_brands_daily,
        active_users_daily = EXCLUDED.active_users_daily,
        active_users_weekly = EXCLUDED.active_users_weekly,
        active_users_monthly = EXCLUDED.active_users_monthly,
        total_matches = EXCLUDED.total_matches,
        new_matches_daily = EXCLUDED.new_matches_daily,
        successful_matches = EXCLUDED.successful_matches,
        match_success_rate = EXCLUDED.match_success_rate,
        avg_match_score = EXCLUDED.avg_match_score,
        active_negotiations = EXCLUDED.active_negotiations,
        completed_negotiations = EXCLUDED.completed_negotiations,
        abandoned_negotiations = EXCLUDED.abandoned_negotiations,
        avg_negotiation_duration_hours = EXCLUDED.avg_negotiation_duration_hours,
        total_agreements = EXCLUDED.total_agreements,
        signed_agreements_daily = EXCLUDED.signed_agreements_daily,
        pending_agreements = EXCLUDED.pending_agreements,
        total_equity_distributed = EXCLUDED.total_equity_distributed,
        avg_equity_per_agreement = EXCLUDED.avg_equity_per_agreement,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- MATCH HANDLING FUNCTIONS
-- ============================================

-- Function to handle swipe action
CREATE OR REPLACE FUNCTION handle_swipe_action(
    p_match_id UUID,
    p_user_id UUID,
    p_decision VARCHAR(20) -- 'liked' or 'passed'
) RETURNS JSONB AS $$
DECLARE
    v_match matches%ROWTYPE;
    v_is_creator BOOLEAN;
    v_result JSONB;
BEGIN
    -- Get match details
    SELECT * INTO v_match FROM matches WHERE id = p_match_id;
    
    -- Determine if user is creator or brand
    v_is_creator := (v_match.creator_id = p_user_id);
    
    -- Update match based on user role
    IF v_is_creator THEN
        UPDATE matches
        SET 
            creator_decision = p_decision,
            creator_swiped_at = NOW(),
            last_interaction_at = NOW(),
            interaction_count = interaction_count + 1
        WHERE id = p_match_id;
    ELSE
        UPDATE matches
        SET 
            brand_decision = p_decision,
            brand_swiped_at = NOW(),
            last_interaction_at = NOW(),
            interaction_count = interaction_count + 1
        WHERE id = p_match_id;
    END IF;
    
    -- Record interaction
    INSERT INTO match_interactions (match_id, user_id, action, metadata)
    VALUES (p_match_id, p_user_id, p_decision, jsonb_build_object('timestamp', NOW()));
    
    -- Check if it's a mutual match
    SELECT * INTO v_match FROM matches WHERE id = p_match_id;
    
    IF v_match.creator_decision = 'liked' AND v_match.brand_decision = 'liked' THEN
        UPDATE matches
        SET 
            status = 'accepted',
            matched_at = NOW()
        WHERE id = p_match_id;
        
        v_result := jsonb_build_object(
            'matched', TRUE,
            'message', 'It''s a match! You can now start negotiating.'
        );
    ELSIF (v_is_creator AND v_match.brand_decision = 'passed') OR 
          (NOT v_is_creator AND v_match.creator_decision = 'passed') THEN
        UPDATE matches
        SET status = 'rejected'
        WHERE id = p_match_id;
        
        v_result := jsonb_build_object(
            'matched', FALSE,
            'message', 'No match this time.'
        );
    ELSE
        v_result := jsonb_build_object(
            'matched', FALSE,
            'message', 'Waiting for the other party to respond.'
        );
    END IF;
    
    RETURN v_result;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- CLEANUP AND MAINTENANCE FUNCTIONS
-- ============================================

-- Function to clean up expired matches
CREATE OR REPLACE FUNCTION cleanup_expired_matches()
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    UPDATE matches
    SET status = 'expired'
    WHERE status = 'pending'
    AND expires_at < NOW();
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- Function to anonymize old audit logs
CREATE OR REPLACE FUNCTION anonymize_old_audit_logs(p_days_old INTEGER DEFAULT 365)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    UPDATE audit_log
    SET 
        ip_address = '0.0.0.0'::INET,
        user_agent = 'ANONYMIZED',
        old_values = jsonb_build_object('anonymized', TRUE),
        new_values = jsonb_build_object('anonymized', TRUE)
    WHERE created_at < NOW() - (p_days_old || ' days')::INTERVAL
    AND ip_address != '0.0.0.0'::INET;
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SCHEDULED JOBS (to be run via pg_cron or external scheduler)
-- ============================================

-- Daily metrics calculation
CREATE OR REPLACE FUNCTION run_daily_maintenance()
RETURNS VOID AS $$
BEGIN
    -- Calculate yesterday's metrics
    PERFORM calculate_daily_admin_metrics(CURRENT_DATE - 1);
    
    -- Clean up expired matches
    PERFORM cleanup_expired_matches();
    
    -- Update creator metrics
    PERFORM update_creator_aggregated_metrics(user_id) 
    FROM creators 
    WHERE updated_at < NOW() - INTERVAL '1 day';
    
    -- Anonymize old audit logs
    PERFORM anonymize_old_audit_logs(365);
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION create_user_with_profile IS 'Creates a new user with their role-specific profile';
COMMENT ON FUNCTION soft_delete_user IS 'Soft deletes a user for GDPR compliance';
COMMENT ON FUNCTION calculate_match_score IS 'Calculates compatibility score between creator and brand';
COMMENT ON FUNCTION generate_matches_for_user IS 'Generates new matches for a user';
COMMENT ON FUNCTION start_negotiation IS 'Starts a negotiation for an accepted match';
COMMENT ON FUNCTION create_agreement_from_negotiation IS 'Creates an agreement from a completed negotiation';
COMMENT ON FUNCTION import_social_metrics_batch IS 'Imports batch of social metrics data';
COMMENT ON FUNCTION update_creator_aggregated_metrics IS 'Updates aggregated metrics for a creator';
COMMENT ON FUNCTION calculate_daily_admin_metrics IS 'Calculates daily admin dashboard metrics';
COMMENT ON FUNCTION handle_swipe_action IS 'Handles swipe action on a match';
COMMENT ON FUNCTION cleanup_expired_matches IS 'Cleans up expired pending matches';
COMMENT ON FUNCTION anonymize_old_audit_logs IS 'Anonymizes old audit log entries';
COMMENT ON FUNCTION run_daily_maintenance IS 'Runs daily maintenance tasks';