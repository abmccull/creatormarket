const WebhookHandler = require('../shared/WebhookHandler');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * Carta webhook handler for processing equity management events
 * Handles SAFE agreements, vesting schedules, and cap table updates
 */
class CartaWebhookHandler extends WebhookHandler {
  constructor() {
    super('Carta', config.thirdParty.carta.webhookSecret);
    
    // Register event processors
    this.registerProcessor('safe_agreement.created', this.handleSafeAgreementCreated.bind(this));
    this.registerProcessor('safe_agreement.updated', this.handleSafeAgreementUpdated.bind(this));
    this.registerProcessor('safe_agreement.converted', this.handleSafeAgreementConverted.bind(this));
    this.registerProcessor('vesting_schedule.created', this.handleVestingScheduleCreated.bind(this));
    this.registerProcessor('vesting_schedule.updated', this.handleVestingScheduleUpdated.bind(this));
    this.registerProcessor('stakeholder.created', this.handleStakeholderCreated.bind(this));
    this.registerProcessor('stakeholder.updated', this.handleStakeholderUpdated.bind(this));
    this.registerProcessor('cap_table.updated', this.handleCapTableUpdated.bind(this));
  }

  /**
   * Extract signature from Carta webhook
   */
  extractSignature(req) {
    return req.headers['x-carta-signature'];
  }

  /**
   * Extract event type from Carta webhook data
   */
  extractEventType(webhookData) {
    return webhookData.event_type;
  }

  /**
   * Validate Carta webhook signature
   */
  validateSignature(payload, signature) {
    if (!this.secret || !signature) {
      return false;
    }

    const crypto = require('crypto');
    const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload);
    
    const computedSignature = crypto
      .createHmac('sha256', this.secret)
      .update(payloadString)
      .digest('hex');

    const expectedSignature = `sha256=${computedSignature}`;
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  }

  /**
   * Handle SAFE agreement created event
   */
  async handleSafeAgreementCreated(webhookData) {
    const safeAgreement = webhookData.data;
    const cartaSafeId = safeAgreement.id;
    
    logger.info('Processing SAFE agreement created event', { cartaSafeId });

    try {
      // Extract marketplace agreement ID from custom fields
      const marketplaceAgreementId = safeAgreement.custom_fields?.creator_marketplace_id;
      
      if (marketplaceAgreementId) {
        await this.updateAgreementWithCartaId(marketplaceAgreementId, cartaSafeId);
        await this.notifySafeAgreementCreated(marketplaceAgreementId, safeAgreement);
      }

      return { status: 'processed', action: 'safe_agreement_created' };
    } catch (error) {
      logger.error('Error processing SAFE agreement created event', {
        error: error.message,
        cartaSafeId
      });
      throw error;
    }
  }

  /**
   * Handle SAFE agreement updated event
   */
  async handleSafeAgreementUpdated(webhookData) {
    const safeAgreement = webhookData.data;
    const cartaSafeId = safeAgreement.id;
    
    logger.info('Processing SAFE agreement updated event', { cartaSafeId });

    try {
      const marketplaceAgreementId = safeAgreement.custom_fields?.creator_marketplace_id;
      
      if (marketplaceAgreementId) {
        await this.syncSafeAgreementUpdates(marketplaceAgreementId, safeAgreement);
        await this.notifySafeAgreementUpdated(marketplaceAgreementId, safeAgreement);
      }

      return { status: 'processed', action: 'safe_agreement_updated' };
    } catch (error) {
      logger.error('Error processing SAFE agreement updated event', {
        error: error.message,
        cartaSafeId
      });
      throw error;
    }
  }

  /**
   * Handle SAFE agreement converted event
   */
  async handleSafeAgreementConverted(webhookData) {
    const conversionData = webhookData.data;
    const cartaSafeId = conversionData.safe_agreement_id;
    
    logger.info('Processing SAFE agreement converted event', { cartaSafeId });

    try {
      const marketplaceAgreementId = conversionData.custom_fields?.creator_marketplace_id;
      
      if (marketplaceAgreementId) {
        await this.processSafeConversion(marketplaceAgreementId, conversionData);
        await this.updateCreatorEquityStatus(marketplaceAgreementId, conversionData);
        await this.notifySafeAgreementConverted(marketplaceAgreementId, conversionData);
      }

      return { status: 'processed', action: 'safe_agreement_converted' };
    } catch (error) {
      logger.error('Error processing SAFE agreement converted event', {
        error: error.message,
        cartaSafeId
      });
      throw error;
    }
  }

  /**
   * Handle vesting schedule created event
   */
  async handleVestingScheduleCreated(webhookData) {
    const vestingSchedule = webhookData.data;
    const cartaVestingId = vestingSchedule.id;
    
    logger.info('Processing vesting schedule created event', { cartaVestingId });

    try {
      const marketplaceAgreementId = vestingSchedule.custom_fields?.creator_marketplace_agreement_id;
      
      if (marketplaceAgreementId) {
        await this.updateAgreementWithVestingId(marketplaceAgreementId, cartaVestingId);
        await this.notifyVestingScheduleCreated(marketplaceAgreementId, vestingSchedule);
      }

      return { status: 'processed', action: 'vesting_schedule_created' };
    } catch (error) {
      logger.error('Error processing vesting schedule created event', {
        error: error.message,
        cartaVestingId
      });
      throw error;
    }
  }

  /**
   * Handle vesting schedule updated event
   */
  async handleVestingScheduleUpdated(webhookData) {
    const vestingSchedule = webhookData.data;
    const cartaVestingId = vestingSchedule.id;
    
    logger.info('Processing vesting schedule updated event', { cartaVestingId });

    try {
      const marketplaceAgreementId = vestingSchedule.custom_fields?.creator_marketplace_agreement_id;
      
      if (marketplaceAgreementId) {
        await this.syncVestingScheduleUpdates(marketplaceAgreementId, vestingSchedule);
        await this.notifyVestingScheduleUpdated(marketplaceAgreementId, vestingSchedule);
      }

      return { status: 'processed', action: 'vesting_schedule_updated' };
    } catch (error) {
      logger.error('Error processing vesting schedule updated event', {
        error: error.message,
        cartaVestingId
      });
      throw error;
    }
  }

  /**
   * Handle stakeholder created event
   */
  async handleStakeholderCreated(webhookData) {
    const stakeholder = webhookData.data;
    const cartaStakeholderId = stakeholder.id;
    
    logger.info('Processing stakeholder created event', { cartaStakeholderId });

    try {
      const userId = stakeholder.custom_fields?.creator_marketplace_user_id;
      
      if (userId) {
        await this.updateUserWithStakeholderId(userId, cartaStakeholderId);
        await this.notifyStakeholderCreated(userId, stakeholder);
      }

      return { status: 'processed', action: 'stakeholder_created' };
    } catch (error) {
      logger.error('Error processing stakeholder created event', {
        error: error.message,
        cartaStakeholderId
      });
      throw error;
    }
  }

  /**
   * Handle stakeholder updated event
   */
  async handleStakeholderUpdated(webhookData) {
    const stakeholder = webhookData.data;
    const cartaStakeholderId = stakeholder.id;
    
    logger.info('Processing stakeholder updated event', { cartaStakeholderId });

    try {
      const userId = stakeholder.custom_fields?.creator_marketplace_user_id;
      
      if (userId) {
        await this.syncStakeholderUpdates(userId, stakeholder);
        await this.notifyStakeholderUpdated(userId, stakeholder);
      }

      return { status: 'processed', action: 'stakeholder_updated' };
    } catch (error) {
      logger.error('Error processing stakeholder updated event', {
        error: error.message,
        cartaStakeholderId
      });
      throw error;
    }
  }

  /**
   * Handle cap table updated event
   */
  async handleCapTableUpdated(webhookData) {
    const capTableData = webhookData.data;
    const companyId = capTableData.company_id;
    
    logger.info('Processing cap table updated event', { companyId });

    try {
      await this.syncCapTableData(companyId, capTableData);
      await this.notifyCapTableUpdated(companyId, capTableData);

      return { status: 'processed', action: 'cap_table_updated' };
    } catch (error) {
      logger.error('Error processing cap table updated event', {
        error: error.message,
        companyId
      });
      throw error;
    }
  }

  /**
   * Update marketplace agreement with Carta SAFE ID
   */
  async updateAgreementWithCartaId(marketplaceAgreementId, cartaSafeId) {
    logger.info('Updating agreement with Carta SAFE ID', {
      marketplaceAgreementId,
      cartaSafeId
    });
    
    // TODO: Implement database update
    // await agreementService.updateCartaSafeId(marketplaceAgreementId, cartaSafeId);
  }

  /**
   * Update marketplace agreement with Carta vesting ID
   */
  async updateAgreementWithVestingId(marketplaceAgreementId, cartaVestingId) {
    logger.info('Updating agreement with Carta vesting ID', {
      marketplaceAgreementId,
      cartaVestingId
    });
    
    // TODO: Implement database update
    // await agreementService.updateCartaVestingId(marketplaceAgreementId, cartaVestingId);
  }

  /**
   * Update user with Carta stakeholder ID
   */
  async updateUserWithStakeholderId(userId, cartaStakeholderId) {
    logger.info('Updating user with Carta stakeholder ID', {
      userId,
      cartaStakeholderId
    });
    
    // TODO: Implement database update
    // await userService.updateCartaStakeholderId(userId, cartaStakeholderId);
  }

  /**
   * Sync SAFE agreement updates from Carta
   */
  async syncSafeAgreementUpdates(marketplaceAgreementId, safeAgreement) {
    logger.info('Syncing SAFE agreement updates', {
      marketplaceAgreementId,
      cartaSafeId: safeAgreement.id
    });
    
    // TODO: Implement sync logic
    // await agreementService.syncFromCarta(marketplaceAgreementId, safeAgreement);
  }

  /**
   * Process SAFE conversion to equity
   */
  async processSafeConversion(marketplaceAgreementId, conversionData) {
    logger.info('Processing SAFE conversion', {
      marketplaceAgreementId,
      sharesIssued: conversionData.shares_issued
    });
    
    // TODO: Implement conversion processing
    // await agreementService.processSafeConversion(marketplaceAgreementId, conversionData);
  }

  /**
   * Update creator equity status after conversion
   */
  async updateCreatorEquityStatus(marketplaceAgreementId, conversionData) {
    logger.info('Updating creator equity status', {
      marketplaceAgreementId,
      sharesIssued: conversionData.shares_issued
    });
    
    // TODO: Implement equity status update
    // await creatorService.updateEquityStatus(marketplaceAgreementId, conversionData);
  }

  /**
   * Sync vesting schedule updates from Carta
   */
  async syncVestingScheduleUpdates(marketplaceAgreementId, vestingSchedule) {
    logger.info('Syncing vesting schedule updates', {
      marketplaceAgreementId,
      cartaVestingId: vestingSchedule.id
    });
    
    // TODO: Implement vesting sync logic
    // await vestingService.syncFromCarta(marketplaceAgreementId, vestingSchedule);
  }

  /**
   * Sync stakeholder updates from Carta
   */
  async syncStakeholderUpdates(userId, stakeholder) {
    logger.info('Syncing stakeholder updates', {
      userId,
      cartaStakeholderId: stakeholder.id
    });
    
    // TODO: Implement stakeholder sync logic
    // await userService.syncStakeholderFromCarta(userId, stakeholder);
  }

  /**
   * Sync cap table data from Carta
   */
  async syncCapTableData(companyId, capTableData) {
    logger.info('Syncing cap table data', { companyId });
    
    // TODO: Implement cap table sync logic
    // await companyService.syncCapTableFromCarta(companyId, capTableData);
  }

  /**
   * Notification methods (placeholder implementations)
   */
  async notifySafeAgreementCreated(marketplaceAgreementId, safeAgreement) {
    logger.info('Notifying SAFE agreement created', {
      marketplaceAgreementId,
      cartaSafeId: safeAgreement.id
    });
    
    // TODO: Implement notification service
    // await notificationService.notifySafeAgreementCreated(marketplaceAgreementId, safeAgreement);
  }

  async notifySafeAgreementUpdated(marketplaceAgreementId, safeAgreement) {
    logger.info('Notifying SAFE agreement updated', {
      marketplaceAgreementId,
      cartaSafeId: safeAgreement.id
    });
    
    // TODO: Implement notification service
  }

  async notifySafeAgreementConverted(marketplaceAgreementId, conversionData) {
    logger.info('Notifying SAFE agreement converted', {
      marketplaceAgreementId,
      sharesIssued: conversionData.shares_issued
    });
    
    // TODO: Implement notification service
  }

  async notifyVestingScheduleCreated(marketplaceAgreementId, vestingSchedule) {
    logger.info('Notifying vesting schedule created', {
      marketplaceAgreementId,
      cartaVestingId: vestingSchedule.id
    });
    
    // TODO: Implement notification service
  }

  async notifyVestingScheduleUpdated(marketplaceAgreementId, vestingSchedule) {
    logger.info('Notifying vesting schedule updated', {
      marketplaceAgreementId,
      cartaVestingId: vestingSchedule.id
    });
    
    // TODO: Implement notification service
  }

  async notifyStakeholderCreated(userId, stakeholder) {
    logger.info('Notifying stakeholder created', {
      userId,
      cartaStakeholderId: stakeholder.id
    });
    
    // TODO: Implement notification service
  }

  async notifyStakeholderUpdated(userId, stakeholder) {
    logger.info('Notifying stakeholder updated', {
      userId,
      cartaStakeholderId: stakeholder.id
    });
    
    // TODO: Implement notification service
  }

  async notifyCapTableUpdated(companyId, capTableData) {
    logger.info('Notifying cap table updated', { companyId });
    
    // TODO: Implement notification service
  }
}

module.exports = CartaWebhookHandler;