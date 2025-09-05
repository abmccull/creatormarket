-- Migration: Initial Database Setup
-- Version: 001
-- Description: Creates initial database schema for Creator-Brand Equity Partnership Marketplace
-- Date: 2025-01-21
-- Direction: UP

BEGIN;

-- Check if migration has already been applied
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'schema_migrations') THEN
        CREATE TABLE schema_migrations (
            version INTEGER PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            applied_at TIMESTAMPTZ DEFAULT NOW()
        );
    END IF;
    
    IF EXISTS (SELECT 1 FROM schema_migrations WHERE version = 1) THEN
        RAISE NOTICE 'Migration 001 already applied, skipping...';
        RETURN;
    END IF;
END $$;

-- Source the main schema file
\i ../001_schema.sql

-- Source the RLS policies
\i ../002_rls_policies.sql

-- Source the functions
\i ../003_functions.sql

-- Record migration
INSERT INTO schema_migrations (version, name) 
VALUES (1, '001_initial_setup')
ON CONFLICT (version) DO NOTHING;

COMMIT;

-- Migration rollback script
-- To rollback, save this as 001_initial_setup_down.sql

/*
BEGIN;

-- Drop all functions
DROP FUNCTION IF EXISTS run_daily_maintenance() CASCADE;
DROP FUNCTION IF EXISTS anonymize_old_audit_logs(INTEGER) CASCADE;
DROP FUNCTION IF EXISTS cleanup_expired_matches() CASCADE;
DROP FUNCTION IF EXISTS handle_swipe_action(UUID, UUID, VARCHAR) CASCADE;
DROP FUNCTION IF EXISTS calculate_daily_admin_metrics(DATE) CASCADE;
DROP FUNCTION IF EXISTS update_creator_aggregated_metrics(UUID) CASCADE;
DROP FUNCTION IF EXISTS import_social_metrics_batch(JSONB[]) CASCADE;
DROP FUNCTION IF EXISTS create_agreement_from_negotiation(UUID, JSONB) CASCADE;
DROP FUNCTION IF EXISTS start_negotiation(UUID) CASCADE;
DROP FUNCTION IF EXISTS generate_matches_for_user(UUID, INTEGER) CASCADE;
DROP FUNCTION IF EXISTS calculate_match_score(UUID, UUID) CASCADE;
DROP FUNCTION IF EXISTS soft_delete_user(UUID) CASCADE;
DROP FUNCTION IF EXISTS create_user_with_profile(VARCHAR, TEXT, user_role, VARCHAR, VARCHAR, JSONB) CASCADE;
DROP FUNCTION IF EXISTS export_user_data(UUID) CASCADE;
DROP FUNCTION IF EXISTS validate_user_access(UUID, TEXT, UUID) CASCADE;
DROP FUNCTION IF EXISTS auth.is_admin() CASCADE;
DROP FUNCTION IF EXISTS auth.user_role() CASCADE;
DROP FUNCTION IF EXISTS auth.user_id() CASCADE;
DROP FUNCTION IF EXISTS audit_trigger_function() CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Drop all tables
DROP TABLE IF EXISTS audit_log CASCADE;
DROP TABLE IF EXISTS admin_metrics CASCADE;
DROP TABLE IF EXISTS agreement_versions CASCADE;
DROP TABLE IF EXISTS agreements CASCADE;
DROP TABLE IF EXISTS negotiation_messages CASCADE;
DROP TABLE IF EXISTS negotiations CASCADE;
DROP TABLE IF EXISTS match_interactions CASCADE;
DROP TABLE IF EXISTS matches CASCADE;
DROP TABLE IF EXISTS social_metrics CASCADE;
DROP TABLE IF EXISTS brand_preferences CASCADE;
DROP TABLE IF EXISTS creator_preferences CASCADE;
DROP TABLE IF EXISTS brands CASCADE;
DROP TABLE IF EXISTS creators CASCADE;
DROP TABLE IF EXISTS user_sessions CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop custom types
DROP TYPE IF EXISTS audit_action CASCADE;
DROP TYPE IF EXISTS notification_type CASCADE;
DROP TYPE IF EXISTS platform_type CASCADE;
DROP TYPE IF EXISTS agreement_status CASCADE;
DROP TYPE IF EXISTS match_status CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- Drop extensions
DROP EXTENSION IF EXISTS btree_gin CASCADE;
DROP EXTENSION IF EXISTS pg_trgm CASCADE;
DROP EXTENSION IF EXISTS pgcrypto CASCADE;
DROP EXTENSION IF EXISTS "uuid-ossp" CASCADE;

-- Remove migration record
DELETE FROM schema_migrations WHERE version = 1;

COMMIT;
*/