const BaseIntegration = require('../shared/BaseIntegration');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * Carta integration service for equity management
 * Handles SAFE agreements, cap table management, and vesting schedules
 */
class CartaService extends BaseIntegration {
  constructor() {
    super(config.thirdParty.carta, 'Carta');
    
    this.baseUrl = this.config.baseUrl;
    this.apiKey = this.config.apiKey;
    
    // Set up default headers
    this.httpClient.defaults.headers.common['Authorization'] = `Bearer ${this.apiKey}`;
    this.httpClient.defaults.baseURL = this.baseUrl;
  }

  /**
   * Create a new SAFE agreement in Carta
   */
  async createSAFEAgreement(safeData) {
    try {
      const agreementPayload = this.buildSAFEPayload(safeData);
      
      const response = await this.makeRequest({
        method: 'POST',
        url: '/api/v3/securities/safe-agreements',
        data: agreementPayload
      });

      logger.info('Created SAFE agreement in Carta', {
        cartaSafeId: response.id,
        agreementId: safeData.agreementId
      });

      return {
        cartaSafeId: response.id,
        agreementId: safeData.agreementId,
        status: response.status,
        createdAt: response.created_at
      };
    } catch (error) {
      logger.error('Failed to create SAFE agreement in Carta', {
        error: error.message,
        agreementId: safeData.agreementId
      });
      throw error;
    }
  }

  /**
   * Build SAFE agreement payload for Carta API
   */
  buildSAFEPayload(safeData) {
    return {
      safe_type: safeData.safeType || 'post_money_valuation_cap',
      company_id: safeData.companyId,
      stakeholder_id: safeData.stakeholderId,
      purchase_amount: {
        amount: safeData.investmentAmount,
        currency: 'USD'
      },
      valuation_cap: safeData.valuationCap ? {
        amount: safeData.valuationCap,
        currency: 'USD'
      } : null,
      discount_rate: safeData.discountRate || null,
      issue_date: safeData.issueDate || new Date().toISOString().split('T')[0],
      board_approval_date: safeData.boardApprovalDate,
      shareholder_approval_date: safeData.shareholderApprovalDate,
      pro_rata_rights: safeData.proRataRights || false,
      most_favored_nation: safeData.mostFavoredNation || false,
      custom_fields: {
        creator_marketplace_id: safeData.agreementId,
        creator_id: safeData.creatorId,
        brand_id: safeData.brandId,
        equity_percentage: safeData.equityPercentage,
        vesting_period_months: safeData.vestingPeriodMonths
      }
    };
  }

  /**
   * Get SAFE agreement details
   */
  async getSAFEAgreement(cartaSafeId) {
    try {
      const response = await this.makeRequest({
        method: 'GET',
        url: `/api/v3/securities/safe-agreements/${cartaSafeId}`
      });

      return {
        cartaSafeId: response.id,
        status: response.status,
        purchaseAmount: response.purchase_amount,
        valuationCap: response.valuation_cap,
        discountRate: response.discount_rate,
        issueDate: response.issue_date,
        customFields: response.custom_fields
      };
    } catch (error) {
      logger.error('Failed to get SAFE agreement from Carta', {
        error: error.message,
        cartaSafeId
      });
      throw error;
    }
  }

  /**
   * Update SAFE agreement status
   */
  async updateSAFEAgreementStatus(cartaSafeId, status, updateData = {}) {
    try {
      const payload = {
        status,
        ...updateData
      };

      const response = await this.makeRequest({
        method: 'PATCH',
        url: `/api/v3/securities/safe-agreements/${cartaSafeId}`,
        data: payload
      });

      logger.info('Updated SAFE agreement status in Carta', {
        cartaSafeId,
        status
      });

      return response;
    } catch (error) {
      logger.error('Failed to update SAFE agreement status in Carta', {
        error: error.message,
        cartaSafeId,
        status
      });
      throw error;
    }
  }

  /**
   * Create stakeholder in Carta
   */
  async createStakeholder(stakeholderData) {
    try {
      const payload = this.buildStakeholderPayload(stakeholderData);
      
      const response = await this.makeRequest({
        method: 'POST',
        url: '/api/v3/stakeholders',
        data: payload
      });

      logger.info('Created stakeholder in Carta', {
        cartaStakeholderId: response.id,
        email: stakeholderData.email
      });

      return {
        cartaStakeholderId: response.id,
        email: response.email,
        name: response.name,
        stakeholderType: response.stakeholder_type
      };
    } catch (error) {
      logger.error('Failed to create stakeholder in Carta', {
        error: error.message,
        email: stakeholderData.email
      });
      throw error;
    }
  }

  /**
   * Build stakeholder payload for Carta API
   */
  buildStakeholderPayload(stakeholderData) {
    return {
      email: stakeholderData.email,
      name: stakeholderData.name,
      stakeholder_type: stakeholderData.type || 'individual',
      tax_id: stakeholderData.taxId,
      address: stakeholderData.address ? {
        street_address_1: stakeholderData.address.street1,
        street_address_2: stakeholderData.address.street2,
        city: stakeholderData.address.city,
        state: stakeholderData.address.state,
        postal_code: stakeholderData.address.postalCode,
        country: stakeholderData.address.country || 'US'
      } : null,
      custom_fields: {
        creator_marketplace_user_id: stakeholderData.userId,
        user_type: stakeholderData.userType // 'creator' or 'brand'
      }
    };
  }

  /**
   * Get stakeholder by email
   */
  async getStakeholderByEmail(email) {
    try {
      const response = await this.makeRequest({
        method: 'GET',
        url: `/api/v3/stakeholders`,
        params: { email }
      });

      if (response.results && response.results.length > 0) {
        const stakeholder = response.results[0];
        return {
          cartaStakeholderId: stakeholder.id,
          email: stakeholder.email,
          name: stakeholder.name,
          stakeholderType: stakeholder.stakeholder_type
        };
      }

      return null;
    } catch (error) {
      logger.error('Failed to get stakeholder by email from Carta', {
        error: error.message,
        email
      });
      throw error;
    }
  }

  /**
   * Create vesting schedule
   */
  async createVestingSchedule(vestingData) {
    try {
      const payload = this.buildVestingPayload(vestingData);
      
      const response = await this.makeRequest({
        method: 'POST',
        url: '/api/v3/vesting-schedules',
        data: payload
      });

      logger.info('Created vesting schedule in Carta', {
        cartaVestingId: response.id,
        stakeholderId: vestingData.stakeholderId
      });

      return {
        cartaVestingId: response.id,
        stakeholderId: vestingData.stakeholderId,
        vestingType: response.vesting_type,
        cliffMonths: response.cliff_months,
        vestingMonths: response.vesting_months
      };
    } catch (error) {
      logger.error('Failed to create vesting schedule in Carta', {
        error: error.message,
        stakeholderId: vestingData.stakeholderId
      });
      throw error;
    }
  }

  /**
   * Build vesting schedule payload
   */
  buildVestingPayload(vestingData) {
    return {
      stakeholder_id: vestingData.stakeholderId,
      vesting_type: vestingData.vestingType || 'time_based',
      start_date: vestingData.startDate,
      cliff_months: vestingData.cliffMonths || 12, // 1 year cliff
      vesting_months: vestingData.vestingMonths || 48, // 4 year vesting
      acceleration_triggers: vestingData.accelerationTriggers || [],
      custom_fields: {
        creator_marketplace_agreement_id: vestingData.agreementId,
        creator_id: vestingData.creatorId
      }
    };
  }

  /**
   * Get cap table summary
   */
  async getCapTableSummary(companyId) {
    try {
      const response = await this.makeRequest({
        method: 'GET',
        url: `/api/v3/companies/${companyId}/cap-table-summary`
      });

      return {
        totalShares: response.total_shares,
        outstandingShares: response.outstanding_shares,
        fullyDilutedShares: response.fully_diluted_shares,
        stakeholderCount: response.stakeholder_count,
        lastUpdated: response.last_updated
      };
    } catch (error) {
      logger.error('Failed to get cap table summary from Carta', {
        error: error.message,
        companyId
      });
      throw error;
    }
  }

  /**
   * Get SAFE agreements for a company
   */
  async getSAFEAgreements(companyId, filters = {}) {
    try {
      const params = {
        company_id: companyId,
        ...filters
      };

      const response = await this.makeRequest({
        method: 'GET',
        url: '/api/v3/securities/safe-agreements',
        params
      });

      return response.results.map(safe => ({
        cartaSafeId: safe.id,
        status: safe.status,
        purchaseAmount: safe.purchase_amount,
        valuationCap: safe.valuation_cap,
        stakeholderId: safe.stakeholder_id,
        issueDate: safe.issue_date,
        customFields: safe.custom_fields
      }));
    } catch (error) {
      logger.error('Failed to get SAFE agreements from Carta', {
        error: error.message,
        companyId
      });
      throw error;
    }
  }

  /**
   * Convert SAFE to equity upon conversion event
   */
  async convertSAFEToEquity(cartaSafeId, conversionData) {
    try {
      const payload = {
        conversion_type: conversionData.conversionType,
        conversion_date: conversionData.conversionDate,
        conversion_price: conversionData.conversionPrice,
        shares_issued: conversionData.sharesIssued,
        stock_class_id: conversionData.stockClassId
      };

      const response = await this.makeRequest({
        method: 'POST',
        url: `/api/v3/securities/safe-agreements/${cartaSafeId}/convert`,
        data: payload
      });

      logger.info('Converted SAFE to equity in Carta', {
        cartaSafeId,
        conversionType: conversionData.conversionType,
        sharesIssued: conversionData.sharesIssued
      });

      return {
        conversionId: response.id,
        sharesIssued: response.shares_issued,
        conversionPrice: response.conversion_price,
        conversionDate: response.conversion_date
      };
    } catch (error) {
      logger.error('Failed to convert SAFE to equity in Carta', {
        error: error.message,
        cartaSafeId
      });
      throw error;
    }
  }

  /**
   * Get company information
   */
  async getCompany(companyId) {
    try {
      const response = await this.makeRequest({
        method: 'GET',
        url: `/api/v3/companies/${companyId}`
      });

      return {
        companyId: response.id,
        name: response.name,
        incorporationState: response.incorporation_state,
        incorporationDate: response.incorporation_date,
        taxId: response.tax_id,
        status: response.status
      };
    } catch (error) {
      logger.error('Failed to get company from Carta', {
        error: error.message,
        companyId
      });
      throw error;
    }
  }

  /**
   * Create webhook subscription
   */
  async createWebhookSubscription(webhookData) {
    try {
      const payload = {
        url: webhookData.url,
        events: webhookData.events || [
          'safe_agreement.created',
          'safe_agreement.updated',
          'safe_agreement.converted',
          'vesting_schedule.created',
          'vesting_schedule.updated'
        ],
        active: true
      };

      const response = await this.makeRequest({
        method: 'POST',
        url: '/api/v3/webhooks',
        data: payload
      });

      logger.info('Created Carta webhook subscription', {
        webhookId: response.id,
        url: webhookData.url
      });

      return {
        webhookId: response.id,
        url: response.url,
        events: response.events,
        secret: response.secret
      };
    } catch (error) {
      logger.error('Failed to create Carta webhook subscription', {
        error: error.message,
        url: webhookData.url
      });
      throw error;
    }
  }

  /**
   * Validate webhook signature
   */
  validateWebhookSignature(payload, signature, secret) {
    const crypto = require('crypto');
    const computedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    const expectedSignature = `sha256=${computedSignature}`;
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  /**
   * Get SAFE valuation and conversion details
   */
  async getSAFEValuation(cartaSafeId) {
    try {
      const response = await this.makeRequest({
        method: 'GET',
        url: `/api/v3/securities/safe-agreements/${cartaSafeId}/valuation`
      });

      return {
        currentValuation: response.current_valuation,
        conversionPrice: response.conversion_price,
        potentialShares: response.potential_shares,
        conversionTrigger: response.conversion_trigger
      };
    } catch (error) {
      logger.error('Failed to get SAFE valuation from Carta', {
        error: error.message,
        cartaSafeId
      });
      throw error;
    }
  }
}

module.exports = CartaService;