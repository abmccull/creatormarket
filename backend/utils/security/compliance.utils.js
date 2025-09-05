const crypto = require('crypto');
const EncryptionUtils = require('./encryption.utils');
const securityConfig = require('../../config/security.config');

class ComplianceUtils {
  /**
   * GDPR Data Export - Right to Data Portability
   * @param {string} userId - User ID requesting data
   * @param {object} dataStore - Data storage service
   * @returns {object} User's personal data in portable format
   */
  static async exportUserData(userId, dataStore) {
    try {
      const exportData = {
        exportDate: new Date().toISOString(),
        userId,
        dataCategories: {}
      };
      
      // Profile data
      const profile = await dataStore.getUserProfile(userId);
      if (profile) {
        exportData.dataCategories.profile = this.sanitizeForExport(profile);
      }
      
      // Activity data
      const activities = await dataStore.getUserActivities(userId);
      if (activities) {
        exportData.dataCategories.activities = activities.map(a => 
          this.sanitizeForExport(a)
        );
      }
      
      // Agreements and partnerships
      const agreements = await dataStore.getUserAgreements(userId);
      if (agreements) {
        exportData.dataCategories.agreements = agreements.map(a => 
          this.sanitizeForExport(a)
        );
      }
      
      // Communication preferences
      const preferences = await dataStore.getUserPreferences(userId);
      if (preferences) {
        exportData.dataCategories.preferences = this.sanitizeForExport(preferences);
      }
      
      // Audit logs related to user
      const auditLogs = await dataStore.getUserAuditLogs(userId);
      if (auditLogs) {
        exportData.dataCategories.auditLogs = auditLogs.map(log => 
          this.sanitizeForExport(log)
        );
      }
      
      // Generate checksum for data integrity
      exportData.checksum = this.generateDataChecksum(exportData);
      
      return exportData;
    } catch (error) {
      console.error('Data export error:', error);
      throw new Error('Failed to export user data');
    }
  }

  /**
   * GDPR Right to Erasure (Right to be Forgotten)
   * @param {string} userId - User ID to delete
   * @param {object} dataStore - Data storage service
   * @param {object} options - Deletion options
   * @returns {object} Deletion confirmation
   */
  static async deleteUserData(userId, dataStore, options = {}) {
    try {
      const deletionRecord = {
        userId,
        requestDate: new Date(),
        deletedData: [],
        retainedData: [],
        anonymizedData: []
      };
      
      // Check for data retention requirements
      const retentionRequired = await this.checkRetentionRequirements(userId, dataStore);
      
      if (retentionRequired.hasLegalObligations) {
        // Anonymize instead of delete
        deletionRecord.anonymizedData = await this.anonymizeUserData(userId, dataStore);
        deletionRecord.retentionReason = retentionRequired.reasons;
      } else {
        // Full deletion
        // Delete profile data
        if (!options.keepProfile) {
          await dataStore.deleteUserProfile(userId);
          deletionRecord.deletedData.push('profile');
        }
        
        // Delete activity logs (keep anonymized for analytics)
        const anonymizedActivities = await this.anonymizeActivities(userId, dataStore);
        deletionRecord.anonymizedData.push('activities');
        
        // Delete personal messages
        await dataStore.deleteUserMessages(userId);
        deletionRecord.deletedData.push('messages');
        
        // Delete uploaded files
        await dataStore.deleteUserFiles(userId);
        deletionRecord.deletedData.push('files');
        
        // Keep agreements for legal reasons but anonymize
        const anonymizedAgreements = await this.anonymizeAgreements(userId, dataStore);
        deletionRecord.anonymizedData.push('agreements');
      }
      
      // Log deletion request for compliance
      await this.logDeletionRequest(deletionRecord);
      
      // Schedule verification after 30 days
      this.scheduleDeletionVerification(userId, 30);
      
      return {
        success: true,
        deletionId: crypto.randomBytes(16).toString('hex'),
        summary: deletionRecord,
        verificationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      };
    } catch (error) {
      console.error('Data deletion error:', error);
      throw new Error('Failed to delete user data');
    }
  }

  /**
   * Anonymize user data instead of deletion
   * @param {string} userId - User ID to anonymize
   * @param {object} dataStore - Data storage service
   * @returns {array} List of anonymized data categories
   */
  static async anonymizeUserData(userId, dataStore) {
    const anonymizedCategories = [];
    
    try {
      // Generate anonymous ID
      const anonymousId = `anon_${crypto.randomBytes(16).toString('hex')}`;
      
      // Anonymize profile
      const profile = await dataStore.getUserProfile(userId);
      if (profile) {
        const anonymizedProfile = {
          ...profile,
          email: `${anonymousId}@anonymous.local`,
          firstName: 'Anonymous',
          lastName: 'User',
          phone: null,
          address: null,
          dateOfBirth: null,
          socialAccounts: {},
          anonymizedAt: new Date(),
          originalUserId: null // Don't keep reference
        };
        
        await dataStore.updateUserProfile(userId, anonymizedProfile);
        anonymizedCategories.push('profile');
      }
      
      // Anonymize but keep aggregated data
      await dataStore.anonymizeUserMetrics(userId, anonymousId);
      anonymizedCategories.push('metrics');
      
      return anonymizedCategories;
    } catch (error) {
      console.error('Anonymization error:', error);
      throw error;
    }
  }

  /**
   * CCPA - Do Not Sell My Personal Information
   * @param {string} userId - User ID
   * @param {boolean} optOut - True to opt out of data selling
   * @param {object} dataStore - Data storage service
   */
  static async updateDataSalePreference(userId, optOut, dataStore) {
    try {
      const preference = {
        userId,
        doNotSell: optOut,
        updatedAt: new Date(),
        ipAddress: null, // Don't store IP for privacy
        source: 'user_request'
      };
      
      await dataStore.updatePrivacyPreference(userId, preference);
      
      // Update all third-party integrations
      if (optOut) {
        await this.notifyThirdPartiesOptOut(userId);
      }
      
      // Log for compliance
      await this.logPrivacyPreferenceChange(userId, preference);
      
      return {
        success: true,
        preference: optOut ? 'opted_out' : 'opted_in',
        effectiveDate: new Date()
      };
    } catch (error) {
      console.error('Privacy preference update error:', error);
      throw error;
    }
  }

  /**
   * Generate privacy policy acceptance record
   * @param {string} userId - User ID
   * @param {string} policyVersion - Version of privacy policy
   * @param {object} metadata - Additional metadata
   */
  static async recordPolicyAcceptance(userId, policyVersion, metadata = {}) {
    const record = {
      userId,
      policyVersion,
      acceptedAt: new Date(),
      ipAddress: metadata.ipAddress ? this.hashIP(metadata.ipAddress) : null,
      userAgent: metadata.userAgent || null,
      recordId: crypto.randomBytes(16).toString('hex')
    };
    
    // Store encrypted record
    const encryptedRecord = EncryptionUtils.encryptField(record);
    
    return {
      recordId: record.recordId,
      policyVersion,
      acceptedAt: record.acceptedAt
    };
  }

  /**
   * Check data retention requirements
   * @param {string} userId - User ID
   * @param {object} dataStore - Data storage service
   * @returns {object} Retention requirements
   */
  static async checkRetentionRequirements(userId, dataStore) {
    const requirements = {
      hasLegalObligations: false,
      reasons: []
    };
    
    // Check for active agreements
    const activeAgreements = await dataStore.getActiveAgreements(userId);
    if (activeAgreements && activeAgreements.length > 0) {
      requirements.hasLegalObligations = true;
      requirements.reasons.push('active_agreements');
    }
    
    // Check for pending payments
    const pendingPayments = await dataStore.getPendingPayments(userId);
    if (pendingPayments && pendingPayments.length > 0) {
      requirements.hasLegalObligations = true;
      requirements.reasons.push('pending_payments');
    }
    
    // Check for regulatory holds
    const regulatoryHold = await dataStore.hasRegulatoryHold(userId);
    if (regulatoryHold) {
      requirements.hasLegalObligations = true;
      requirements.reasons.push('regulatory_hold');
    }
    
    // Check for recent transactions (tax purposes)
    const recentTransactions = await dataStore.getRecentTransactions(userId, 7 * 365); // 7 years
    if (recentTransactions && recentTransactions.length > 0) {
      requirements.hasLegalObligations = true;
      requirements.reasons.push('tax_obligations');
    }
    
    return requirements;
  }

  /**
   * Generate consent record
   * @param {object} consentData - Consent information
   * @returns {object} Consent record
   */
  static generateConsentRecord(consentData) {
    const record = {
      consentId: crypto.randomBytes(16).toString('hex'),
      userId: consentData.userId,
      purposes: consentData.purposes || [],
      timestamp: new Date(),
      expiresAt: consentData.expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      ipAddress: consentData.ipAddress ? this.hashIP(consentData.ipAddress) : null,
      method: consentData.method || 'explicit', // explicit, implicit
      version: consentData.version || '1.0',
      withdrawable: true
    };
    
    // Sign the record for integrity
    record.signature = this.signConsentRecord(record);
    
    return record;
  }

  /**
   * Withdraw consent
   * @param {string} consentId - Consent record ID
   * @param {string} userId - User ID
   * @param {object} dataStore - Data storage service
   */
  static async withdrawConsent(consentId, userId, dataStore) {
    try {
      const withdrawal = {
        consentId,
        userId,
        withdrawnAt: new Date(),
        reason: 'user_request'
      };
      
      await dataStore.recordConsentWithdrawal(withdrawal);
      
      // Update all dependent systems
      await this.propagateConsentWithdrawal(userId, consentId);
      
      return {
        success: true,
        withdrawalId: crypto.randomBytes(16).toString('hex'),
        effectiveDate: new Date()
      };
    } catch (error) {
      console.error('Consent withdrawal error:', error);
      throw error;
    }
  }

  /**
   * Generate data breach notification
   * @param {object} breachData - Breach information
   * @returns {object} Breach notification record
   */
  static generateBreachNotification(breachData) {
    const notification = {
      breachId: crypto.randomBytes(16).toString('hex'),
      discoveredAt: breachData.discoveredAt || new Date(),
      reportedAt: new Date(),
      affectedUsers: breachData.affectedUsers || [],
      dataCategories: breachData.dataCategories || [],
      severity: breachData.severity || 'unknown',
      description: breachData.description,
      mitigationSteps: breachData.mitigationSteps || [],
      notificationRequired: this.assessNotificationRequirement(breachData),
      notificationDeadline: new Date(Date.now() + 72 * 60 * 60 * 1000) // 72 hours for GDPR
    };
    
    return notification;
  }

  /**
   * Assess if breach notification is required
   * @param {object} breachData - Breach information
   * @returns {boolean} Whether notification is required
   */
  static assessNotificationRequirement(breachData) {
    // High risk to rights and freedoms
    const highRiskCategories = [
      'financial_data',
      'health_data',
      'location_data',
      'authentication_credentials',
      'government_ids'
    ];
    
    const hasHighRiskData = breachData.dataCategories?.some(cat => 
      highRiskCategories.includes(cat)
    );
    
    const isEncrypted = breachData.wasEncrypted || false;
    const largeScale = (breachData.affectedUsers?.length || 0) > 100;
    
    return hasHighRiskData && (!isEncrypted || largeScale);
  }

  /**
   * Create audit log for compliance
   * @param {string} action - Action performed
   * @param {object} details - Action details
   */
  static async createComplianceAuditLog(action, details) {
    const log = {
      id: crypto.randomBytes(16).toString('hex'),
      timestamp: new Date(),
      action,
      details: this.sanitizeForAudit(details),
      checksum: null
    };
    
    // Generate checksum for log integrity
    log.checksum = this.generateDataChecksum(log);
    
    return log;
  }

  /**
   * Sanitize data for export
   * @param {object} data - Data to sanitize
   * @returns {object} Sanitized data
   */
  static sanitizeForExport(data) {
    const sanitized = { ...data };
    
    // Remove internal fields
    delete sanitized._id;
    delete sanitized.__v;
    delete sanitized.passwordHash;
    delete sanitized.internalNotes;
    
    return sanitized;
  }

  /**
   * Sanitize data for audit logs
   * @param {object} data - Data to sanitize
   * @returns {object} Sanitized data
   */
  static sanitizeForAudit(data) {
    const sanitized = { ...data };
    
    // Mask sensitive fields
    const sensitiveFields = ['password', 'creditCard', 'ssn', 'bankAccount'];
    
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });
    
    return sanitized;
  }

  /**
   * Hash IP address for privacy
   * @param {string} ip - IP address
   * @returns {string} Hashed IP
   */
  static hashIP(ip) {
    return crypto
      .createHash('sha256')
      .update(ip + (process.env.IP_SALT || 'default-salt'))
      .digest('hex')
      .substring(0, 16);
  }

  /**
   * Generate checksum for data integrity
   * @param {object} data - Data to checksum
   * @returns {string} Checksum
   */
  static generateDataChecksum(data) {
    const jsonString = JSON.stringify(data, Object.keys(data).sort());
    return crypto
      .createHash('sha256')
      .update(jsonString)
      .digest('hex');
  }

  /**
   * Sign consent record
   * @param {object} record - Consent record
   * @returns {string} Signature
   */
  static signConsentRecord(record) {
    const data = JSON.stringify({
      consentId: record.consentId,
      userId: record.userId,
      purposes: record.purposes,
      timestamp: record.timestamp
    });
    
    return crypto
      .createHmac('sha256', process.env.CONSENT_SIGNING_KEY || 'default-key')
      .update(data)
      .digest('hex');
  }

  /**
   * Schedule deletion verification
   * @param {string} userId - User ID
   * @param {number} days - Days to wait before verification
   */
  static scheduleDeletionVerification(userId, days) {
    // This would typically integrate with a job scheduler
    setTimeout(() => {
      this.verifyDeletion(userId);
    }, days * 24 * 60 * 60 * 1000);
  }

  /**
   * Verify deletion was successful
   * @param {string} userId - User ID
   */
  static async verifyDeletion(userId) {
    // Implementation would check all data stores
    console.log(`Verifying deletion for user ${userId}`);
  }

  /**
   * Log deletion request
   * @param {object} deletionRecord - Deletion record
   */
  static async logDeletionRequest(deletionRecord) {
    return this.createComplianceAuditLog('data_deletion', deletionRecord);
  }

  /**
   * Log privacy preference change
   * @param {string} userId - User ID
   * @param {object} preference - New preference
   */
  static async logPrivacyPreferenceChange(userId, preference) {
    return this.createComplianceAuditLog('privacy_preference_change', {
      userId,
      preference
    });
  }

  /**
   * Notify third parties about opt-out
   * @param {string} userId - User ID
   */
  static async notifyThirdPartiesOptOut(userId) {
    // Implementation would notify all integrated third parties
    console.log(`Notifying third parties about opt-out for user ${userId}`);
  }

  /**
   * Propagate consent withdrawal
   * @param {string} userId - User ID
   * @param {string} consentId - Consent ID
   */
  static async propagateConsentWithdrawal(userId, consentId) {
    // Implementation would update all dependent systems
    console.log(`Propagating consent withdrawal for user ${userId}, consent ${consentId}`);
  }

  /**
   * Anonymize activities
   * @param {string} userId - User ID
   * @param {object} dataStore - Data storage service
   */
  static async anonymizeActivities(userId, dataStore) {
    const activities = await dataStore.getUserActivities(userId);
    const anonymousId = `anon_${crypto.randomBytes(8).toString('hex')}`;
    
    for (const activity of activities) {
      activity.userId = anonymousId;
      delete activity.personalData;
      await dataStore.updateActivity(activity);
    }
    
    return activities.length;
  }

  /**
   * Anonymize agreements
   * @param {string} userId - User ID
   * @param {object} dataStore - Data storage service
   */
  static async anonymizeAgreements(userId, dataStore) {
    const agreements = await dataStore.getUserAgreements(userId);
    const anonymousId = `anon_${crypto.randomBytes(8).toString('hex')}`;
    
    for (const agreement of agreements) {
      agreement.userId = anonymousId;
      agreement.personalDetails = null;
      await dataStore.updateAgreement(agreement);
    }
    
    return agreements.length;
  }
}

module.exports = ComplianceUtils;