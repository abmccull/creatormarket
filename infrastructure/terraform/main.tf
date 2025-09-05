terraform {
  required_version = ">= 1.5.0"
  
  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.30"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.23"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.11"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 4.20"
    }
  }
  
  backend "s3" {
    endpoint                    = "https://nyc3.digitaloceanspaces.com"
    key                        = "terraform/creatormarket.tfstate"
    bucket                     = "creatormarket-terraform-state"
    region                     = "us-east-1"
    skip_credentials_validation = true
    skip_metadata_api_check    = true
  }
}

# Variables
variable "do_token" {
  description = "DigitalOcean API Token"
  type        = string
  sensitive   = true
}

variable "cf_api_token" {
  description = "Cloudflare API Token"
  type        = string
  sensitive   = true
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "production"
}

variable "region" {
  description = "DigitalOcean region"
  type        = string
  default     = "nyc3"
}

# Providers
provider "digitalocean" {
  token = var.do_token
}

provider "cloudflare" {
  api_token = var.cf_api_token
}

# VPC Network
resource "digitalocean_vpc" "main" {
  name     = "creatormarket-${var.environment}-vpc"
  region   = var.region
  ip_range = "10.10.10.0/24"
}

# Kubernetes Cluster
resource "digitalocean_kubernetes_cluster" "main" {
  name    = "creatormarket-${var.environment}"
  region  = var.region
  version = "1.29.1-do.0"
  
  vpc_uuid = digitalocean_vpc.main.id
  
  node_pool {
    name       = "worker-pool"
    size       = "s-4vcpu-8gb"
    auto_scale = true
    min_nodes  = 3
    max_nodes  = 10
    
    labels = {
      environment = var.environment
      role        = "worker"
    }
    
    tags = ["creatormarket", var.environment, "k8s-worker"]
  }
  
  maintenance_policy {
    day        = "sunday"
    start_time = "04:00"
  }
  
  tags = ["creatormarket", var.environment, "kubernetes"]
}

# Database Cluster (PostgreSQL)
resource "digitalocean_database_cluster" "postgres" {
  name       = "creatormarket-${var.environment}-db"
  engine     = "pg"
  version    = "15"
  size       = "db-s-2vcpu-4gb"
  region     = var.region
  node_count = 3
  
  private_network_uuid = digitalocean_vpc.main.id
  
  maintenance_window {
    day  = "sunday"
    hour = "04:00:00"
  }
  
  tags = ["creatormarket", var.environment, "database"]
}

resource "digitalocean_database_db" "main" {
  cluster_id = digitalocean_database_cluster.postgres.id
  name       = "creatormarket"
}

resource "digitalocean_database_user" "app" {
  cluster_id = digitalocean_database_cluster.postgres.id
  name       = "app_user"
}

# Redis Cluster
resource "digitalocean_database_cluster" "redis" {
  name       = "creatormarket-${var.environment}-redis"
  engine     = "redis"
  version    = "7"
  size       = "db-s-1vcpu-1gb"
  region     = var.region
  node_count = 1
  
  eviction_policy      = "allkeys-lru"
  private_network_uuid = digitalocean_vpc.main.id
  
  maintenance_window {
    day  = "sunday"
    hour = "04:00:00"
  }
  
  tags = ["creatormarket", var.environment, "redis"]
}

# Load Balancer
resource "digitalocean_loadbalancer" "main" {
  name     = "creatormarket-${var.environment}-lb"
  region   = var.region
  vpc_uuid = digitalocean_vpc.main.id
  
  forwarding_rule {
    entry_port      = 443
    entry_protocol  = "https"
    target_port     = 30443
    target_protocol = "https"
    
    certificate_name = digitalocean_certificate.main.name
  }
  
  forwarding_rule {
    entry_port      = 80
    entry_protocol  = "http"
    target_port     = 30080
    target_protocol = "http"
  }
  
  healthcheck {
    port     = 30080
    protocol = "http"
    path     = "/health"
    
    check_interval_seconds   = 10
    response_timeout_seconds = 5
    healthy_threshold        = 3
    unhealthy_threshold      = 5
  }
  
  sticky_sessions {
    type               = "cookies"
    cookie_name        = "lb"
    cookie_ttl_seconds = 300
  }
  
  redirect_http_to_https = true
  enable_proxy_protocol  = true
  enable_backend_keepalive = true
  
  algorithm = "round_robin"
  
  droplet_tag = "k8s:${digitalocean_kubernetes_cluster.main.id}"
  
  tags = ["creatormarket", var.environment, "loadbalancer"]
}

# SSL Certificate
resource "digitalocean_certificate" "main" {
  name    = "creatormarket-${var.environment}-cert"
  type    = "lets_encrypt"
  domains = ["api.creatormarket.io"]
  
  lifecycle {
    create_before_destroy = true
  }
}

# Container Registry
resource "digitalocean_container_registry" "main" {
  name                   = "creatormarket"
  subscription_tier_slug = "professional"
  region                 = var.region
}

resource "digitalocean_container_registry_docker_credentials" "main" {
  registry_name = digitalocean_container_registry.main.name
}

# Spaces (Object Storage)
resource "digitalocean_spaces_bucket" "main" {
  name   = "creatormarket-${var.environment}-assets"
  region = var.region
  acl    = "private"
  
  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "PUT", "POST", "DELETE", "HEAD"]
    allowed_origins = ["https://creatormarket.io", "https://www.creatormarket.io"]
    max_age_seconds = 3000
  }
  
  lifecycle_rule {
    enabled = true
    
    expiration {
      days = 90
    }
    
    noncurrent_version_expiration {
      days = 30
    }
  }
  
  versioning {
    enabled = true
  }
}

resource "digitalocean_spaces_bucket" "backups" {
  name   = "creatormarket-${var.environment}-backups"
  region = var.region
  acl    = "private"
  
  lifecycle_rule {
    enabled = true
    
    expiration {
      days = 30
    }
  }
  
  versioning {
    enabled = true
  }
}

# CDN
resource "digitalocean_cdn" "main" {
  origin           = digitalocean_spaces_bucket.main.bucket_domain_name
  custom_domain    = "cdn.creatormarket.io"
  certificate_name = digitalocean_certificate.cdn.name
  
  ttl = 3600
}

resource "digitalocean_certificate" "cdn" {
  name    = "creatormarket-${var.environment}-cdn-cert"
  type    = "lets_encrypt"
  domains = ["cdn.creatormarket.io"]
  
  lifecycle {
    create_before_destroy = true
  }
}

# Firewall Rules
resource "digitalocean_firewall" "k8s" {
  name = "creatormarket-${var.environment}-k8s-firewall"
  
  droplet_ids = []
  tags        = ["k8s:${digitalocean_kubernetes_cluster.main.id}"]
  
  inbound_rule {
    protocol         = "tcp"
    port_range       = "80"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }
  
  inbound_rule {
    protocol         = "tcp"
    port_range       = "443"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }
  
  inbound_rule {
    protocol                  = "tcp"
    port_range                = "1-65535"
    source_load_balancer_uids = [digitalocean_loadbalancer.main.id]
  }
  
  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
  
  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
  
  outbound_rule {
    protocol              = "icmp"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

resource "digitalocean_firewall" "database" {
  name = "creatormarket-${var.environment}-db-firewall"
  
  tags = [
    digitalocean_database_cluster.postgres.urn,
    digitalocean_database_cluster.redis.urn
  ]
  
  inbound_rule {
    protocol    = "tcp"
    port_range  = "5432"
    source_tags = ["k8s:${digitalocean_kubernetes_cluster.main.id}"]
  }
  
  inbound_rule {
    protocol    = "tcp"
    port_range  = "6379"
    source_tags = ["k8s:${digitalocean_kubernetes_cluster.main.id}"]
  }
}

# Monitoring
resource "digitalocean_monitor_alert" "cpu_alert" {
  alerts {
    email = ["ops@creatormarket.io"]
    slack {
      channel = "#alerts"
      url     = "https://hooks.slack.com/services/xxx"
    }
  }
  
  window      = "5m"
  type        = "v1/insights/droplet/cpu"
  compare     = "GreaterThan"
  value       = 80
  enabled     = true
  tags        = ["k8s:${digitalocean_kubernetes_cluster.main.id}"]
  description = "Alert when CPU usage exceeds 80%"
}

resource "digitalocean_monitor_alert" "memory_alert" {
  alerts {
    email = ["ops@creatormarket.io"]
    slack {
      channel = "#alerts"
      url     = "https://hooks.slack.com/services/xxx"
    }
  }
  
  window      = "5m"
  type        = "v1/insights/droplet/memory_utilization_percent"
  compare     = "GreaterThan"
  value       = 85
  enabled     = true
  tags        = ["k8s:${digitalocean_kubernetes_cluster.main.id}"]
  description = "Alert when memory usage exceeds 85%"
}

resource "digitalocean_monitor_alert" "disk_alert" {
  alerts {
    email = ["ops@creatormarket.io"]
    slack {
      channel = "#alerts"
      url     = "https://hooks.slack.com/services/xxx"
    }
  }
  
  window      = "5m"
  type        = "v1/insights/droplet/disk_utilization_percent"
  compare     = "GreaterThan"
  value       = 90
  enabled     = true
  tags        = ["k8s:${digitalocean_kubernetes_cluster.main.id}"]
  description = "Alert when disk usage exceeds 90%"
}

# Project
resource "digitalocean_project" "main" {
  name        = "CreatorMarket ${var.environment}"
  description = "Creator-Brand Equity Partnership Marketplace"
  purpose     = "Web Application"
  environment = var.environment
  
  resources = [
    digitalocean_kubernetes_cluster.main.urn,
    digitalocean_database_cluster.postgres.urn,
    digitalocean_database_cluster.redis.urn,
    digitalocean_loadbalancer.main.urn,
    digitalocean_spaces_bucket.main.urn,
    digitalocean_spaces_bucket.backups.urn,
    digitalocean_container_registry.main.urn,
  ]
}

# Outputs
output "kubernetes_cluster_endpoint" {
  value     = digitalocean_kubernetes_cluster.main.endpoint
  sensitive = true
}

output "database_uri" {
  value     = digitalocean_database_cluster.postgres.uri
  sensitive = true
}

output "redis_uri" {
  value     = digitalocean_database_cluster.redis.uri
  sensitive = true
}

output "load_balancer_ip" {
  value = digitalocean_loadbalancer.main.ip
}

output "container_registry_endpoint" {
  value = digitalocean_container_registry.main.endpoint
}

output "spaces_endpoint" {
  value = digitalocean_spaces_bucket.main.bucket_domain_name
}

output "kubeconfig" {
  value     = digitalocean_kubernetes_cluster.main.kube_config[0].raw_config
  sensitive = true
}