const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

// Create mock client for development when Supabase credentials are not configured
const createMockClient = () => ({
  from: () => ({
    select: () => ({ data: [], error: null }),
    insert: () => ({ data: [], error: null }),
    update: () => ({ data: [], error: null }),
    delete: () => ({ data: [], error: null }),
    single: () => ({ data: null, error: null }),
    eq: () => ({ data: [], error: null }),
    gte: () => ({ data: [], error: null }),
    lt: () => ({ data: [], error: null }),
    order: () => ({ data: [], error: null }),
    range: () => ({ data: [], error: null })
  })
});

let supabase, supabaseAdmin;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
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