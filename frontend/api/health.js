/**
 * Health check endpoint for Vercel Edge Function
 * Returns server status and environment information
 */

export const config = {
  runtime: 'edge',
};

export default async function handler(request) {
  const startTime = Date.now();
  
  // Perform basic health checks
  const checks = {
    api: await checkAPIHealth(),
    database: await checkDatabaseHealth(),
    cache: await checkCacheHealth(),
  };
  
  const allHealthy = Object.values(checks).every(check => check.healthy);
  const responseTime = Date.now() - startTime;
  
  const response = {
    status: allHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    version: process.env.VERCEL_GIT_COMMIT_SHA || 'unknown',
    environment: process.env.VERCEL_ENV || 'development',
    region: process.env.VERCEL_REGION || 'unknown',
    responseTime: `${responseTime}ms`,
    checks,
  };
  
  return new Response(JSON.stringify(response, null, 2), {
    status: allHealthy ? 200 : 503,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}

async function checkAPIHealth() {
  try {
    const response = await fetch(`${process.env.REACT_APP_API_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });
    
    return {
      healthy: response.ok,
      statusCode: response.status,
      responseTime: response.headers.get('X-Response-Time') || 'N/A',
    };
  } catch (error) {
    return {
      healthy: false,
      error: error.message,
    };
  }
}

async function checkDatabaseHealth() {
  try {
    // Check Supabase connection
    const response = await fetch(`${process.env.REACT_APP_SUPABASE_URL}/rest/v1/`, {
      headers: {
        'apikey': process.env.REACT_APP_SUPABASE_ANON_KEY,
      },
      signal: AbortSignal.timeout(5000),
    });
    
    return {
      healthy: response.ok,
      statusCode: response.status,
    };
  } catch (error) {
    return {
      healthy: false,
      error: error.message,
    };
  }
}

async function checkCacheHealth() {
  try {
    // Check Redis through API endpoint
    const response = await fetch(`${process.env.REACT_APP_API_URL}/health/cache`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });
    
    return {
      healthy: response.ok,
      statusCode: response.status,
    };
  } catch (error) {
    return {
      healthy: false,
      error: error.message,
    };
  }
}