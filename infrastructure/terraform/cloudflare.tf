# CloudFlare CDN and Performance Configuration

variable "cf_zone_id" {
  description = "CloudFlare Zone ID for creatormarket.io"
  type        = string
}

# DNS Records
resource "cloudflare_record" "apex" {
  zone_id = var.cf_zone_id
  name    = "@"
  value   = "creatormarket.io"
  type    = "CNAME"
  proxied = true
  ttl     = 1
}

resource "cloudflare_record" "www" {
  zone_id = var.cf_zone_id
  name    = "www"
  value   = "creatormarket.io"
  type    = "CNAME"
  proxied = true
  ttl     = 1
}

resource "cloudflare_record" "api" {
  zone_id = var.cf_zone_id
  name    = "api"
  value   = digitalocean_loadbalancer.main.ip
  type    = "A"
  proxied = true
  ttl     = 1
}

resource "cloudflare_record" "cdn" {
  zone_id = var.cf_zone_id
  name    = "cdn"
  value   = digitalocean_spaces_bucket.main.bucket_domain_name
  type    = "CNAME"
  proxied = true
  ttl     = 1
}

resource "cloudflare_record" "ml" {
  zone_id = var.cf_zone_id
  name    = "ml"
  value   = digitalocean_loadbalancer.main.ip
  type    = "A"
  proxied = true
  ttl     = 1
}

# Page Rules
resource "cloudflare_page_rule" "cache_static" {
  zone_id  = var.cf_zone_id
  target   = "*.creatormarket.io/static/*"
  priority = 1
  
  actions {
    cache_level         = "cache_everything"
    edge_cache_ttl      = 2628000  # 1 month
    browser_cache_ttl   = 2628000
    cache_key_fields {
      query_string {
        exclude = ["utm_*", "fbclid"]
      }
    }
  }
}

resource "cloudflare_page_rule" "cache_images" {
  zone_id  = var.cf_zone_id
  target   = "cdn.creatormarket.io/*"
  priority = 2
  
  actions {
    cache_level         = "cache_everything"
    edge_cache_ttl      = 7776000  # 3 months
    browser_cache_ttl   = 7776000
    polish              = "lossless"
    mirage              = "on"
    cache_key_fields {
      query_string {
        include = ["format", "width", "height", "quality"]
      }
    }
  }
}

resource "cloudflare_page_rule" "api_no_cache" {
  zone_id  = var.cf_zone_id
  target   = "api.creatormarket.io/*"
  priority = 3
  
  actions {
    cache_level = "bypass"
    disable_performance = false
    security_level = "high"
  }
}

# Firewall Rules
resource "cloudflare_firewall_rule" "rate_limit_api" {
  zone_id     = var.cf_zone_id
  description = "Rate limit API requests"
  filter_id   = cloudflare_filter.api_rate_limit.id
  action      = "challenge"
  priority    = 1
}

resource "cloudflare_filter" "api_rate_limit" {
  zone_id     = var.cf_zone_id
  description = "API rate limiting filter"
  expression  = "(http.host eq \"api.creatormarket.io\" and rate(60) > 100)"
}

resource "cloudflare_firewall_rule" "block_bad_bots" {
  zone_id     = var.cf_zone_id
  description = "Block known bad bots"
  filter_id   = cloudflare_filter.bad_bots.id
  action      = "block"
  priority    = 2
}

resource "cloudflare_filter" "bad_bots" {
  zone_id     = var.cf_zone_id
  description = "Bad bot filter"
  expression  = "(cf.client.bot) and not (cf.verified_bot)"
}

resource "cloudflare_firewall_rule" "geo_restrictions" {
  zone_id     = var.cf_zone_id
  description = "Geographic restrictions"
  filter_id   = cloudflare_filter.geo_restrict.id
  action      = "block"
  priority    = 3
}

resource "cloudflare_filter" "geo_restrict" {
  zone_id     = var.cf_zone_id
  description = "Block countries under sanctions"
  expression  = "(ip.geoip.country in {\"KP\" \"IR\" \"SY\" \"CU\"})"
}

# WAF Configuration
resource "cloudflare_waf_package" "owasp" {
  zone_id    = var.cf_zone_id
  package_id = "c504870194831cd12c3fc0284f294abb"  # OWASP ModSecurity Core Rule Set
  
  sensitivity = "high"
  action_mode = "challenge"
}

resource "cloudflare_waf_group" "sql_injection" {
  zone_id    = var.cf_zone_id
  group_id   = "de677e5818985db1285d0e80225f06e5"  # SQL Injection
  mode       = "on"
}

resource "cloudflare_waf_group" "xss" {
  zone_id    = var.cf_zone_id
  group_id   = "9c3a1b4e8d4f5678a9b0c1d2e3f4a5b6"  # XSS
  mode       = "on"
}

# Rate Limiting
resource "cloudflare_rate_limit" "api_auth" {
  zone_id   = var.cf_zone_id
  threshold = 5
  period    = 60
  
  match {
    request {
      url_pattern = "*/auth/login"
      schemes     = ["HTTPS"]
      methods     = ["POST"]
    }
  }
  
  action {
    mode    = "challenge"
    timeout = 600
  }
  
  description = "Rate limit login attempts"
}

resource "cloudflare_rate_limit" "api_general" {
  zone_id   = var.cf_zone_id
  threshold = 100
  period    = 60
  
  match {
    request {
      url_pattern = "api.creatormarket.io/*"
      schemes     = ["HTTPS"]
    }
  }
  
  action {
    mode    = "simulate"
    timeout = 60
  }
  
  description = "General API rate limiting"
}

# Load Balancing
resource "cloudflare_load_balancer" "main" {
  zone_id          = var.cf_zone_id
  name             = "api-lb"
  fallback_pool_id = cloudflare_load_balancer_pool.primary.id
  default_pool_ids = [cloudflare_load_balancer_pool.primary.id]
  description      = "Main API load balancer"
  proxied          = true
  ttl              = 30
  steering_policy  = "geo"
  
  region_pools {
    region   = "ENAM"
    pool_ids = [cloudflare_load_balancer_pool.primary.id]
  }
  
  region_pools {
    region   = "WEU"
    pool_ids = [cloudflare_load_balancer_pool.eu.id]
  }
  
  pop_pools {
    pop      = "LAX"
    pool_ids = [cloudflare_load_balancer_pool.west.id]
  }
  
  session_affinity            = "cookie"
  session_affinity_ttl        = 1800
  session_affinity_attributes {
    samesite = "Auto"
    secure   = "Auto"
  }
}

resource "cloudflare_load_balancer_pool" "primary" {
  name               = "primary-pool"
  minimum_origins    = 1
  notification_email = "ops@creatormarket.io"
  
  origins {
    name    = "primary-origin"
    address = digitalocean_loadbalancer.main.ip
    enabled = true
    weight  = 1
  }
  
  check_regions = ["ENAM"]
  description   = "Primary origin pool"
  
  monitor = cloudflare_load_balancer_monitor.health.id
}

resource "cloudflare_load_balancer_pool" "eu" {
  name               = "eu-pool"
  minimum_origins    = 1
  notification_email = "ops@creatormarket.io"
  
  origins {
    name    = "eu-origin"
    address = "eu.api.creatormarket.io"
    enabled = true
    weight  = 1
  }
  
  check_regions = ["WEU"]
  description   = "EU origin pool"
  
  monitor = cloudflare_load_balancer_monitor.health.id
}

resource "cloudflare_load_balancer_pool" "west" {
  name               = "west-pool"
  minimum_origins    = 1
  notification_email = "ops@creatormarket.io"
  
  origins {
    name    = "west-origin"
    address = "west.api.creatormarket.io"
    enabled = true
    weight  = 1
  }
  
  check_regions = ["WNAM"]
  description   = "West coast origin pool"
  
  monitor = cloudflare_load_balancer_monitor.health.id
}

resource "cloudflare_load_balancer_monitor" "health" {
  type        = "https"
  method      = "GET"
  path        = "/health"
  port        = 443
  timeout     = 5
  interval    = 30
  retries     = 2
  description = "API health check"
  
  expected_codes = "200"
  expected_body  = "healthy"
  
  header {
    header = "X-Health-Check"
    values = ["cloudflare"]
  }
}

# Workers for Edge Computing
resource "cloudflare_worker_script" "image_optimizer" {
  name    = "image-optimizer"
  content = file("${path.module}/workers/image-optimizer.js")
  
  plain_text_binding {
    name = "API_KEY"
    text = var.worker_api_key
  }
  
  kv_namespace_binding {
    name         = "IMAGE_CACHE"
    namespace_id = cloudflare_workers_kv_namespace.image_cache.id
  }
}

resource "cloudflare_worker_route" "image_optimizer" {
  zone_id     = var.cf_zone_id
  pattern     = "cdn.creatormarket.io/images/*"
  script_name = cloudflare_worker_script.image_optimizer.name
}

resource "cloudflare_workers_kv_namespace" "image_cache" {
  title = "image-cache"
}

resource "cloudflare_worker_script" "api_cache" {
  name    = "api-cache"
  content = file("${path.module}/workers/api-cache.js")
  
  kv_namespace_binding {
    name         = "CACHE"
    namespace_id = cloudflare_workers_kv_namespace.api_cache.id
  }
}

resource "cloudflare_worker_route" "api_cache" {
  zone_id     = var.cf_zone_id
  pattern     = "api.creatormarket.io/v1/public/*"
  script_name = cloudflare_worker_script.api_cache.name
}

resource "cloudflare_workers_kv_namespace" "api_cache" {
  title = "api-cache"
}

# Argo Smart Routing
resource "cloudflare_argo" "main" {
  zone_id        = var.cf_zone_id
  tiered_caching = "on"
  smart_routing  = "on"
}

# Cache Settings
resource "cloudflare_zone_settings_override" "main" {
  zone_id = var.cf_zone_id
  
  settings {
    always_online            = "on"
    always_use_https         = "on"
    automatic_https_rewrites = "on"
    brotli                   = "on"
    browser_cache_ttl        = 14400
    cache_level              = "aggressive"
    challenge_ttl            = 1800
    development_mode         = "off"
    early_hints              = "on"
    email_obfuscation        = "on"
    h2_prioritization        = "on"
    hotlink_protection       = "on"
    http2                    = "on"
    http3                    = "on"
    image_resizing           = "on"
    ip_geolocation           = "on"
    ipv6                     = "on"
    max_upload               = 100
    min_tls_version          = "1.2"
    minify {
      css  = "on"
      html = "on"
      js   = "on"
    }
    mirage                   = "on"
    opportunistic_encryption = "on"
    opportunistic_onion      = "on"
    orange_to_orange         = "on"
    origin_error_page_pass_thru = "off"
    polish                   = "lossless"
    prefetch_preload         = "on"
    privacy_pass             = "on"
    proxy_read_timeout       = "100"
    pseudo_ipv4              = "off"
    response_buffering       = "on"
    rocket_loader            = "on"
    security_level           = "medium"
    server_side_exclude      = "on"
    sort_query_string_for_cache = "on"
    ssl                      = "strict"
    tls_1_3                  = "on"
    true_client_ip_header    = "on"
    waf                      = "on"
    webp                     = "on"
    websockets               = "on"
    zero_rtt                 = "on"
  }
}

# Custom SSL Certificate
resource "cloudflare_custom_ssl" "main" {
  zone_id = var.cf_zone_id
  
  custom_ssl_options {
    certificate    = file("${path.module}/certs/creatormarket.crt")
    private_key    = file("${path.module}/certs/creatormarket.key")
    bundle_method  = "ubiquitous"
    type           = "sni_custom"
  }
}

# Analytics and Monitoring
resource "cloudflare_logpush_job" "main" {
  zone_id          = var.cf_zone_id
  enabled          = true
  name             = "creatormarket-logs"
  destination_conf = "s3://creatormarket-cf-logs/logs?region=us-east-1"
  dataset          = "http_requests"
  frequency        = "high"
  
  logpull_options = join(",", [
    "fields=ClientIP,ClientRequestHost,ClientRequestMethod,ClientRequestURI,EdgeEndTimestamp,EdgeResponseBytes,EdgeResponseStatus,EdgeStartTimestamp,RayID",
    "timestamps=rfc3339"
  ])
}