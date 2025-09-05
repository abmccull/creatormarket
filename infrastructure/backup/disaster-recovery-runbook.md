# Disaster Recovery Runbook

## Table of Contents
1. [Emergency Contacts](#emergency-contacts)
2. [Incident Response Procedures](#incident-response-procedures)
3. [Recovery Procedures](#recovery-procedures)
4. [Post-Incident Actions](#post-incident-actions)

## Emergency Contacts

| Role | Name | Phone | Email | Slack |
|------|------|-------|-------|-------|
| Incident Commander | On-Call Lead | +1-xxx-xxx-xxxx | oncall@creatormarket.io | @oncall |
| Database Admin | DBA Team | +1-xxx-xxx-xxxx | dba@creatormarket.io | @dba-team |
| Infrastructure Lead | DevOps Team | +1-xxx-xxx-xxxx | devops@creatormarket.io | @devops |
| Security Lead | Security Team | +1-xxx-xxx-xxxx | security@creatormarket.io | @security |
| VP Engineering | Engineering Lead | +1-xxx-xxx-xxxx | engineering@creatormarket.io | @eng-lead |

## Incident Response Procedures

### Severity Levels

- **SEV1 (Critical)**: Complete service outage, data loss, security breach
- **SEV2 (High)**: Major feature unavailable, significant performance degradation
- **SEV3 (Medium)**: Minor feature unavailable, moderate performance issues
- **SEV4 (Low)**: Cosmetic issues, minor bugs

### Initial Response (First 15 minutes)

1. **Acknowledge the incident**
   ```bash
   # Update status page
   curl -X POST https://api.statuspage.io/v1/pages/${PAGE_ID}/incidents \
     -H "Authorization: OAuth ${API_KEY}" \
     -d '{"incident": {"name": "Service Disruption", "status": "investigating"}}'
   ```

2. **Assess the situation**
   ```bash
   # Check service health
   kubectl get pods -n creatormarket
   kubectl get nodes
   kubectl top nodes
   kubectl top pods -n creatormarket
   
   # Check recent deployments
   kubectl rollout history deployment/backend-api -n creatormarket
   
   # Check logs
   kubectl logs -n creatormarket -l app=backend-api --tail=100
   ```

3. **Notify stakeholders**
   ```bash
   # Send Slack alert
   curl -X POST ${SLACK_WEBHOOK} \
     -d '{"text": "SEV1 Incident: Service outage detected. Incident response initiated."}'
   ```

## Recovery Procedures

### 1. Complete Service Outage

#### Symptoms
- All health checks failing
- No response from API endpoints
- Users unable to access the platform

#### Recovery Steps

1. **Check infrastructure status**
   ```bash
   # DigitalOcean status
   doctl compute droplet list
   doctl kubernetes cluster get creatormarket-production
   doctl databases list
   ```

2. **Restart services if needed**
   ```bash
   # Restart deployments
   kubectl rollout restart deployment/backend-api -n creatormarket
   kubectl rollout restart deployment/ml-service -n creatormarket
   
   # Wait for rollout
   kubectl rollout status deployment/backend-api -n creatormarket
   ```

3. **Failover to backup region** (if primary region is down)
   ```bash
   # Update DNS to point to backup region
   ./scripts/failover-region.sh us-west
   
   # Verify failover
   dig api.creatormarket.io
   curl https://api.creatormarket.io/health
   ```

### 2. Database Failure

#### Symptoms
- Database connection errors in logs
- Slow query performance
- Data inconsistencies

#### Recovery Steps

1. **Check database status**
   ```bash
   # Check DigitalOcean managed database
   doctl databases get ${DB_CLUSTER_ID}
   
   # Check connection from pod
   kubectl run -it --rm debug --image=postgres:15 --restart=Never -- \
     psql -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} -c "SELECT 1"
   ```

2. **Failover to replica** (if primary is down)
   ```bash
   # Promote replica to primary
   doctl databases replica promote ${DB_CLUSTER_ID} ${REPLICA_NAME}
   
   # Update connection string in secrets
   kubectl create secret generic backend-secrets \
     --from-literal=database-url="postgresql://${NEW_DB_HOST}:5432/creatormarket" \
     --dry-run=client -o yaml | kubectl apply -f -
   
   # Restart applications
   kubectl rollout restart deployment/backend-api -n creatormarket
   ```

3. **Restore from backup** (if data corruption)
   ```bash
   # List available backups
   aws s3 ls s3://creatormarket-backups/postgres/ | tail -10
   
   # Restore specific backup
   kubectl run -it --rm restore --image=registry.digitalocean.com/creatormarket/backup-tools:latest \
     --env="DB_HOST=${DB_HOST}" \
     --env="DB_USER=${DB_USER}" \
     --env="DB_PASSWORD=${DB_PASSWORD}" \
     -- /scripts/restore.sh restore-db backup_production_20240321_020000.dump
   ```

### 3. Kubernetes Cluster Failure

#### Symptoms
- Nodes not ready
- Pods stuck in pending state
- Control plane unreachable

#### Recovery Steps

1. **Check cluster health**
   ```bash
   kubectl get nodes
   kubectl get componentstatuses
   kubectl cluster-info dump > cluster-dump.json
   ```

2. **Recover unhealthy nodes**
   ```bash
   # Drain problematic node
   kubectl drain ${NODE_NAME} --ignore-daemonsets --delete-emptydir-data
   
   # Delete node from cluster
   kubectl delete node ${NODE_NAME}
   
   # Replace node via DigitalOcean
   doctl kubernetes cluster node-pool update ${CLUSTER_ID} ${POOL_ID} --count ${NEW_COUNT}
   ```

3. **Restore from cluster backup**
   ```bash
   # Restore etcd backup
   ETCDCTL_API=3 etcdctl snapshot restore backup.db \
     --data-dir=/var/lib/etcd-restore \
     --initial-cluster=etcd-restore=https://10.0.0.1:2380 \
     --initial-advertise-peer-urls=https://10.0.0.1:2380
   ```

### 4. Data Corruption

#### Symptoms
- Inconsistent data in database
- Missing records
- Application errors related to data integrity

#### Recovery Steps

1. **Identify scope of corruption**
   ```sql
   -- Check for orphaned records
   SELECT * FROM partnerships WHERE creator_id NOT IN (SELECT id FROM users);
   
   -- Verify data integrity
   SELECT COUNT(*) FROM users WHERE created_at > updated_at;
   ```

2. **Restore affected tables**
   ```bash
   # Restore specific tables from backup
   pg_restore -h ${DB_HOST} -U ${DB_USER} -d ${DB_NAME} \
     --table=affected_table \
     --clean --if-exists \
     backup.dump
   ```

3. **Run data reconciliation**
   ```bash
   kubectl run -it --rm reconcile --image=registry.digitalocean.com/creatormarket/backend:latest \
     -- npm run scripts:reconcile-data
   ```

### 5. Security Breach

#### Symptoms
- Unauthorized access detected
- Suspicious activity in logs
- Data exfiltration alerts

#### Recovery Steps

1. **Immediate containment**
   ```bash
   # Revoke all access tokens
   kubectl run -it --rm security --image=registry.digitalocean.com/creatormarket/backend:latest \
     -- npm run scripts:revoke-all-tokens
   
   # Rotate secrets
   ./scripts/rotate-secrets.sh --all
   
   # Enable emergency mode (read-only)
   kubectl set env deployment/backend-api EMERGENCY_MODE=true -n creatormarket
   ```

2. **Investigate breach**
   ```bash
   # Collect audit logs
   kubectl logs -n creatormarket --since=24h > audit-logs.txt
   
   # Check for unauthorized changes
   git log --all --since="24 hours ago"
   kubectl get events -n creatormarket --sort-by='.lastTimestamp'
   ```

3. **Recovery and hardening**
   ```bash
   # Reset all user passwords
   kubectl run -it --rm security --image=registry.digitalocean.com/creatormarket/backend:latest \
     -- npm run scripts:force-password-reset
   
   # Update security policies
   kubectl apply -f infrastructure/kubernetes/security-policies.yaml
   ```

## Post-Incident Actions

### 1. Immediate (Within 2 hours)

- [ ] Confirm service restoration
- [ ] Update status page
- [ ] Send all-clear notification
- [ ] Document timeline of events

### 2. Short-term (Within 24 hours)

- [ ] Conduct initial post-mortem
- [ ] Identify root cause
- [ ] Create incident report
- [ ] Update runbooks if needed

### 3. Long-term (Within 1 week)

- [ ] Complete detailed post-mortem
- [ ] Implement preventive measures
- [ ] Update monitoring and alerts
- [ ] Conduct team training if needed

## Automation Scripts

### Health Check Script
```bash
#!/bin/bash
# health-check.sh

SERVICES=("api.creatormarket.io" "ml.creatormarket.io" "grafana.creatormarket.io")

for service in "${SERVICES[@]}"; do
  response=$(curl -s -o /dev/null -w "%{http_code}" https://$service/health)
  if [ $response -ne 200 ]; then
    echo "ALERT: $service is unhealthy (HTTP $response)"
    # Trigger alert
  else
    echo "OK: $service is healthy"
  fi
done
```

### Automatic Failover Script
```bash
#!/bin/bash
# auto-failover.sh

PRIMARY_REGION="nyc3"
BACKUP_REGION="sfo3"
HEALTH_CHECK_FAILURES=0
MAX_FAILURES=3

while true; do
  if ! curl -f https://api.creatormarket.io/health; then
    ((HEALTH_CHECK_FAILURES++))
    if [ $HEALTH_CHECK_FAILURES -ge $MAX_FAILURES ]; then
      echo "Initiating failover to $BACKUP_REGION"
      ./scripts/failover-region.sh $BACKUP_REGION
      break
    fi
  else
    HEALTH_CHECK_FAILURES=0
  fi
  sleep 30
done
```

## Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO)

| Service | RTO | RPO | Backup Frequency |
|---------|-----|-----|------------------|
| Database | 1 hour | 15 minutes | Every 15 minutes |
| API Services | 15 minutes | 0 (stateless) | N/A |
| File Storage | 2 hours | 1 hour | Hourly |
| Redis Cache | 30 minutes | 6 hours | Every 6 hours |
| ML Models | 4 hours | 24 hours | Daily |

## Testing Schedule

- **Monthly**: Backup restoration test
- **Quarterly**: Failover drill
- **Bi-annually**: Full disaster recovery simulation
- **Annually**: Security breach simulation

## Compliance and Audit

- All recovery procedures must be logged
- Maintain chain of custody for data restoration
- Document all access during incident response
- Submit incident reports to compliance team within 72 hours