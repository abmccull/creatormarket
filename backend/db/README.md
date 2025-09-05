# Creator-Brand Equity Partnership Marketplace Database

## Overview

This directory contains the complete PostgreSQL database schema for the Creator-Brand Equity Partnership Marketplace, designed specifically for deployment on Supabase. The schema implements a comprehensive data model supporting creator-brand matching, negotiations, agreements, and compliance with GDPR/CCPA requirements.

## Architecture Highlights

- **Scalable Design**: Normalized schema with strategic denormalization for performance
- **Security-First**: Comprehensive Row Level Security (RLS) policies ensuring data protection
- **Audit Trail**: Complete audit logging for GDPR/CCPA compliance
- **Performance Optimized**: Strategic indexing for sub-50ms query response times
- **Real-time Ready**: Designed for Supabase real-time subscriptions

## File Structure

```
backend/db/
├── 001_schema.sql           # Complete database schema with tables, types, and indexes
├── 002_rls_policies.sql     # Row Level Security policies for all tables
├── 003_functions.sql        # Business logic functions and stored procedures
├── 004_seed_data.sql        # Sample data for development and testing
├── migrations/
│   └── 001_initial_setup.sql # Migration script for initial deployment
└── README.md                # This file
```

## Database Schema

### Core Tables

1. **Users & Authentication**
   - `users`: Core authentication and profile data
   - `user_sessions`: JWT session management
   - `creators`: Creator-specific profiles
   - `brands`: Brand/company profiles

2. **Matching & Discovery**
   - `matches`: AI-generated creator-brand matches
   - `match_interactions`: User interactions with matches
   - `creator_preferences`: Creator matching preferences
   - `brand_preferences`: Brand matching preferences

3. **Negotiations & Agreements**
   - `negotiations`: Active partnership negotiations
   - `negotiation_messages`: Chat messages between parties
   - `agreements`: Finalized partnership agreements
   - `agreement_versions`: Agreement version history

4. **Analytics & Metrics**
   - `social_metrics`: Time-series social media data
   - `admin_metrics`: Aggregated platform metrics
   - `audit_log`: Comprehensive audit trail

## Key Features

### 1. Row Level Security (RLS)

Every table has comprehensive RLS policies ensuring:
- Users can only access their own data
- Creators and brands can view public profiles
- Match participants can access shared negotiations
- Admins have appropriate elevated access

### 2. GDPR/CCPA Compliance

- **Soft Delete**: User data is anonymized rather than deleted
- **Audit Trail**: Complete audit log of all data changes
- **Data Export**: Built-in function for user data export
- **Right to be Forgotten**: Anonymization functions for compliance

### 3. Performance Optimization

- **Strategic Indexes**: B-tree, GIN, and composite indexes
- **Materialized Views**: For complex aggregations (future enhancement)
- **Query Optimization**: Functions use efficient query patterns
- **Connection Pooling**: Designed for Supabase's connection pooler

### 4. Business Logic Functions

Key functions include:
- `calculate_match_score()`: AI-based matching algorithm
- `generate_matches_for_user()`: Creates new matches
- `start_negotiation()`: Initiates partnership discussions
- `create_agreement_from_negotiation()`: Finalizes agreements
- `handle_swipe_action()`: Manages match interactions
- `soft_delete_user()`: GDPR-compliant user deletion
- `export_user_data()`: Complete data export for users

## Deployment Guide

### Prerequisites

- Supabase project created
- PostgreSQL 14+ (provided by Supabase)
- Supabase CLI installed (optional)

### Step 1: Initial Setup

1. **Via Supabase Dashboard:**
   ```sql
   -- Run each file in order:
   -- 1. Copy and execute 001_schema.sql
   -- 2. Copy and execute 002_rls_policies.sql
   -- 3. Copy and execute 003_functions.sql
   -- 4. (Optional) Execute 004_seed_data.sql for test data
   ```

2. **Via Supabase CLI:**
   ```bash
   # Connect to your Supabase project
   supabase link --project-ref your-project-ref

   # Run migrations
   supabase db push
   ```

3. **Via psql:**
   ```bash
   # Connect to your Supabase database
   psql postgresql://[user]:[password]@[host]/postgres

   # Execute files in order
   \i 001_schema.sql
   \i 002_rls_policies.sql
   \i 003_functions.sql
   \i 004_seed_data.sql  # Optional: test data
   ```

### Step 2: Configure Supabase

1. **Enable Realtime:**
   ```sql
   -- Enable realtime for specific tables
   ALTER PUBLICATION supabase_realtime ADD TABLE matches;
   ALTER PUBLICATION supabase_realtime ADD TABLE negotiation_messages;
   ALTER PUBLICATION supabase_realtime ADD TABLE agreements;
   ```

2. **Configure Auth:**
   - Enable email authentication in Supabase dashboard
   - Configure JWT expiry (recommended: 1 hour)
   - Set up email templates for verification

3. **Set up Storage Buckets:**
   ```sql
   -- Create storage buckets for files
   INSERT INTO storage.buckets (id, name, public) VALUES
   ('avatars', 'avatars', true),
   ('documents', 'documents', false),
   ('media-kits', 'media-kits', false);
   ```

### Step 3: Environment Variables

Create `.env` file with:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
DATABASE_URL=postgresql://postgres:[password]@[host]/postgres
```

## Security Considerations

### Authentication Flow

1. Users register via `create_user_with_profile()` function
2. JWT tokens are issued and managed via `user_sessions`
3. RLS policies enforce access control at database level
4. Service role should only be used for admin operations

### Data Protection

- **Encryption at Rest**: Handled by Supabase
- **TLS in Transit**: Enforced by Supabase
- **Password Hashing**: Use bcrypt with cost factor 10+
- **Session Management**: JWT with refresh tokens

### Best Practices

1. **Never expose service role key** in client applications
2. **Use anon key** for client-side operations
3. **Implement rate limiting** at API level
4. **Regular security audits** of RLS policies
5. **Monitor audit logs** for suspicious activity

## Performance Tuning

### Query Optimization

1. **Monitor slow queries:**
   ```sql
   SELECT * FROM pg_stat_statements 
   WHERE mean_exec_time > 50 
   ORDER BY mean_exec_time DESC;
   ```

2. **Analyze query plans:**
   ```sql
   EXPLAIN ANALYZE your_query_here;
   ```

3. **Update statistics:**
   ```sql
   ANALYZE;
   ```

### Index Management

Regular index maintenance:
```sql
-- Rebuild indexes if fragmented
REINDEX TABLE matches;
REINDEX TABLE social_metrics;

-- Update table statistics
VACUUM ANALYZE;
```

## Maintenance

### Daily Tasks (Automated)

- Calculate admin metrics: `calculate_daily_admin_metrics()`
- Clean expired matches: `cleanup_expired_matches()`
- Update creator metrics: `update_creator_aggregated_metrics()`

### Weekly Tasks

- Review audit logs for anomalies
- Check index usage and performance
- Backup verification

### Monthly Tasks

- Anonymize old audit logs
- Review and optimize slow queries
- Update RLS policies if needed

## Troubleshooting

### Common Issues

1. **RLS Policy Violations:**
   ```sql
   -- Check current user context
   SELECT auth.user_id(), auth.user_role();
   
   -- Test policy manually
   SET LOCAL app.current_user_id = 'user-uuid';
   SELECT * FROM table_name;
   ```

2. **Performance Issues:**
   ```sql
   -- Check table sizes
   SELECT 
     schemaname,
     tablename,
     pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
   FROM pg_tables
   WHERE schemaname = 'public'
   ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
   ```

3. **Migration Failures:**
   ```sql
   -- Check migration status
   SELECT * FROM schema_migrations;
   
   -- Rollback if needed
   BEGIN;
   -- Run rollback commands from migration file
   ROLLBACK;
   ```

## Testing

### Unit Tests for Functions

```sql
-- Test match score calculation
SELECT calculate_match_score(
  '11111111-1111-1111-1111-111111111111'::UUID,
  '66666666-6666-6666-6666-666666666666'::UUID
);

-- Test user creation
SELECT create_user_with_profile(
  'test@example.com',
  '$2b$10$TestHash',
  'creator',
  'Test',
  'User',
  '{"display_name": "TestCreator"}'::JSONB
);
```

### RLS Policy Tests

```sql
-- Test as specific user
SET LOCAL app.current_user_id = 'user-uuid';

-- Try various operations
SELECT * FROM matches WHERE creator_id = 'user-uuid';
UPDATE creators SET bio = 'New bio' WHERE user_id = 'user-uuid';
```

## API Integration

### Supabase Client Setup

```javascript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
)

// Example: Fetch matches for current user
const { data, error } = await supabase
  .from('matches')
  .select(`
    *,
    creator:creators(*),
    brand:brands(*)
  `)
  .eq('status', 'pending')
  .order('match_score', { ascending: false })
```

### Real-time Subscriptions

```javascript
// Subscribe to new messages
const channel = supabase
  .channel('negotiations')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'negotiation_messages',
      filter: `negotiation_id=eq.${negotiationId}`
    },
    (payload) => {
      console.log('New message:', payload.new)
    }
  )
  .subscribe()
```

## Support

For questions or issues:
1. Check Supabase documentation: https://supabase.com/docs
2. Review PostgreSQL documentation: https://www.postgresql.org/docs/
3. Contact the database architecture team

## License

Proprietary - Creator-Brand Equity Partnership Marketplace

---

Last Updated: January 21, 2025
Version: 1.0.0