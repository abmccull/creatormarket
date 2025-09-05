/**
 * CloudFlare Worker for Image Optimization
 * Provides on-the-fly image resizing, format conversion, and caching
 */

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

// Supported image formats
const SUPPORTED_FORMATS = ['webp', 'avif', 'jpg', 'jpeg', 'png', 'gif']

// Maximum dimensions
const MAX_WIDTH = 4096
const MAX_HEIGHT = 4096

// Cache TTL (30 days)
const CACHE_TTL = 30 * 24 * 60 * 60

async function handleRequest(request) {
  const url = new URL(request.url)
  const cache = caches.default
  
  // Parse query parameters
  const params = {
    width: parseInt(url.searchParams.get('w') || url.searchParams.get('width')) || null,
    height: parseInt(url.searchParams.get('h') || url.searchParams.get('height')) || null,
    quality: parseInt(url.searchParams.get('q') || url.searchParams.get('quality')) || 85,
    format: url.searchParams.get('f') || url.searchParams.get('format') || 'auto',
    fit: url.searchParams.get('fit') || 'contain',
    sharpen: parseFloat(url.searchParams.get('sharpen')) || 0,
    blur: parseInt(url.searchParams.get('blur')) || 0
  }
  
  // Validate parameters
  if (params.width && (params.width < 1 || params.width > MAX_WIDTH)) {
    return new Response('Invalid width parameter', { status: 400 })
  }
  if (params.height && (params.height < 1 || params.height > MAX_HEIGHT)) {
    return new Response('Invalid height parameter', { status: 400 })
  }
  if (params.quality < 1 || params.quality > 100) {
    return new Response('Invalid quality parameter', { status: 400 })
  }
  
  // Auto format detection based on Accept header
  if (params.format === 'auto') {
    const accept = request.headers.get('Accept') || ''
    if (accept.includes('image/avif')) {
      params.format = 'avif'
    } else if (accept.includes('image/webp')) {
      params.format = 'webp'
    } else {
      params.format = 'jpg'
    }
  }
  
  // Generate cache key
  const cacheKey = new Request(
    `${url.origin}${url.pathname}?w=${params.width}&h=${params.height}&q=${params.quality}&f=${params.format}&fit=${params.fit}&sharpen=${params.sharpen}&blur=${params.blur}`,
    request
  )
  
  // Check cache
  let response = await cache.match(cacheKey)
  if (response) {
    // Add cache hit header
    response = new Response(response.body, response)
    response.headers.set('CF-Cache-Status', 'HIT')
    response.headers.set('X-Image-Optimized', 'true')
    return response
  }
  
  // Fetch original image
  const imageRequest = new Request(url.origin + url.pathname, {
    headers: request.headers
  })
  
  const originResponse = await fetch(imageRequest, {
    cf: {
      // Cache original image at edge
      cacheTtl: CACHE_TTL,
      cacheEverything: true
    }
  })
  
  if (!originResponse.ok) {
    return originResponse
  }
  
  // Check if response is an image
  const contentType = originResponse.headers.get('Content-Type') || ''
  if (!contentType.startsWith('image/')) {
    return originResponse
  }
  
  // Apply CloudFlare Image Resizing
  const resizeOptions = {
    cf: {
      image: {
        width: params.width,
        height: params.height,
        quality: params.quality,
        format: params.format,
        fit: params.fit,
        sharpen: params.sharpen,
        blur: params.blur,
        // Additional optimizations
        metadata: 'none',
        background: '#FFFFFF',
        rotate: 0
      },
      // Polish and Mirage
      polish: 'lossless',
      mirage: true,
      // Cache settings
      cacheTtl: CACHE_TTL,
      cacheEverything: true
    }
  }
  
  // Process image
  let processedResponse = new Response(originResponse.body, originResponse)
  
  // Apply transformations using CloudFlare's Image Resizing API
  if (params.width || params.height || params.format !== 'auto') {
    const resizeUrl = new URL(request.url)
    resizeUrl.hostname = 'imageresizing.net'
    
    processedResponse = await fetch(resizeUrl, resizeOptions)
  }
  
  // Prepare response headers
  const headers = new Headers(processedResponse.headers)
  headers.set('Cache-Control', `public, max-age=${CACHE_TTL}, immutable`)
  headers.set('X-Image-Optimized', 'true')
  headers.set('X-Image-Format', params.format)
  headers.set('CF-Cache-Status', 'MISS')
  headers.set('Vary', 'Accept')
  
  // Add security headers
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  
  // Set correct content type
  const formatContentTypes = {
    'webp': 'image/webp',
    'avif': 'image/avif',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif'
  }
  headers.set('Content-Type', formatContentTypes[params.format] || 'image/jpeg')
  
  // Create final response
  response = new Response(processedResponse.body, {
    status: processedResponse.status,
    statusText: processedResponse.statusText,
    headers: headers
  })
  
  // Store in cache
  event.waitUntil(cache.put(cacheKey, response.clone()))
  
  // Store metadata in KV for analytics
  event.waitUntil(
    IMAGE_CACHE.put(
      `stats:${url.pathname}:${Date.now()}`,
      JSON.stringify({
        timestamp: Date.now(),
        originalSize: originResponse.headers.get('Content-Length'),
        optimizedSize: response.headers.get('Content-Length'),
        format: params.format,
        dimensions: `${params.width}x${params.height}`,
        quality: params.quality
      }),
      { expirationTtl: 86400 } // 24 hours
    )
  )
  
  return response
}

// Error handler
addEventListener('unhandledrejection', event => {
  console.error('Unhandled rejection:', event.reason)
})

// Scheduled analytics aggregation
addEventListener('scheduled', event => {
  event.waitUntil(aggregateStats())
})

async function aggregateStats() {
  const keys = await IMAGE_CACHE.list({ prefix: 'stats:' })
  
  let totalOriginalSize = 0
  let totalOptimizedSize = 0
  let requestCount = 0
  
  for (const key of keys.keys) {
    const data = await IMAGE_CACHE.get(key.name, 'json')
    if (data) {
      totalOriginalSize += parseInt(data.originalSize) || 0
      totalOptimizedSize += parseInt(data.optimizedSize) || 0
      requestCount++
    }
    // Clean up old entries
    await IMAGE_CACHE.delete(key.name)
  }
  
  // Store aggregated stats
  if (requestCount > 0) {
    const savings = ((totalOriginalSize - totalOptimizedSize) / totalOriginalSize * 100).toFixed(2)
    await IMAGE_CACHE.put(
      `analytics:${new Date().toISOString().split('T')[0]}`,
      JSON.stringify({
        date: new Date().toISOString(),
        requests: requestCount,
        originalBytes: totalOriginalSize,
        optimizedBytes: totalOptimizedSize,
        savingsPercent: savings
      }),
      { expirationTtl: 2592000 } // 30 days
    )
  }
}