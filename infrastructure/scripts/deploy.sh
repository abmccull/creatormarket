#!/bin/bash

# CreatorMarket Production Deployment Script
# This script orchestrates the complete deployment process

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-production}
DRY_RUN=${2:-false}

# Function to print colored output
log() {
    echo -e "${GREEN}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log "Checking prerequisites..."
    
    # Check required tools
    command -v terraform >/dev/null 2>&1 || error "Terraform is not installed"
    command -v doctl >/dev/null 2>&1 || error "doctl is not installed"
    command -v vercel >/dev/null 2>&1 || error "Vercel CLI is not installed"
    command -v node >/dev/null 2>&1 || error "Node.js is not installed"
    command -v npm >/dev/null 2>&1 || error "npm is not installed"
    
    # Check environment variables
    [[ -z "${DO_ACCESS_TOKEN:-}" ]] && error "DO_ACCESS_TOKEN is not set"
    [[ -z "${CF_API_TOKEN:-}" ]] && error "CF_API_TOKEN is not set"
    [[ -z "${GITHUB_TOKEN:-}" ]] && error "GITHUB_TOKEN is not set"
    
    log "Prerequisites check passed"
}

# Deploy infrastructure with Terraform
deploy_infrastructure() {
    log "Deploying infrastructure with Terraform..."
    
    cd infrastructure/terraform
    
    # Initialize Terraform
    terraform init -upgrade
    
    # Plan deployment
    terraform plan -var="environment=${ENVIRONMENT}" -out=tfplan
    
    if [[ "$DRY_RUN" == "true" ]]; then
        warning "Dry run mode - skipping actual deployment"
        return
    fi
    
    # Apply changes
    terraform apply tfplan
    
    # Save outputs
    terraform output -json > ../../outputs.json
    
    cd ../..
    log "Infrastructure deployment completed"
}

# Setup Kubernetes cluster
setup_kubernetes() {
    log "Setting up Kubernetes cluster..."
    
    # Get cluster credentials
    doctl kubernetes cluster kubeconfig save creatormarket-${ENVIRONMENT}
    
    # Install cert-manager
    kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
    
    # Wait for cert-manager to be ready
    kubectl wait --for=condition=ready pod -l app.kubernetes.io/instance=cert-manager -n cert-manager --timeout=300s
    
    # Apply namespace and base configurations
    kubectl apply -f infrastructure/kubernetes/namespace.yaml
    
    # Create secrets
    create_secrets
    
    # Install NGINX Ingress Controller
    helm upgrade --install ingress-nginx ingress-nginx \
        --repo https://kubernetes.github.io/ingress-nginx \
        --namespace ingress-nginx --create-namespace \
        --set controller.service.type=LoadBalancer \
        --set controller.metrics.enabled=true \
        --set controller.podAnnotations."prometheus\\.io/scrape"=true \
        --set controller.podAnnotations."prometheus\\.io/port"=10254
    
    log "Kubernetes setup completed"
}

# Create Kubernetes secrets
create_secrets() {
    log "Creating Kubernetes secrets..."
    
    # Backend secrets
    kubectl create secret generic backend-secrets \
        --from-literal=database-url="${DATABASE_URL}" \
        --from-literal=redis-url="${REDIS_URL}" \
        --from-literal=jwt-secret="${JWT_SECRET}" \
        --from-literal=supabase-url="${SUPABASE_URL}" \
        --from-literal=supabase-service-key="${SUPABASE_SERVICE_KEY}" \
        --from-literal=stripe-secret-key="${STRIPE_SECRET_KEY}" \
        --from-literal=stripe-webhook-secret="${STRIPE_WEBHOOK_SECRET}" \
        --from-literal=aws-access-key-id="${AWS_ACCESS_KEY_ID}" \
        --from-literal=aws-secret-access-key="${AWS_SECRET_ACCESS_KEY}" \
        --from-literal=sentry-dsn="${SENTRY_DSN}" \
        -n creatormarket --dry-run=client -o yaml | kubectl apply -f -
    
    # ML service secrets
    kubectl create secret generic ml-secrets \
        --from-literal=database-url="${DATABASE_URL}" \
        --from-literal=redis-url="${REDIS_URL}" \
        --from-literal=api-key="${ML_API_KEY}" \
        --from-literal=sentry-dsn="${SENTRY_DSN}" \
        --from-literal=aws-access-key-id="${AWS_ACCESS_KEY_ID}" \
        --from-literal=aws-secret-access-key="${AWS_SECRET_ACCESS_KEY}" \
        -n creatormarket --dry-run=client -o yaml | kubectl apply -f -
    
    # Backup secrets
    kubectl create secret generic backup-secrets \
        --from-literal=db-host="${DB_HOST}" \
        --from-literal=db-name="${DB_NAME}" \
        --from-literal=db-user="${DB_USER}" \
        --from-literal=db-password="${DB_PASSWORD}" \
        --from-literal=redis-host="${REDIS_HOST}" \
        --from-literal=redis-password="${REDIS_PASSWORD}" \
        --from-literal=aws-access-key-id="${AWS_ACCESS_KEY_ID}" \
        --from-literal=aws-secret-access-key="${AWS_SECRET_ACCESS_KEY}" \
        --from-literal=slack-webhook-url="${SLACK_WEBHOOK_URL}" \
        -n creatormarket --dry-run=client -o yaml | kubectl apply -f -
    
    log "Secrets created successfully"
}

# Deploy monitoring stack
deploy_monitoring() {
    log "Deploying monitoring stack..."
    
    # Add Prometheus Helm repository
    helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
    helm repo update
    
    # Install Prometheus and Grafana
    helm upgrade --install prometheus prometheus-community/kube-prometheus-stack \
        -f infrastructure/monitoring/prometheus-values.yaml \
        -n monitoring --create-namespace
    
    # Wait for Prometheus to be ready
    kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=prometheus -n monitoring --timeout=300s
    
    # Apply custom dashboards
    kubectl create configmap grafana-dashboards \
        --from-file=infrastructure/monitoring/grafana-dashboard-api.json \
        -n monitoring --dry-run=client -o yaml | kubectl apply -f -
    
    # Install Loki for log aggregation
    helm upgrade --install loki grafana/loki-stack \
        --namespace monitoring \
        --set grafana.enabled=false \
        --set prometheus.enabled=false \
        --set promtail.enabled=true
    
    log "Monitoring stack deployed"
}

# Deploy applications
deploy_applications() {
    log "Deploying applications..."
    
    # Deploy backend API
    kubectl apply -f infrastructure/kubernetes/backend-deployment.yaml
    
    # Deploy ML service
    kubectl apply -f infrastructure/kubernetes/ml-service-deployment.yaml
    
    # Deploy ingress
    kubectl apply -f infrastructure/kubernetes/ingress.yaml
    
    # Wait for deployments to be ready
    kubectl rollout status deployment/backend-api -n creatormarket --timeout=600s
    kubectl rollout status deployment/ml-service -n creatormarket --timeout=600s
    
    log "Applications deployed successfully"
}

# Setup backup jobs
setup_backups() {
    log "Setting up backup jobs..."
    
    # Apply backup configurations
    kubectl apply -f infrastructure/backup/backup-strategy.yaml
    
    # Verify backup job creation
    kubectl get cronjobs -n creatormarket
    
    log "Backup jobs configured"
}

# Configure CDN
configure_cdn() {
    log "Configuring CDN..."
    
    # Apply CloudFlare configuration via Terraform
    cd infrastructure/terraform
    terraform apply -target=module.cloudflare -auto-approve
    cd ../..
    
    log "CDN configuration completed"
}

# Run health checks
run_health_checks() {
    log "Running health checks..."
    
    # Check API health
    API_URL=$(kubectl get ingress creatormarket-ingress -n creatormarket -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
    
    if curl -f -s -o /dev/null -w "%{http_code}" "https://api.creatormarket.io/health" | grep -q "200"; then
        log "API health check passed"
    else
        error "API health check failed"
    fi
    
    # Check ML service health
    if curl -f -s -o /dev/null -w "%{http_code}" "https://ml.creatormarket.io/health" | grep -q "200"; then
        log "ML service health check passed"
    else
        error "ML service health check failed"
    fi
    
    # Check database connectivity
    kubectl run -it --rm dbtest --image=postgres:15 --restart=Never -- \
        psql "${DATABASE_URL}" -c "SELECT 1" || error "Database connectivity check failed"
    
    # Check Redis connectivity
    kubectl run -it --rm redistest --image=redis:7 --restart=Never -- \
        redis-cli -u "${REDIS_URL}" ping || error "Redis connectivity check failed"
    
    log "All health checks passed"
}

# Generate deployment report
generate_report() {
    log "Generating deployment report..."
    
    cat > deployment-report.md << EOF
# Deployment Report

**Date:** $(date)
**Environment:** ${ENVIRONMENT}
**Deployed by:** $(whoami)

## Infrastructure Status
$(terraform output -json | jq -r 'to_entries[] | "- \(.key): \(.value.value)"')

## Kubernetes Resources
\`\`\`
$(kubectl get all -n creatormarket)
\`\`\`

## Health Check Results
- API: $(curl -s -o /dev/null -w "%{http_code}" https://api.creatormarket.io/health)
- ML Service: $(curl -s -o /dev/null -w "%{http_code}" https://ml.creatormarket.io/health)
- Grafana: $(curl -s -o /dev/null -w "%{http_code}" https://grafana.creatormarket.io/api/health)

## Next Steps
1. Monitor application logs and metrics
2. Verify backup jobs are running
3. Test disaster recovery procedures
4. Update documentation

EOF
    
    log "Deployment report generated: deployment-report.md"
}

# Main deployment flow
main() {
    log "Starting CreatorMarket deployment for environment: ${ENVIRONMENT}"
    
    check_prerequisites
    
    if [[ "$DRY_RUN" == "true" ]]; then
        warning "Running in DRY RUN mode - no actual changes will be made"
    fi
    
    # Execute deployment steps
    deploy_infrastructure
    setup_kubernetes
    deploy_monitoring
    deploy_applications
    setup_backups
    configure_cdn
    run_health_checks
    generate_report
    
    log "Deployment completed successfully!"
    log "Access the application at: https://creatormarket.io"
    log "Access monitoring at: https://grafana.creatormarket.io"
}

# Run main function
main "$@"