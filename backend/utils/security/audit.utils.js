const winston = require('winston');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');
const securityConfig = require('../../config/security.config');

// Create audit logger
const auditLogger = winston.createLogger({
  level: securityConfig.audit.logLevel || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'audit' },
  transports: [
    new winston.transports.File({
      filename: path.join(securityConfig.audit.logPath, 'audit-error.log'),
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 10
    }),
    new winston.transports.File({
      filename: path.join(securityConfig.audit.logPath, 'audit.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 30
    })
  ]
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  auditLogger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

class AuditUtils {
  /**
   * Log security event
   * @param {string} eventType - Type of security event
   * @param {object} eventData - Event details
   * @param {object} req - Express request object
   */
  static async logSecurityEvent(eventType, eventData, req = null) {
    try {
      const auditEntry = {
        id: crypto.randomBytes(16).toString('hex'),
        timestamp: new Date().toISOString(),
        eventType,
        severity: this.determineSeverity(eventType),
        userId: req?.user?.id || eventData.userId || 'anonymous',
        sessionId: req?.sessionID || null,
        ipAddress: this.getClientIP(req),
        userAgent: req?.headers?.['user-agent'] || null,
        requestId: req?.requestId || null,
        method: req?.method || null,
        path: req?.path || null,
        data: this.sanitizeEventData(eventData),
        checksum: null
      };
      
      // Generate checksum for integrity
      auditEntry.checksum = this.generateChecksum(auditEntry);
      
      // Log based on severity
      switch (auditEntry.severity) {
        case 'critical':
          auditLogger.error(auditEntry);
          await this.alertSecurityTeam(auditEntry);
          break;
        case 'high':
          auditLogger.warn(auditEntry);
          break;
        default:
          auditLogger.info(auditEntry);
      }
      
      // Store in database for long-term retention
      await this.storeAuditLog(auditEntry);
      
      // Check for suspicious patterns
      await this.analyzeSuspiciousPatterns(auditEntry);
      
      return auditEntry.id;
    } catch (error) {
      console.error('Audit logging error:', error);
      // Fail open - don't block the request if audit fails
      return null;
    }
  }

  /**
   * Log authentication event
   * @param {string} action - Auth action (login, logout, register, etc.)
   * @param {object} details - Event details
   * @param {object} req - Express request object
   */
  static async logAuthEvent(action, details, req) {
    const eventData = {
      action,
      success: details.success,
      username: details.username || details.email,
      reason: details.reason,
      mfaUsed: details.mfaUsed || false
    };
    
    return this.logSecurityEvent(`auth_${action}`, eventData, req);
  }

  /**
   * Log data access event
   * @param {string} action - Data action (read, write, delete)
   * @param {object} details - Access details
   * @param {object} req - Express request object
   */
  static async logDataAccess(action, details, req) {
    const eventData = {
      action,
      resource: details.resource,
      resourceId: details.resourceId,
      fields: details.fields,
      purpose: details.purpose
    };
    
    return this.logSecurityEvent(`data_${action}`, eventData, req);
  }

  /**
   * Log permission change
   * @param {object} details - Permission change details
   * @param {object} req - Express request object
   */
  static async logPermissionChange(details, req) {
    const eventData = {
      targetUserId: details.targetUserId,
      previousRole: details.previousRole,
      newRole: details.newRole,
      permissions: details.permissions,
      reason: details.reason
    };
    
    return this.logSecurityEvent('permission_change', eventData, req);
  }

  /**
   * Log API access
   * @param {object} req - Express request object
   * @param {object} res - Express response object
   */
  static async logApiAccess(req, res) {
    if (!securityConfig.audit.enabled) {
      return;
    }
    
    const eventData = {
      endpoint: req.originalUrl,
      method: req.method,
      statusCode: res.statusCode,
      responseTime: res.responseTime,
      apiKey: req.headers['x-api-key'] ? 'present' : 'absent'
    };
    
    // Include request body for non-GET requests (sanitized)
    if (securityConfig.audit.includeRequestBody && req.method !== 'GET') {
      eventData.requestBody = this.sanitizeEventData(req.body);
    }
    
    // Include response body for errors
    if (securityConfig.audit.includeResponseBody && res.statusCode >= 400) {
      eventData.responseBody = this.sanitizeEventData(res.body);
    }
    
    return this.logSecurityEvent('api_access', eventData, req);
  }

  /**
   * Log file upload
   * @param {object} file - Uploaded file details
   * @param {object} req - Express request object
   */
  static async logFileUpload(file, req) {
    const eventData = {
      filename: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      checksum: file.checksum,
      path: file.path,
      securityChecked: file.securityChecked
    };
    
    return this.logSecurityEvent('file_upload', eventData, req);
  }

  /**
   * Log compliance action
   * @param {string} action - Compliance action
   * @param {object} details - Action details
   * @param {object} req - Express request object
   */
  static async logComplianceAction(action, details, req) {
    const eventData = {
      action,
      regulation: details.regulation, // GDPR, CCPA, etc.
      affectedUserId: details.userId,
      details: details
    };
    
    return this.logSecurityEvent(`compliance_${action}`, eventData, req);
  }

  /**
   * Log security incident
   * @param {string} incidentType - Type of incident
   * @param {object} details - Incident details
   * @param {object} req - Express request object
   */
  static async logSecurityIncident(incidentType, details, req) {
    const eventData = {
      incidentType,
      severity: details.severity || 'medium',
      description: details.description,
      affectedResources: details.affectedResources,
      mitigation: details.mitigation,
      detectedAt: new Date()
    };
    
    const logId = await this.logSecurityEvent(`incident_${incidentType}`, eventData, req);
    
    // Create incident report
    await this.createIncidentReport(logId, eventData);
    
    return logId;
  }

  /**
   * Determine event severity
   * @param {string} eventType - Type of event
   * @returns {string} Severity level
   */
  static determineSeverity(eventType) {
    const severityMap = {
      // Critical events
      'incident_data_breach': 'critical',
      'incident_unauthorized_access': 'critical',
      'auth_brute_force': 'critical',
      'permission_escalation': 'critical',
      
      // High severity
      'auth_failed_mfa': 'high',
      'data_delete': 'high',
      'compliance_violation': 'high',
      'file_malware_detected': 'high',
      
      // Medium severity
      'auth_failed': 'medium',
      'permission_change': 'medium',
      'data_export': 'medium',
      
      // Low severity
      'auth_login': 'low',
      'auth_logout': 'low',
      'api_access': 'low',
      'data_read': 'low'
    };
    
    return severityMap[eventType] || 'info';
  }

  /**
   * Sanitize event data
   * @param {object} data - Data to sanitize
   * @returns {object} Sanitized data
   */
  static sanitizeEventData(data) {
    if (!data) return null;
    
    const sanitized = { ...data };
    const sensitiveFields = securityConfig.audit.sensitiveFields;
    
    // Recursively sanitize object
    const sanitizeObject = (obj) => {
      for (const key in obj) {
        if (sensitiveFields.includes(key.toLowerCase())) {
          obj[key] = '***REDACTED***';
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          sanitizeObject(obj[key]);
        }
      }
    };
    
    sanitizeObject(sanitized);
    return sanitized;
  }

  /**
   * Get client IP address
   * @param {object} req - Express request object
   * @returns {string} Client IP
   */
  static getClientIP(req) {
    if (!req) return null;
    
    // Check various headers for real IP (when behind proxy)
    const ip = req.headers['x-forwarded-for']?.split(',')[0] ||
               req.headers['x-real-ip'] ||
               req.connection?.remoteAddress ||
               req.socket?.remoteAddress ||
               req.ip;
    
    // Hash IP for privacy
    return ip ? this.hashIP(ip) : null;
  }

  /**
   * Hash IP address for privacy
   * @param {string} ip - IP address
   * @returns {string} Hashed IP
   */
  static hashIP(ip) {
    const salt = process.env.AUDIT_IP_SALT || 'default-audit-salt';
    return crypto
      .createHash('sha256')
      .update(ip + salt)
      .digest('hex')
      .substring(0, 16);
  }

  /**
   * Generate checksum for audit entry
   * @param {object} entry - Audit entry
   * @returns {string} Checksum
   */
  static generateChecksum(entry) {
    const data = JSON.stringify({
      id: entry.id,
      timestamp: entry.timestamp,
      eventType: entry.eventType,
      userId: entry.userId,
      data: entry.data
    });
    
    return crypto
      .createHash('sha256')
      .update(data)
      .digest('hex');
  }

  /**
   * Store audit log in database
   * @param {object} auditEntry - Audit entry to store
   */
  static async storeAuditLog(auditEntry) {
    // This would typically store in a database
    // For now, we'll ensure it's written to file
    try {
      const auditPath = securityConfig.audit.logPath;
      await fs.mkdir(auditPath, { recursive: true });
      
      const filename = `audit-${new Date().toISOString().split('T')[0]}.jsonl`;
      const filepath = path.join(auditPath, filename);
      
      await fs.appendFile(filepath, JSON.stringify(auditEntry) + '\n');
    } catch (error) {
      console.error('Failed to store audit log:', error);
    }
  }

  /**
   * Analyze for suspicious patterns
   * @param {object} auditEntry - Audit entry to analyze
   */
  static async analyzeSuspiciousPatterns(auditEntry) {
    const patterns = securityConfig.monitoring.suspiciousPatterns;
    
    // Check for known attack patterns
    for (const pattern of patterns) {
      if (auditEntry.eventType.includes(pattern) || 
          JSON.stringify(auditEntry.data).includes(pattern)) {
        await this.handleSuspiciousActivity(auditEntry, pattern);
        break;
      }
    }
    
    // Check for rate anomalies
    await this.checkRateAnomalies(auditEntry);
  }

  /**
   * Check for rate anomalies
   * @param {object} auditEntry - Audit entry
   */
  static async checkRateAnomalies(auditEntry) {
    // Track event rates per user/IP
    const key = `${auditEntry.userId}-${auditEntry.ipAddress}`;
    const now = Date.now();
    
    // This would typically use Redis or similar
    // For demonstration, using in-memory tracking
    if (!this.eventRates) {
      this.eventRates = new Map();
    }
    
    let userEvents = this.eventRates.get(key) || [];
    userEvents = userEvents.filter(t => now - t < 60000); // Last minute
    userEvents.push(now);
    
    this.eventRates.set(key, userEvents);
    
    // Alert if too many events
    if (userEvents.length > 100) {
      await this.handleSuspiciousActivity(auditEntry, 'rate_anomaly');
    }
  }

  /**
   * Handle suspicious activity
   * @param {object} auditEntry - Audit entry
   * @param {string} pattern - Detected pattern
   */
  static async handleSuspiciousActivity(auditEntry, pattern) {
    console.error('SUSPICIOUS ACTIVITY DETECTED:', {
      pattern,
      entry: auditEntry
    });
    
    if (securityConfig.monitoring.alertOnSuspiciousActivity) {
      await this.alertSecurityTeam({
        ...auditEntry,
        alert: 'suspicious_activity',
        pattern
      });
    }
  }

  /**
   * Alert security team
   * @param {object} alert - Alert details
   */
  static async alertSecurityTeam(alert) {
    const channels = securityConfig.monitoring.alertChannels;
    
    for (const channel of channels) {
      switch (channel) {
        case 'email':
          // Send email alert
          console.log('EMAIL ALERT:', alert);
          break;
        case 'slack':
          // Send Slack alert
          console.log('SLACK ALERT:', alert);
          break;
        case 'pagerduty':
          // Trigger PagerDuty
          console.log('PAGERDUTY ALERT:', alert);
          break;
      }
    }
  }

  /**
   * Create incident report
   * @param {string} logId - Log ID
   * @param {object} incident - Incident details
   */
  static async createIncidentReport(logId, incident) {
    const report = {
      reportId: crypto.randomBytes(16).toString('hex'),
      logId,
      createdAt: new Date(),
      incident,
      status: 'open',
      assignedTo: null
    };
    
    // Store incident report
    const reportPath = path.join(securityConfig.audit.logPath, 'incidents');
    await fs.mkdir(reportPath, { recursive: true });
    
    const filename = `incident-${report.reportId}.json`;
    await fs.writeFile(
      path.join(reportPath, filename),
      JSON.stringify(report, null, 2)
    );
    
    return report.reportId;
  }

  /**
   * Query audit logs
   * @param {object} filters - Query filters
   * @returns {array} Matching audit entries
   */
  static async queryAuditLogs(filters) {
    // This would typically query a database
    // For demonstration, reading from files
    try {
      const auditPath = securityConfig.audit.logPath;
      const files = await fs.readdir(auditPath);
      const logs = [];
      
      for (const file of files) {
        if (file.startsWith('audit-') && file.endsWith('.jsonl')) {
          const content = await fs.readFile(path.join(auditPath, file), 'utf-8');
          const lines = content.split('\n').filter(l => l);
          
          for (const line of lines) {
            try {
              const entry = JSON.parse(line);
              
              // Apply filters
              if (filters.userId && entry.userId !== filters.userId) continue;
              if (filters.eventType && entry.eventType !== filters.eventType) continue;
              if (filters.startDate && new Date(entry.timestamp) < new Date(filters.startDate)) continue;
              if (filters.endDate && new Date(entry.timestamp) > new Date(filters.endDate)) continue;
              
              logs.push(entry);
            } catch (e) {
              // Skip malformed entries
            }
          }
        }
      }
      
      return logs;
    } catch (error) {
      console.error('Failed to query audit logs:', error);
      return [];
    }
  }

  /**
   * Clean up old audit logs
   * @param {number} retentionDays - Days to retain logs
   */
  static async cleanupOldLogs(retentionDays = null) {
    const days = retentionDays || securityConfig.audit.retentionDays;
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    try {
      const auditPath = securityConfig.audit.logPath;
      const files = await fs.readdir(auditPath);
      
      for (const file of files) {
        if (file.startsWith('audit-') && file.endsWith('.jsonl')) {
          // Extract date from filename
          const dateStr = file.replace('audit-', '').replace('.jsonl', '');
          const fileDate = new Date(dateStr);
          
          if (fileDate < cutoffDate) {
            await fs.unlink(path.join(auditPath, file));
            console.log(`Deleted old audit log: ${file}`);
          }
        }
      }
    } catch (error) {
      console.error('Failed to cleanup audit logs:', error);
    }
  }
}

module.exports = AuditUtils;