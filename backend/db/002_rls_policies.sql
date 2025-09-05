-- Row Level Security (RLS) Policies for Creator-Brand Equity Partnership Marketplace
-- Version: 1.0.0
-- Description: Comprehensive RLS policies for data protection and access control
-- Author: Database Security Team
-- Date: 2025-01-21

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE creator_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE negotiations ENABLE ROW LEVEL SECURITY;
ALTER TABLE negotiation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE agreement_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user ID from JWT
CREATE OR REPLACE FUNCTION auth.user_id() 
RETURNS UUID AS $$
BEGIN
    RETURN COALESCE(
        current_setting('request.jwt.claims', TRUE)::json->>'sub',
        current_setting('app.current_user_id', TRUE)
    )::UUID;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get current user role
CREATE OR REPLACE FUNCTION auth.user_role() 
RETURNS user_role AS $$
BEGIN
    RETURN (
        SELECT role 
        FROM users 
        WHERE id = auth.user_id() 
        AND is_active = TRUE 
        AND is_deleted = FALSE
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION auth.is_admin() 
RETURNS BOOLEAN AS $$
BEGIN
    RETURN auth.user_role() = 'admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- USERS TABLE POLICIES
-- ============================================

-- Users can view their own profile
CREATE POLICY users_select_own ON users
    FOR SELECT
    USING (id = auth.user_id() OR auth.is_admin());

-- Users can update their own profile
CREATE POLICY users_update_own ON users
    FOR UPDATE
    USING (id = auth.user_id())
    WITH CHECK (id = auth.user_id() AND role = (SELECT role FROM users WHERE id = auth.user_id()));

-- Users can soft delete their own account
CREATE POLICY users_delete_own ON users
    FOR UPDATE
    USING (id = auth.user_id())
    WITH CHECK (id = auth.user_id() AND is_deleted = TRUE);

-- Admins can view all users
CREATE POLICY users_admin_select ON users
    FOR SELECT
    USING (auth.is_admin());

-- Admins can update user accounts
CREATE POLICY users_admin_update ON users
    FOR UPDATE
    USING (auth.is_admin())
    WITH CHECK (auth.is_admin());

-- Public registration (insert)
CREATE POLICY users_insert_registration ON users
    FOR INSERT
    WITH CHECK (TRUE);

-- ============================================
-- USER SESSIONS TABLE POLICIES
-- ============================================

-- Users can only view their own sessions
CREATE POLICY sessions_select_own ON user_sessions
    FOR SELECT
    USING (user_id = auth.user_id() OR auth.is_admin());

-- Users can revoke their own sessions
CREATE POLICY sessions_update_own ON user_sessions
    FOR UPDATE
    USING (user_id = auth.user_id())
    WITH CHECK (user_id = auth.user_id() AND revoked_at IS NOT NULL);

-- System can insert new sessions
CREATE POLICY sessions_insert ON user_sessions
    FOR INSERT
    WITH CHECK (TRUE);

-- ============================================
-- CREATORS TABLE POLICIES
-- ============================================

-- Creators can view their own profile
CREATE POLICY creators_select_own ON creators
    FOR SELECT
    USING (user_id = auth.user_id());

-- Public profiles are viewable by all authenticated users
CREATE POLICY creators_select_public ON creators
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.user_id() 
            AND users.is_active = TRUE
        )
    );

-- Creators can update their own profile
CREATE POLICY creators_update_own ON creators
    FOR UPDATE
    USING (user_id = auth.user_id())
    WITH CHECK (user_id = auth.user_id());

-- Creators can insert their own profile
CREATE POLICY creators_insert_own ON creators
    FOR INSERT
    WITH CHECK (user_id = auth.user_id() AND auth.user_role() = 'creator');

-- Admins have full access
CREATE POLICY creators_admin_all ON creators
    FOR ALL
    USING (auth.is_admin())
    WITH CHECK (auth.is_admin());

-- ============================================
-- BRANDS TABLE POLICIES
-- ============================================

-- Brands can view their own profile
CREATE POLICY brands_select_own ON brands
    FOR SELECT
    USING (user_id = auth.user_id());

-- Public profiles are viewable by all authenticated users
CREATE POLICY brands_select_public ON brands
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.user_id() 
            AND users.is_active = TRUE
        )
    );

-- Brands can update their own profile
CREATE POLICY brands_update_own ON brands
    FOR UPDATE
    USING (user_id = auth.user_id())
    WITH CHECK (user_id = auth.user_id());

-- Brands can insert their own profile
CREATE POLICY brands_insert_own ON brands
    FOR INSERT
    WITH CHECK (user_id = auth.user_id() AND auth.user_role() = 'brand');

-- Admins have full access
CREATE POLICY brands_admin_all ON brands
    FOR ALL
    USING (auth.is_admin())
    WITH CHECK (auth.is_admin());

-- ============================================
-- PREFERENCES TABLE POLICIES
-- ============================================

-- Creator preferences
CREATE POLICY creator_pref_select_own ON creator_preferences
    FOR SELECT
    USING (creator_id = auth.user_id() OR auth.is_admin());

CREATE POLICY creator_pref_update_own ON creator_preferences
    FOR UPDATE
    USING (creator_id = auth.user_id())
    WITH CHECK (creator_id = auth.user_id());

CREATE POLICY creator_pref_insert_own ON creator_preferences
    FOR INSERT
    WITH CHECK (creator_id = auth.user_id());

-- Brand preferences
CREATE POLICY brand_pref_select_own ON brand_preferences
    FOR SELECT
    USING (brand_id = auth.user_id() OR auth.is_admin());

CREATE POLICY brand_pref_update_own ON brand_preferences
    FOR UPDATE
    USING (brand_id = auth.user_id())
    WITH CHECK (brand_id = auth.user_id());

CREATE POLICY brand_pref_insert_own ON brand_preferences
    FOR INSERT
    WITH CHECK (brand_id = auth.user_id());

-- ============================================
-- SOCIAL METRICS TABLE POLICIES
-- ============================================

-- Creators can view their own metrics
CREATE POLICY social_metrics_select_own ON social_metrics
    FOR SELECT
    USING (creator_id = auth.user_id());

-- Brands can view metrics of creators they're matched with
CREATE POLICY social_metrics_select_matched ON social_metrics
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.creator_id = social_metrics.creator_id 
            AND matches.brand_id = auth.user_id()
            AND matches.status IN ('accepted', 'pending')
        )
    );

-- Creators can insert their own metrics
CREATE POLICY social_metrics_insert_own ON social_metrics
    FOR INSERT
    WITH CHECK (creator_id = auth.user_id());

-- System/Admin can manage all metrics
CREATE POLICY social_metrics_admin_all ON social_metrics
    FOR ALL
    USING (auth.is_admin())
    WITH CHECK (auth.is_admin());

-- ============================================
-- MATCHES TABLE POLICIES
-- ============================================

-- Creators can view their own matches
CREATE POLICY matches_select_creator ON matches
    FOR SELECT
    USING (creator_id = auth.user_id());

-- Brands can view their own matches
CREATE POLICY matches_select_brand ON matches
    FOR SELECT
    USING (brand_id = auth.user_id());

-- Creators can update their own match decisions
CREATE POLICY matches_update_creator ON matches
    FOR UPDATE
    USING (creator_id = auth.user_id())
    WITH CHECK (
        creator_id = auth.user_id() AND
        (
            (OLD.creator_decision IS NULL AND NEW.creator_decision IS NOT NULL) OR
            (OLD.creator_swiped_at IS NULL AND NEW.creator_swiped_at IS NOT NULL)
        )
    );

-- Brands can update their own match decisions
CREATE POLICY matches_update_brand ON matches
    FOR UPDATE
    USING (brand_id = auth.user_id())
    WITH CHECK (
        brand_id = auth.user_id() AND
        (
            (OLD.brand_decision IS NULL AND NEW.brand_decision IS NOT NULL) OR
            (OLD.brand_swiped_at IS NULL AND NEW.brand_swiped_at IS NOT NULL)
        )
    );

-- System can insert matches (from AI matching service)
CREATE POLICY matches_insert_system ON matches
    FOR INSERT
    WITH CHECK (auth.is_admin());

-- Admins have full access
CREATE POLICY matches_admin_all ON matches
    FOR ALL
    USING (auth.is_admin())
    WITH CHECK (auth.is_admin());

-- ============================================
-- MATCH INTERACTIONS TABLE POLICIES
-- ============================================

-- Users can view their own interactions
CREATE POLICY interactions_select_own ON match_interactions
    FOR SELECT
    USING (user_id = auth.user_id() OR auth.is_admin());

-- Users can insert their own interactions
CREATE POLICY interactions_insert_own ON match_interactions
    FOR INSERT
    WITH CHECK (user_id = auth.user_id());

-- ============================================
-- NEGOTIATIONS TABLE POLICIES
-- ============================================

-- Participants can view their negotiations
CREATE POLICY negotiations_select_participants ON negotiations
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.id = negotiations.match_id 
            AND (matches.creator_id = auth.user_id() OR matches.brand_id = auth.user_id())
        )
    );

-- Participants can update negotiations
CREATE POLICY negotiations_update_participants ON negotiations
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.id = negotiations.match_id 
            AND (matches.creator_id = auth.user_id() OR matches.brand_id = auth.user_id())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.id = negotiations.match_id 
            AND (matches.creator_id = auth.user_id() OR matches.brand_id = auth.user_id())
        )
    );

-- System can insert negotiations
CREATE POLICY negotiations_insert_system ON negotiations
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.id = match_id 
            AND matches.status = 'accepted'
        )
    );

-- ============================================
-- NEGOTIATION MESSAGES TABLE POLICIES
-- ============================================

-- Participants can view messages in their negotiations
CREATE POLICY messages_select_participants ON negotiation_messages
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM negotiations n
            JOIN matches m ON m.id = n.match_id
            WHERE n.id = negotiation_messages.negotiation_id
            AND (m.creator_id = auth.user_id() OR m.brand_id = auth.user_id())
        )
    );

-- Participants can send messages
CREATE POLICY messages_insert_participants ON negotiation_messages
    FOR INSERT
    WITH CHECK (
        sender_id = auth.user_id() AND
        EXISTS (
            SELECT 1 FROM negotiations n
            JOIN matches m ON m.id = n.match_id
            WHERE n.id = negotiation_id
            AND (m.creator_id = auth.user_id() OR m.brand_id = auth.user_id())
        )
    );

-- Senders can edit their own messages
CREATE POLICY messages_update_own ON negotiation_messages
    FOR UPDATE
    USING (sender_id = auth.user_id() AND NOT is_deleted)
    WITH CHECK (sender_id = auth.user_id() AND (is_edited = TRUE OR is_deleted = TRUE));

-- ============================================
-- AGREEMENTS TABLE POLICIES
-- ============================================

-- Participants can view their agreements
CREATE POLICY agreements_select_participants ON agreements
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.id = agreements.match_id 
            AND (matches.creator_id = auth.user_id() OR matches.brand_id = auth.user_id())
        ) OR auth.is_admin()
    );

-- Participants can update agreement status (signing)
CREATE POLICY agreements_update_participants ON agreements
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.id = agreements.match_id 
            AND (matches.creator_id = auth.user_id() OR matches.brand_id = auth.user_id())
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM matches 
            WHERE matches.id = agreements.match_id 
            AND (matches.creator_id = auth.user_id() OR matches.brand_id = auth.user_id())
        )
    );

-- System can insert agreements
CREATE POLICY agreements_insert_system ON agreements
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM negotiations 
            WHERE negotiations.match_id = match_id
        )
    );

-- ============================================
-- AGREEMENT VERSIONS TABLE POLICIES
-- ============================================

-- Participants can view agreement versions
CREATE POLICY agreement_versions_select ON agreement_versions
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM agreements a
            JOIN matches m ON m.id = a.match_id
            WHERE a.id = agreement_versions.agreement_id
            AND (m.creator_id = auth.user_id() OR m.brand_id = auth.user_id())
        ) OR auth.is_admin()
    );

-- System can insert versions
CREATE POLICY agreement_versions_insert ON agreement_versions
    FOR INSERT
    WITH CHECK (auth.is_admin() OR changed_by = auth.user_id());

-- ============================================
-- ADMIN METRICS TABLE POLICIES
-- ============================================

-- Only admins can view metrics
CREATE POLICY admin_metrics_select ON admin_metrics
    FOR SELECT
    USING (auth.is_admin());

-- Only system/admins can insert metrics
CREATE POLICY admin_metrics_insert ON admin_metrics
    FOR INSERT
    WITH CHECK (auth.is_admin());

-- Only system/admins can update metrics
CREATE POLICY admin_metrics_update ON admin_metrics
    FOR UPDATE
    USING (auth.is_admin())
    WITH CHECK (auth.is_admin());

-- ============================================
-- AUDIT LOG TABLE POLICIES
-- ============================================

-- Users can view their own audit records
CREATE POLICY audit_select_own ON audit_log
    FOR SELECT
    USING (user_id = auth.user_id() OR auth.is_admin());

-- Only system can insert audit records
CREATE POLICY audit_insert_system ON audit_log
    FOR INSERT
    WITH CHECK (TRUE); -- Handled by trigger

-- No updates or deletes allowed on audit log
-- Audit records are immutable

-- ============================================
-- GRANT PERMISSIONS FOR SUPABASE
-- ============================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant appropriate permissions to authenticated users
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT INSERT ON users, user_sessions, creators, brands, creator_preferences, brand_preferences, 
    social_metrics, match_interactions, negotiation_messages TO authenticated;
GRANT UPDATE ON users, creators, brands, creator_preferences, brand_preferences, 
    matches, negotiations, negotiation_messages, agreements TO authenticated;

-- Grant sequence permissions
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Anon users can only insert into users table (for registration)
GRANT INSERT ON users TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;

-- Create service role for backend operations
-- Service role bypasses RLS for admin operations
-- This should be used carefully and only for system operations

-- Function to validate user access to specific resources
CREATE OR REPLACE FUNCTION validate_user_access(
    p_user_id UUID,
    p_resource_type TEXT,
    p_resource_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_has_access BOOLEAN := FALSE;
BEGIN
    CASE p_resource_type
        WHEN 'match' THEN
            SELECT EXISTS (
                SELECT 1 FROM matches 
                WHERE id = p_resource_id 
                AND (creator_id = p_user_id OR brand_id = p_user_id)
            ) INTO v_has_access;
        WHEN 'negotiation' THEN
            SELECT EXISTS (
                SELECT 1 FROM negotiations n
                JOIN matches m ON m.id = n.match_id
                WHERE n.id = p_resource_id 
                AND (m.creator_id = p_user_id OR m.brand_id = p_user_id)
            ) INTO v_has_access;
        WHEN 'agreement' THEN
            SELECT EXISTS (
                SELECT 1 FROM agreements a
                JOIN matches m ON m.id = a.match_id
                WHERE a.id = p_resource_id 
                AND (m.creator_id = p_user_id OR m.brand_id = p_user_id)
            ) INTO v_has_access;
        ELSE
            v_has_access := FALSE;
    END CASE;
    
    RETURN v_has_access OR auth.is_admin();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create policy helper for data export (GDPR compliance)
CREATE OR REPLACE FUNCTION export_user_data(p_user_id UUID)
RETURNS JSON AS $$
DECLARE
    v_result JSON;
BEGIN
    -- Only allow users to export their own data or admins
    IF p_user_id != auth.user_id() AND NOT auth.is_admin() THEN
        RAISE EXCEPTION 'Unauthorized access to user data';
    END IF;
    
    SELECT json_build_object(
        'user', (SELECT row_to_json(u) FROM users u WHERE u.id = p_user_id),
        'creator_profile', (SELECT row_to_json(c) FROM creators c WHERE c.user_id = p_user_id),
        'brand_profile', (SELECT row_to_json(b) FROM brands b WHERE b.user_id = p_user_id),
        'matches', (SELECT json_agg(row_to_json(m)) FROM matches m WHERE m.creator_id = p_user_id OR m.brand_id = p_user_id),
        'agreements', (SELECT json_agg(row_to_json(a)) FROM agreements a JOIN matches m ON m.id = a.match_id WHERE m.creator_id = p_user_id OR m.brand_id = p_user_id),
        'audit_log', (SELECT json_agg(row_to_json(al)) FROM audit_log al WHERE al.user_id = p_user_id)
    ) INTO v_result;
    
    RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION export_user_data IS 'Export all user data for GDPR compliance';
COMMENT ON FUNCTION validate_user_access IS 'Validate user access to specific resources';
COMMENT ON FUNCTION auth.user_id IS 'Get current authenticated user ID from JWT';
COMMENT ON FUNCTION auth.user_role IS 'Get current authenticated user role';
COMMENT ON FUNCTION auth.is_admin IS 'Check if current user is admin';