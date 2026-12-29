const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

// Create mock client for development when Supabase credentials are not configured
const createQuery = () => {
  const query = {
    select: () => query,
    insert: () => query,
    update: () => query,
    delete: () => query,
    eq: () => query,
    gte: () => query,
    lt: () => query,
    order: () => query,
    range: () => query,
    single: async () => ({ data: null, error: null }),
    then: (resolve) => resolve({ data: [], error: null })
  };
  return query;
};

const createMockClient = () => ({
  from: () => createQuery()
});

let supabase, supabaseAdmin;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
  if ((process.env.NODE_ENV || 'development') === 'production') {
    throw new Error('SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_KEY are required in production');
  }

  console.warn('⚠️  Supabase credentials not configured. Using mock client for development.');
  console.warn('📝 Please update your .env file with proper Supabase credentials.');

  supabase = createMockClient();
  supabaseAdmin = createMockClient();
} else {
  // Client for general operations (with RLS)
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: false
    }
  });

  // Service client for admin operations (bypasses RLS)
  supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

module.exports = {
  supabase,
  supabaseAdmin
};