const WebhookHandler = require('../shared/WebhookHandler');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * DocuSign webhook handler for processing envelope events
 * Handles signature completion, recipient actions, and envelope status changes
 */
class DocuSignWebhookHandler extends WebhookHandler {
  constructor() {
    super('DocuSign', config.thirdParty.docusign.webhookSecret);
    
    // Register event processors
    this.registerProcessor('envelope-completed', this.handleEnvelopeCompleted.bind(this));
    this.registerProcessor('envelope-sent', this.handleEnvelopeSent.bind(this));
    this.registerProcessor('envelope-delivered', this.handleEnvelopeDelivered.bind(this));
    this.registerProcessor('envelope-signed', this.handleEnvelopeSigned.bind(this));
    this.registerProcessor('envelope-declined', this.handleEnvelopeDeclined.bind(this));
    this.registerProcessor('envelope-voided', this.handleEnvelopeVoided.bind(this));
    this.registerProcessor('recipient-completed', this.handleRecipientCompleted.bind(this));
  }

  /**
   * Extract signature from DocuSign webhook
   */
  extractSignature(req) {
    return req.headers['x-docusign-signature-1'] || req.headers['x-docusign-signature-2'];
  }

  /**
   * Extract event type from DocuSign webhook data
   */
  extractEventType(webhookData) {
    return webhookData.event;
  }

  /**
   * Validate DocuSign webhook signature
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
      .digest('base64');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(computedSignature)
    );
  }

  /**
   * Handle envelope completion event
   */
  async handleEnvelopeCompleted(webhookData) {
    const { envelopeId, accountId } = this.extractEnvelopeInfo(webhookData);
    
    logger.info('Processing envelope completed event', { envelopeId, accountId });

    try {
      // Update agreement status in database
      await this.updateAgreementStatus(envelopeId, 'completed');
      
      // Download completed document
      const docuSignService = new (require('./DocuSignService'))();
      const document = await docuSignService.downloadCompletedDocument(envelopeId);
      
      // Store completed document
      await this.storeCompletedDocument(envelopeId, document);
      
      // Notify parties
      await this.notifyAgreementCompleted(envelopeId);
      
      // Trigger equity management workflow
      await this.triggerEquityManagement(envelopeId);

      return { status: 'processed', action: 'envelope_completed' };
    } catch (error) {
      logger.error('Error processing envelope completed event', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Handle envelope sent event
   */
  async handleEnvelopeSent(webhookData) {
    const { envelopeId } = this.extractEnvelopeInfo(webhookData);
    
    logger.info('Processing envelope sent event', { envelopeId });

    try {
      await this.updateAgreementStatus(envelopeId, 'sent');
      await this.notifyRecipients(envelopeId, 'sent');

      return { status: 'processed', action: 'envelope_sent' };
    } catch (error) {
      logger.error('Error processing envelope sent event', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Handle envelope delivered event
   */
  async handleEnvelopeDelivered(webhookData) {
    const { envelopeId } = this.extractEnvelopeInfo(webhookData);
    
    logger.info('Processing envelope delivered event', { envelopeId });

    try {
      await this.updateAgreementStatus(envelopeId, 'delivered');
      await this.notifyRecipients(envelopeId, 'delivered');

      return { status: 'processed', action: 'envelope_delivered' };
    } catch (error) {
      logger.error('Error processing envelope delivered event', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Handle envelope signed event
   */
  async handleEnvelopeSigned(webhookData) {
    const { envelopeId } = this.extractEnvelopeInfo(webhookData);
    const recipientInfo = this.extractRecipientInfo(webhookData);
    
    logger.info('Processing envelope signed event', { 
      envelopeId, 
      recipientEmail: recipientInfo.email 
    });

    try {
      await this.updateRecipientStatus(envelopeId, recipientInfo.email, 'signed');
      await this.notifyPartialSigning(envelopeId, recipientInfo);

      return { status: 'processed', action: 'envelope_signed' };
    } catch (error) {
      logger.error('Error processing envelope signed event', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Handle envelope declined event
   */
  async handleEnvelopeDeclined(webhookData) {
    const { envelopeId } = this.extractEnvelopeInfo(webhookData);
    const recipientInfo = this.extractRecipientInfo(webhookData);
    
    logger.info('Processing envelope declined event', { 
      envelopeId,
      recipientEmail: recipientInfo.email 
    });

    try {
      await this.updateAgreementStatus(envelopeId, 'declined');
      await this.notifyAgreementDeclined(envelopeId, recipientInfo);

      return { status: 'processed', action: 'envelope_declined' };
    } catch (error) {
      logger.error('Error processing envelope declined event', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Handle envelope voided event
   */
  async handleEnvelopeVoided(webhookData) {
    const { envelopeId } = this.extractEnvelopeInfo(webhookData);
    
    logger.info('Processing envelope voided event', { envelopeId });

    try {
      await this.updateAgreementStatus(envelopeId, 'voided');
      await this.notifyAgreementVoided(envelopeId);

      return { status: 'processed', action: 'envelope_voided' };
    } catch (error) {
      logger.error('Error processing envelope voided event', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Handle recipient completed event
   */
  async handleRecipientCompleted(webhookData) {
    const { envelopeId } = this.extractEnvelopeInfo(webhookData);
    const recipientInfo = this.extractRecipientInfo(webhookData);
    
    logger.info('Processing recipient completed event', { 
      envelopeId,
      recipientEmail: recipientInfo.email 
    });

    try {
      await this.updateRecipientStatus(envelopeId, recipientInfo.email, 'completed');
      await this.checkEnvelopeCompletion(envelopeId);

      return { status: 'processed', action: 'recipient_completed' };
    } catch (error) {
      logger.error('Error processing recipient completed event', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Extract envelope information from webhook data
   */
  extractEnvelopeInfo(webhookData) {
    return {
      envelopeId: webhookData.data?.envelopeId || webhookData.envelopeId,
      accountId: webhookData.data?.accountId || webhookData.accountId,
      envelopeSummary: webhookData.data?.envelopeSummary || webhookData.envelopeSummary
    };
  }

  /**
   * Extract recipient information from webhook data
   */
  extractRecipientInfo(webhookData) {
    const recipients = webhookData.data?.envelopeSummary?.recipients;
    if (!recipients) return {};

    // Find the recipient that triggered the event
    const signer = recipients.signers?.[0] || {};
    
    return {
      email: signer.email,
      name: signer.name,
      status: signer.status,
      signedDateTime: signer.signedDateTime,
      declinedReason: signer.declinedReason
    };
  }

  /**
   * Update agreement status in database
   */
  async updateAgreementStatus(envelopeId, status) {
    // In a real implementation, update the database
    logger.info('Updating agreement status', { envelopeId, status });
    
    // TODO: Implement database update
    // await agreementService.updateStatus(envelopeId, status);
  }

  /**
   * Update recipient status in database
   */
  async updateRecipientStatus(envelopeId, recipientEmail, status) {
    logger.info('Updating recipient status', { 
      envelopeId, 
      recipientEmail, 
      status 
    });
    
    // TODO: Implement database update
    // await agreementService.updateRecipientStatus(envelopeId, recipientEmail, status);
  }

  /**
   * Store completed document
   */
  async storeCompletedDocument(envelopeId, document) {
    logger.info('Storing completed document', { envelopeId });
    
    // TODO: Implement document storage
    // await documentService.store(envelopeId, document);
  }

  /**
   * Notify parties of agreement completion
   */
  async notifyAgreementCompleted(envelopeId) {
    logger.info('Notifying agreement completion', { envelopeId });
    
    // TODO: Implement notification service
    // await notificationService.notifyAgreementCompleted(envelopeId);
  }

  /**
   * Notify recipients of envelope status
   */
  async notifyRecipients(envelopeId, status) {
    logger.info('Notifying recipients', { envelopeId, status });
    
    // TODO: Implement notification service
    // await notificationService.notifyRecipients(envelopeId, status);
  }

  /**
   * Notify partial signing completion
   */
  async notifyPartialSigning(envelopeId, recipientInfo) {
    logger.info('Notifying partial signing', { 
      envelopeId, 
      recipientEmail: recipientInfo.email 
    });
    
    // TODO: Implement notification service
    // await notificationService.notifyPartialSigning(envelopeId, recipientInfo);
  }

  /**
   * Notify agreement declined
   */
  async notifyAgreementDeclined(envelopeId, recipientInfo) {
    logger.info('Notifying agreement declined', { 
      envelopeId, 
      recipientEmail: recipientInfo.email 
    });
    
    // TODO: Implement notification service
    // await notificationService.notifyAgreementDeclined(envelopeId, recipientInfo);
  }

  /**
   * Notify agreement voided
   */
  async notifyAgreementVoided(envelopeId) {
    logger.info('Notifying agreement voided', { envelopeId });
    
    // TODO: Implement notification service
    // await notificationService.notifyAgreementVoided(envelopeId);
  }

  /**
   * Trigger equity management workflow
   */
  async triggerEquityManagement(envelopeId) {
    logger.info('Triggering equity management workflow', { envelopeId });
    
    // TODO: Integrate with Carta service
    // const cartaService = new (require('../carta/CartaService'))();
    // await cartaService.createSAFEAgreement(envelopeId);
  }

  /**
   * Check if envelope is fully completed
   */
  async checkEnvelopeCompletion(envelopeId) {
    logger.info('Checking envelope completion status', { envelopeId });
    
    // TODO: Check if all recipients have completed signing
    // const allCompleted = await agreementService.checkAllRecipientsCompleted(envelopeId);
    // if (allCompleted) {
    //   await this.handleEnvelopeCompleted({ data: { envelopeId } });
    // }
  }
}

module.exports = DocuSignWebhookHandler;