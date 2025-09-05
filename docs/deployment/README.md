# Deployment Guide

## Overview

This guide covers deployment procedures for the Creator-Brand Equity Partnership Marketplace across different environments and platforms.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Cloud Deployments](#cloud-deployments)
4. [Database Migrations](#database-migrations)
5. [SSL/TLS Configuration](#ssltls-configuration)
6. [Monitoring Setup](#monitoring-setup)
7. [Backup and Recovery](#backup-and-recovery)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### System Requirements

- **CPU**: Minimum 4 cores, recommended 8+ cores
- **RAM**: Minimum 8GB, recommended 16GB+
- **Storage**: Minimum 50GB SSD, recommended 100GB+ SSD
- **Network**: 100Mbps+ connection with low latency
- **OS**: Ubuntu 20.04 LTS or later, Amazon Linux 2, or RHEL 8+

### Software Requirements

```bash
# Required software versions
Node.js >= 20.2.1
Python >= 3.9
PostgreSQL >= 15 (or Supabase)
Redis >= 7.0
nginx >= 1.20 (for self-hosted)
Vercel CLI (for frontend deployment)
DigitalOcean CLI (for backend deployment)
```

### Access Requirements

- SSH access to deployment servers
- Admin access to cloud provider console
- Access to container registry
- Domain name and DNS management access
- SSL certificate or access to Let's Encrypt

## Environment Setup

### 1. Clone Repository

```bash
# Clone the repository
git clone https://github.com/creatormarket/creatormarket.git
cd creatormarket

# Checkout specific version/tag for production
git checkout tags/v1.0.0
```

### 2. Environment Configuration

```bash
# Copy environment template
cp config/environments/production.env .env

# Edit with your configuration
nano .env

# Set up secrets (use secret manager in production)
export PROD_DATABASE_URL="postgres://user:pass@host/db"
export PROD_JWT_SECRET="your-secure-jwt-secret"
# ... other secrets
```

### 3. Install Dependencies

```bash
# Backend dependencies
cd backend
npm ci --production

# ML Service dependencies
cd ../ml-service
pip install -r requirements.txt

# Return to root
cd ..
```

## Cloud Deployments

### Vercel (Frontend)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend
cd frontend
vercel --prod
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### Docker Compose Production Configuration

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
      - static_files:/usr/share/nginx/html/static
    depends_on:
      - backend
      - frontend
    networks:
      - creatormarket

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    environment:
      - NODE_ENV=production
    env_file:
      - .env
    volumes:
      - uploads:/app/uploads
    networks:
      - creatormarket
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure
        delay: 5s
        max_attempts: 3

  ml-service:
    build:
      context: ./ml-service
      dockerfile: Dockerfile.prod
    environment:
      - ENVIRONMENT=production
    env_file:
      - .env
    networks:
      - creatormarket
    deploy:
      replicas: 2
      restart_policy:
        condition: on-failure

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: creatormarket
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backup:/backup
    networks:
      - creatormarket
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - creatormarket
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
  redis_data:
  uploads:
  static_files:

networks:
  creatormarket:
    driver: bridge
```

## Kubernetes Deployment

### 1. Create Namespace

```yaml
# namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: creatormarket
```

### 2. Configure Secrets

```bash
# Create secrets
kubectl create secret generic cm-secrets \
  --from-env-file=.env \
  -n creatormarket

# Create image pull secret
kubectl create secret docker-registry regcred \
  --docker-server=your-registry.com \
  --docker-username=your-username \
  --docker-password=your-password \
  -n creatormarket
```

### 3. Deploy Application

```yaml
# backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: creatormarket
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: creatormarket/backend:latest
        ports:
        - containerPort: 5000
        envFrom:
        - secretRef:
            name: cm-secrets
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 5000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: backend-service
  namespace: creatormarket
spec:
  selector:
    app: backend
  ports:
  - port: 5000
    targetPort: 5000
  type: ClusterIP
```

### 4. Apply Configurations

```bash
# Apply all configurations
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n creatormarket

# View logs
kubectl logs -f deployment/backend -n creatormarket
```

## Cloud Deployments

### AWS Deployment

#### 1. Infrastructure Setup

```bash
# Using AWS CLI
aws cloudformation create-stack \
  --stack-name creatormarket-prod \
  --template-body file://aws/cloudformation.yaml \
  --parameters file://aws/parameters.json \
  --capabilities CAPABILITY_IAM
```

#### 2. ECS Deployment

```bash
# Build and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin $ECR_REGISTRY
docker build -t creatormarket-backend ./backend
docker tag creatormarket-backend:latest $ECR_REGISTRY/creatormarket-backend:latest
docker push $ECR_REGISTRY/creatormarket-backend:latest

# Update ECS service
aws ecs update-service \
  --cluster creatormarket-cluster \
  --service backend-service \
  --force-new-deployment
```

### Google Cloud Deployment

```bash
# Build and deploy to Cloud Run
gcloud builds submit --tag gcr.io/PROJECT-ID/backend ./backend
gcloud run deploy backend \
  --image gcr.io/PROJECT-ID/backend \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Azure Deployment

```bash
# Deploy to Azure Container Instances
az container create \
  --resource-group creatormarket-rg \
  --name backend \
  --image creatormarket.azurecr.io/backend:latest \
  --dns-name-label creatormarket-backend \
  --ports 5000 \
  --environment-variables NODE_ENV=production
```

## Database Migrations

### Running Migrations

```bash
# Development
cd backend
npm run db:migrate

# Production (with backup)
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
npm run db:migrate:prod

# Rollback if needed
npm run db:rollback
```

### Migration Script

```javascript
// scripts/migrate.js
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function migrate() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  try {
    await client.connect();
    
    // Read migration files
    const migrationsDir = path.join(__dirname, '../db/migrations');
    const files = fs.readdirSync(migrationsDir).sort();
    
    for (const file of files) {
      console.log(`Running migration: ${file}`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await client.query(sql);
      console.log(`Completed: ${file}`);
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

migrate();
```

## SSL/TLS Configuration

### Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d creatormarket.com -d www.creatormarket.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Nginx SSL Configuration

```nginx
server {
    listen 443 ssl http2;
    server_name creatormarket.com;

    ssl_certificate /etc/letsencrypt/live/creatormarket.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/creatormarket.com/privkey.pem;
    
    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    location / {
        proxy_pass http://backend:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name creatormarket.com www.creatormarket.com;
    return 301 https://$server_name$request_uri;
}
```

## Monitoring Setup

### Prometheus Configuration

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'backend'
    static_configs:
      - targets: ['backend:5000']
    metrics_path: '/metrics'
  
  - job_name: 'ml-service'
    static_configs:
      - targets: ['ml-service:8000']
    metrics_path: '/metrics'
```

### Grafana Dashboard

```bash
# Deploy Grafana
docker run -d \
  -p 3000:3000 \
  --name grafana \
  -v grafana-storage:/var/lib/grafana \
  grafana/grafana

# Import dashboard from JSON
curl -X POST http://admin:admin@localhost:3000/api/dashboards/db \
  -H "Content-Type: application/json" \
  -d @grafana-dashboard.json
```

## Backup and Recovery

### Automated Backup Script

```bash
#!/bin/bash
# backup.sh

# Configuration
BACKUP_DIR="/backup"
DB_NAME="creatormarket"
S3_BUCKET="creatormarket-backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Database backup
pg_dump $DATABASE_URL | gzip > "$BACKUP_DIR/db_$DATE.sql.gz"

# Redis backup
redis-cli --rdb "$BACKUP_DIR/redis_$DATE.rdb"

# Upload to S3
aws s3 cp "$BACKUP_DIR/db_$DATE.sql.gz" "s3://$S3_BUCKET/database/"
aws s3 cp "$BACKUP_DIR/redis_$DATE.rdb" "s3://$S3_BUCKET/redis/"

# Clean old backups (keep last 30 days)
find $BACKUP_DIR -type f -mtime +30 -delete

# Send notification
curl -X POST $SLACK_WEBHOOK -d '{"text":"Backup completed successfully"}'
```

### Recovery Procedure

```bash
# Restore database
gunzip < backup.sql.gz | psql $DATABASE_URL

# Restore Redis
redis-cli --rdb restore.rdb

# Verify restoration
npm run health:check
```

## Troubleshooting

### Common Issues

#### 1. Container Won't Start

```bash
# Check logs
docker logs container_name

# Inspect container
docker inspect container_name

# Check resource usage
docker stats
```

#### 2. Database Connection Issues

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check firewall rules
sudo ufw status

# Verify connection pooling
SELECT count(*) FROM pg_stat_activity;
```

#### 3. High Memory Usage

```bash
# Check memory usage
free -h

# Find memory-consuming processes
ps aux --sort=-%mem | head

# Clear cache if needed
sync && echo 3 > /proc/sys/vm/drop_caches
```

#### 4. SSL Certificate Issues

```bash
# Check certificate expiry
openssl x509 -in cert.pem -noout -dates

# Verify certificate chain
openssl verify -CAfile ca.pem cert.pem

# Test SSL configuration
openssl s_client -connect creatormarket.com:443
```

### Health Checks

```bash
# Application health
curl https://api.creatormarket.com/health

# Database health
pg_isready -h localhost -p 5432

# Redis health
redis-cli ping

# Full system check
./scripts/health-check.sh
```

### Emergency Procedures

#### Rollback Deployment

```bash
# Docker rollback
docker-compose down
git checkout tags/v0.9.9
docker-compose up -d

# Kubernetes rollback
kubectl rollout undo deployment/backend -n creatormarket

# Database rollback
psql $DATABASE_URL < backup_last_known_good.sql
```

#### Emergency Maintenance Mode

```bash
# Enable maintenance mode
echo "true" > /app/maintenance.flag

# Custom maintenance page
cp maintenance.html /usr/share/nginx/html/index.html

# Disable after fixes
rm /app/maintenance.flag
```

## Performance Optimization

### Database Optimization

```sql
-- Update statistics
ANALYZE;

-- Reindex tables
REINDEX DATABASE creatormarket;

-- Vacuum for space recovery
VACUUM FULL;
```

### Application Optimization

```bash
# Enable Node.js clustering
NODE_CLUSTER_WORKERS=4 npm start

# Optimize memory usage
NODE_OPTIONS="--max-old-space-size=4096" npm start

# Enable compression
COMPRESSION_ENABLED=true npm start
```

## Security Hardening

### Server Hardening

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Configure firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Fail2ban setup
sudo apt install fail2ban
sudo systemctl enable fail2ban

# Disable root login
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo systemctl restart sshd
```

### Application Security

```bash
# Security scanning
npm audit
npm audit fix

# Container scanning
docker scan backend:latest

# Dependency updates
npm update
```

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] SSL certificates installed
- [ ] Monitoring configured
- [ ] Backup system tested
- [ ] Health checks passing
- [ ] Performance benchmarks met
- [ ] Security scan completed
- [ ] Documentation updated
- [ ] Team notified

---

**Document Version**: 1.0.0
**Last Updated**: January 21, 2025