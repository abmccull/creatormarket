-- Creator-Brand Equity Partnership Marketplace Database Schema
-- Version: 1.0.0
-- Description: Complete PostgreSQL schema for Supabase deployment
-- Author: Database Architecture Team
-- Date: 2025-01-21

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search optimization
CREATE EXTENSION IF NOT EXISTS "btree_gin"; -- For composite indexes

-- Drop existing tables if they exist (for clean migrations)
DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS admin_metrics CASCADE;
DROP TABLE IF EXISTS agreement_versions CASCADE;
DROP TABLE IF EXISTS agreements CASCADE;
DROP TABLE IF EXISTS negotiation_messages CASCADE;
DROP TABLE IF EXISTS negotiations CASCADE;
DROP TABLE IF EXISTS match_interactions CASCADE;
DROP TABLE IF EXISTS matches CASCADE;
DROP TABLE IF EXISTS social_metrics CASCADE;
DROP TABLE IF EXISTS creator_preferences CASCADE;
DROP TABLE IF EXISTS brand_preferences CASCADE;
DROP TABLE IF EXISTS brands CASCADE;
DROP TABLE IF EXISTS creators CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create custom types
CREATE TYPE user_role AS ENUM ('creator', 'brand', 'admin');
CREATE TYPE match_status AS ENUM ('pending', 'accepted', 'rejected', 'expired');
CREATE TYPE agreement_status AS ENUM ('draft', 'pending_signatures', 'signed', 'cancelled', 'expired');
CREATE TYPE platform_type AS ENUM ('youtube', 'tiktok', 'instagram', 'twitter', 'linkedin');
CREATE TYPE notification_type AS ENUM ('match', 'message', 'agreement', 'system');
CREATE TYPE audit_action AS ENUM ('create', 'update', 'delete', 'view', 'login', 'logout');

-- Users table (core authentication and profile)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    email_verified BOOLEAN DEFAULT FALSE,
    password_hash TEXT NOT NULL,
    role user_role NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    phone_verified BOOLEAN DEFAULT FALSE,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE, -- Soft delete for GDPR compliance
    last_login_at TIMESTAMPTZ,
    password_reset_token TEXT,
    password_reset_expires TIMESTAMPTZ,
    email_verification_token TEXT,
    email_verification_expires TIMESTAMPTZ,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- User sessions for JWT management
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    refresh_token_hash TEXT UNIQUE,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    refresh_expires_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Creators table (creator-specific profile)
CREATE TABLE creators (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(255) NOT NULL,
    bio TEXT,
    content_categories TEXT[],
    primary_platform platform_type,
    youtube_channel_id VARCHAR(255),
    youtube_handle VARCHAR(255),
    tiktok_username VARCHAR(255),
    instagram_username VARCHAR(255),
    twitter_username VARCHAR(255),
    linkedin_profile_url TEXT,
    total_followers BIGINT DEFAULT 0,
    avg_engagement_rate DECIMAL(5,2) DEFAULT 0.00,
    monthly_views BIGINT DEFAULT 0,
    content_frequency VARCHAR(50), -- e.g., "daily", "weekly", "bi-weekly"
    audience_demographics JSONB DEFAULT '{}',
    preferred_partnership_types TEXT[],
    min_equity_percentage DECIMAL(5,2),
    max_equity_percentage DECIMAL(5,2),
    preferred_industries TEXT[],
    location VARCHAR(255),
    languages TEXT[],
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMPTZ,
    portfolio_url TEXT,
    media_kit_url TEXT,
    onboarding_completed BOOLEAN DEFAULT FALSE,
    onboarding_step INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT equity_range_valid CHECK (
        min_equity_percentage >= 0 AND 
        max_equity_percentage <= 100 AND 
        min_equity_percentage <= max_equity_percentage
    )
);

-- Brands table (brand-specific profile)
CREATE TABLE brands (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    company_website TEXT,
    industry VARCHAR(100),
    sub_industry VARCHAR(100),
    company_size VARCHAR(50), -- e.g., "1-10", "11-50", "51-200", etc.
    funding_stage VARCHAR(50), -- e.g., "seed", "series-a", "series-b", etc.
    annual_revenue_range VARCHAR(50),
    headquarters_location VARCHAR(255),
    year_founded INTEGER,
    company_description TEXT,
    mission_statement TEXT,
    target_audience JSONB DEFAULT '{}',
    ideal_creator_profile JSONB DEFAULT '{}',
    preferred_content_types TEXT[],
    campaign_goals TEXT[],
    min_creator_followers BIGINT,
    preferred_platforms platform_type[],
    budget_range VARCHAR(50),
    equity_offering_range VARCHAR(50),
    brand_values TEXT[],
    previous_partnerships JSONB DEFAULT '[]',
    is_verified BOOLEAN DEFAULT FALSE,
    verification_date TIMESTAMPTZ,
    verification_documents JSONB DEFAULT '[]',
    onboarding_completed BOOLEAN DEFAULT FALSE,
    onboarding_step INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT year_founded_valid CHECK (year_founded >= 1800 AND year_founded <= EXTRACT(YEAR FROM NOW()))
);

-- Creator preferences for matching algorithm
CREATE TABLE creator_preferences (
    creator_id UUID PRIMARY KEY REFERENCES creators(user_id) ON DELETE CASCADE,
    preferred_brand_size TEXT[],
    preferred_funding_stages TEXT[],
    excluded_industries TEXT[],
    min_brand_valuation DECIMAL(15,2),
    max_distance_miles INTEGER,
    requires_brand_verification BOOLEAN DEFAULT FALSE,
    auto_match_enabled BOOLEAN DEFAULT TRUE,
    match_frequency VARCHAR(20) DEFAULT 'daily', -- daily, weekly, manual
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Brand preferences for matching algorithm
CREATE TABLE brand_preferences (
    brand_id UUID PRIMARY KEY REFERENCES brands(user_id) ON DELETE CASCADE,
    min_engagement_rate DECIMAL(5,2),
    max_engagement_rate DECIMAL(5,2),
    preferred_content_categories TEXT[],
    excluded_content_categories TEXT[],
    preferred_audience_age_ranges TEXT[],
    preferred_audience_genders TEXT[],
    preferred_audience_locations TEXT[],
    requires_creator_verification BOOLEAN DEFAULT FALSE,
    auto_match_enabled BOOLEAN DEFAULT TRUE,
    match_frequency VARCHAR(20) DEFAULT 'daily',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Social metrics time-series data
CREATE TABLE social_metrics (
    id BIGSERIAL PRIMARY KEY,
    creator_id UUID NOT NULL REFERENCES creators(user_id) ON DELETE CASCADE,
    platform platform_type NOT NULL,
    metric_date DATE NOT NULL,
    followers_count BIGINT NOT NULL DEFAULT 0,
    following_count BIGINT DEFAULT 0,
    posts_count INTEGER DEFAULT 0,
    views_count BIGINT DEFAULT 0,
    likes_count BIGINT DEFAULT 0,
    comments_count BIGINT DEFAULT 0,
    shares_count BIGINT DEFAULT 0,
    engagement_rate DECIMAL(5,2),
    avg_views_per_post BIGINT,
    avg_likes_per_post BIGINT,
    avg_comments_per_post BIGINT,
    top_content_categories TEXT[],
    audience_growth_rate DECIMAL(5,2),
    audience_demographics JSONB DEFAULT '{}',
    raw_data JSONB DEFAULT '{}', -- Store raw API response for audit
    import_source VARCHAR(50), -- e.g., 'manual', 'youtube_api', 'tiktok_api'
    import_batch_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(creator_id, platform, metric_date)
);

-- Matches table (AI-generated matches between creators and brands)
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES creators(user_id) ON DELETE CASCADE,
    brand_id UUID NOT NULL REFERENCES brands(user_id) ON DELETE CASCADE,
    match_score DECIMAL(5,2) NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
    status match_status NOT NULL DEFAULT 'pending',
    ai_reasoning JSONB DEFAULT '{}', -- Explanation of match score
    compatibility_factors JSONB DEFAULT '{}', -- Detailed breakdown
    creator_swiped_at TIMESTAMPTZ,
    brand_swiped_at TIMESTAMPTZ,
    creator_decision VARCHAR(20), -- 'liked', 'passed', null
    brand_decision VARCHAR(20), -- 'liked', 'passed', null
    matched_at TIMESTAMPTZ, -- When both parties liked
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
    last_interaction_at TIMESTAMPTZ,
    interaction_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(creator_id, brand_id),
    CONSTRAINT valid_match_score CHECK (match_score >= 0 AND match_score <= 100)
);

-- Match interactions tracking
CREATE TABLE match_interactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- 'viewed', 'liked', 'passed', 'messaged', etc.
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Negotiations table
CREATE TABLE negotiations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID NOT NULL UNIQUE REFERENCES matches(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'paused', 'completed', 'abandoned'
    current_equity_split JSONB DEFAULT '{}',
    proposed_terms JSONB DEFAULT '{}',
    milestone_proposals JSONB DEFAULT '[]',
    last_activity_at TIMESTAMPTZ DEFAULT NOW(),
    creator_last_read_at TIMESTAMPTZ,
    brand_last_read_at TIMESTAMPTZ,
    ai_suggestions JSONB DEFAULT '[]',
    negotiation_duration_hours INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Negotiation messages (chat functionality)
CREATE TABLE negotiation_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    negotiation_id UUID NOT NULL REFERENCES negotiations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message_type VARCHAR(20) DEFAULT 'text', -- 'text', 'proposal', 'file', 'system'
    content TEXT NOT NULL,
    attachments JSONB DEFAULT '[]',
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMPTZ,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    read_by UUID[], -- Array of user IDs who have read this message
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agreements table
CREATE TABLE agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    negotiation_id UUID REFERENCES negotiations(id) ON DELETE SET NULL,
    agreement_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., "AGR-2025-00001"
    status agreement_status NOT NULL DEFAULT 'draft',
    agreement_type VARCHAR(50) NOT NULL, -- 'equity', 'revenue_share', 'hybrid'
    terms JSONB NOT NULL DEFAULT '{}',
    equity_percentage DECIMAL(5,2),
    revenue_share_percentage DECIMAL(5,2),
    vesting_schedule JSONB DEFAULT '{}',
    milestones JSONB DEFAULT '[]',
    start_date DATE,
    end_date DATE,
    auto_renewal BOOLEAN DEFAULT FALSE,
    renewal_terms JSONB DEFAULT '{}',
    creator_signed_at TIMESTAMPTZ,
    brand_signed_at TIMESTAMPTZ,
    creator_signature_id VARCHAR(255), -- DocuSign/HelloSign reference
    brand_signature_id VARCHAR(255),
    document_url TEXT,
    document_hash TEXT, -- SHA-256 hash for integrity
    legal_review_status VARCHAR(50),
    legal_review_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_percentages CHECK (
        (equity_percentage IS NULL OR (equity_percentage >= 0 AND equity_percentage <= 100)) AND
        (revenue_share_percentage IS NULL OR (revenue_share_percentage >= 0 AND revenue_share_percentage <= 100))
    )
);

-- Agreement versions for history tracking
CREATE TABLE agreement_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agreement_id UUID NOT NULL REFERENCES agreements(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    terms JSONB NOT NULL,
    changes_summary TEXT,
    changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    document_url TEXT,
    document_hash TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(agreement_id, version_number)
);

-- Admin metrics table for dashboard
CREATE TABLE admin_metrics (
    id BIGSERIAL PRIMARY KEY,
    metric_date DATE NOT NULL UNIQUE,
    -- User metrics
    total_users INTEGER DEFAULT 0,
    total_creators INTEGER DEFAULT 0,
    total_brands INTEGER DEFAULT 0,
    new_users_daily INTEGER DEFAULT 0,
    new_creators_daily INTEGER DEFAULT 0,
    new_brands_daily INTEGER DEFAULT 0,
    active_users_daily INTEGER DEFAULT 0,
    active_users_weekly INTEGER DEFAULT 0,
    active_users_monthly INTEGER DEFAULT 0,
    -- Match metrics
    total_matches INTEGER DEFAULT 0,
    new_matches_daily INTEGER DEFAULT 0,
    successful_matches INTEGER DEFAULT 0,
    match_success_rate DECIMAL(5,2),
    avg_match_score DECIMAL(5,2),
    -- Negotiation metrics
    active_negotiations INTEGER DEFAULT 0,
    completed_negotiations INTEGER DEFAULT 0,
    abandoned_negotiations INTEGER DEFAULT 0,
    avg_negotiation_duration_hours DECIMAL(10,2),
    -- Agreement metrics
    total_agreements INTEGER DEFAULT 0,
    signed_agreements_daily INTEGER DEFAULT 0,
    pending_agreements INTEGER DEFAULT 0,
    total_equity_distributed DECIMAL(10,2),
    avg_equity_per_agreement DECIMAL(5,2),
    -- Engagement metrics
    avg_session_duration_minutes DECIMAL(10,2),
    bounce_rate DECIMAL(5,2),
    pages_per_session DECIMAL(10,2),
    -- Financial metrics
    monthly_recurring_revenue DECIMAL(15,2),
    customer_acquisition_cost DECIMAL(10,2),
    lifetime_value DECIMAL(15,2),
    churn_rate DECIMAL(5,2),
    -- Performance metrics
    api_response_time_ms DECIMAL(10,2),
    database_query_time_ms DECIMAL(10,2),
    error_rate DECIMAL(5,2),
    uptime_percentage DECIMAL(5,2),
    -- User satisfaction
    nps_score INTEGER,
    support_tickets_daily INTEGER,
    avg_ticket_resolution_hours DECIMAL(10,2),
    -- Custom metrics
    custom_metrics JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit log table for GDPR/CCPA compliance
CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action audit_action NOT NULL,
    table_name VARCHAR(50),
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id UUID,
    request_id UUID,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance optimization
-- Users indexes
CREATE INDEX idx_users_email ON users(email) WHERE is_deleted = FALSE;
CREATE INDEX idx_users_role ON users(role) WHERE is_deleted = FALSE;
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_last_login ON users(last_login_at DESC) WHERE is_deleted = FALSE;

-- Creators indexes
CREATE INDEX idx_creators_platform ON creators(primary_platform);
CREATE INDEX idx_creators_followers ON creators(total_followers DESC);
CREATE INDEX idx_creators_engagement ON creators(avg_engagement_rate DESC);
CREATE INDEX idx_creators_location ON creators(location);
CREATE INDEX idx_creators_verified ON creators(is_verified) WHERE is_verified = TRUE;
CREATE INDEX idx_creators_categories_gin ON creators USING gin(content_categories);
CREATE INDEX idx_creators_search ON creators USING gin(
    to_tsvector('english', coalesce(display_name, '') || ' ' || coalesce(bio, ''))
);

-- Brands indexes
CREATE INDEX idx_brands_industry ON brands(industry);
CREATE INDEX idx_brands_funding ON brands(funding_stage);
CREATE INDEX idx_brands_verified ON brands(is_verified) WHERE is_verified = TRUE;
CREATE INDEX idx_brands_location ON brands(headquarters_location);
CREATE INDEX idx_brands_search ON brands USING gin(
    to_tsvector('english', coalesce(company_name, '') || ' ' || coalesce(company_description, ''))
);

-- Social metrics indexes
CREATE INDEX idx_social_metrics_creator_platform_date ON social_metrics(creator_id, platform, metric_date DESC);
CREATE INDEX idx_social_metrics_date ON social_metrics(metric_date DESC);
CREATE INDEX idx_social_metrics_engagement ON social_metrics(engagement_rate DESC);

-- Matches indexes
CREATE INDEX idx_matches_creator ON matches(creator_id, status, created_at DESC);
CREATE INDEX idx_matches_brand ON matches(brand_id, status, created_at DESC);
CREATE INDEX idx_matches_status ON matches(status) WHERE status = 'pending';
CREATE INDEX idx_matches_score ON matches(match_score DESC);
CREATE INDEX idx_matches_expires ON matches(expires_at) WHERE status = 'pending';

-- Negotiations indexes
CREATE INDEX idx_negotiations_match ON negotiations(match_id);
CREATE INDEX idx_negotiations_status ON negotiations(status);
CREATE INDEX idx_negotiations_activity ON negotiations(last_activity_at DESC);

-- Messages indexes
CREATE INDEX idx_messages_negotiation ON negotiation_messages(negotiation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON negotiation_messages(sender_id);

-- Agreements indexes
CREATE INDEX idx_agreements_match ON agreements(match_id);
CREATE INDEX idx_agreements_status ON agreements(status);
CREATE INDEX idx_agreements_number ON agreements(agreement_number);
CREATE INDEX idx_agreements_dates ON agreements(start_date, end_date);

-- Admin metrics indexes
CREATE INDEX idx_admin_metrics_date ON admin_metrics(metric_date DESC);

-- Audit log indexes
CREATE INDEX idx_audit_user ON audit_log(user_id, created_at DESC);
CREATE INDEX idx_audit_table_record ON audit_log(table_name, record_id);
CREATE INDEX idx_audit_action ON audit_log(action, created_at DESC);
CREATE INDEX idx_audit_created ON audit_log(created_at DESC);

-- Create update timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update timestamp triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_creators_updated_at BEFORE UPDATE ON creators
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_brands_updated_at BEFORE UPDATE ON brands
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_creator_preferences_updated_at BEFORE UPDATE ON creator_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_brand_preferences_updated_at BEFORE UPDATE ON brand_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_negotiations_updated_at BEFORE UPDATE ON negotiations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_agreements_updated_at BEFORE UPDATE ON agreements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admin_metrics_updated_at BEFORE UPDATE ON admin_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create audit trigger function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_log(user_id, action, table_name, record_id, new_values)
        VALUES (current_setting('app.current_user_id', TRUE)::UUID, 'create', TG_TABLE_NAME, NEW.id, to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_log(user_id, action, table_name, record_id, old_values, new_values)
        VALUES (current_setting('app.current_user_id', TRUE)::UUID, 'update', TG_TABLE_NAME, NEW.id, to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_log(user_id, action, table_name, record_id, old_values)
        VALUES (current_setting('app.current_user_id', TRUE)::UUID, 'delete', TG_TABLE_NAME, OLD.id, to_jsonb(OLD));
        RETURN OLD;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Apply audit triggers to sensitive tables
CREATE TRIGGER audit_users AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_agreements AFTER INSERT OR UPDATE OR DELETE ON agreements
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_negotiations AFTER INSERT OR UPDATE OR DELETE ON negotiations
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Comments for documentation
COMMENT ON TABLE users IS 'Core user authentication and profile data';
COMMENT ON TABLE creators IS 'Creator-specific profile information and preferences';
COMMENT ON TABLE brands IS 'Brand/company profile information and preferences';
COMMENT ON TABLE social_metrics IS 'Time-series social media metrics data for creators';
COMMENT ON TABLE matches IS 'AI-generated matches between creators and brands';
COMMENT ON TABLE negotiations IS 'Active negotiations between matched parties';
COMMENT ON TABLE agreements IS 'Finalized partnership agreements';
COMMENT ON TABLE admin_metrics IS 'Aggregated metrics for admin dashboard';
COMMENT ON TABLE audit_log IS 'Comprehensive audit trail for GDPR/CCPA compliance';

COMMENT ON COLUMN users.is_deleted IS 'Soft delete flag for GDPR right to be forgotten';
COMMENT ON COLUMN matches.match_score IS 'AI-calculated compatibility score (0-100)';
COMMENT ON COLUMN agreements.document_hash IS 'SHA-256 hash for document integrity verification';
COMMENT ON COLUMN audit_log.old_values IS 'Previous state of the record (for updates and deletes)';
COMMENT ON COLUMN audit_log.new_values IS 'New state of the record (for inserts and updates)';