const WebhookHandler = require('../shared/WebhookHandler');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * HelloSign webhook handler for processing signature events
 * Handles signature completion, requests, and errors
 */
class HelloSignWebhookHandler extends WebhookHandler {
  constructor() {
    super('HelloSign', config.thirdParty.hellosign.webhookSecret);
    
    // Register event processors
    this.registerProcessor('signature_request_sent', this.handleSignatureRequestSent.bind(this));
    this.registerProcessor('signature_request_viewed', this.handleSignatureRequestViewed.bind(this));
    this.registerProcessor('signature_request_signed', this.handleSignatureRequestSigned.bind(this));
    this.registerProcessor('signature_request_all_signed', this.handleSignatureRequestAllSigned.bind(this));
    this.registerProcessor('signature_request_email_bounce', this.handleEmailBounce.bind(this));
    this.registerProcessor('signature_request_remind', this.handleReminder.bind(this));
    this.registerProcessor('signature_request_downloadable', this.handleDownloadable.bind(this));
    this.registerProcessor('signature_request_declined', this.handleSignatureRequestDeclined.bind(this));
    this.registerProcessor('signature_request_error', this.handleSignatureRequestError.bind(this));
  }

  /**
   * Extract signature from HelloSign webhook
   */
  extractSignature(req) {
    return req.headers['x-hellosign-signature'];
  }

  /**
   * Extract event type from HelloSign webhook data
   */
  extractEventType(webhookData) {
    return webhookData.event?.event_type;
  }

  /**
   * Validate HelloSign webhook signature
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

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(computedSignature)
    );
  }

  /**
   * Handle signature request sent event
   */
  async handleSignatureRequestSent(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.info('Processing signature request sent event', { signatureRequestId });

    try {
      await this.updateAgreementStatus(signatureRequestId, 'sent');
      await this.notifyRecipientsOfSending(signatureRequest);

      return { status: 'processed', action: 'signature_request_sent' };
    } catch (error) {
      logger.error('Error processing signature request sent event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle signature request viewed event
   */
  async handleSignatureRequestViewed(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.info('Processing signature request viewed event', { signatureRequestId });

    try {
      await this.updateViewedStatus(signatureRequest);
      await this.notifySignatureViewed(signatureRequest);

      return { status: 'processed', action: 'signature_request_viewed' };
    } catch (error) {
      logger.error('Error processing signature request viewed event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle signature request signed event
   */
  async handleSignatureRequestSigned(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.info('Processing signature request signed event', { signatureRequestId });

    try {
      const signerInfo = this.extractSignerInfo(signatureRequest);
      
      await this.updateSignerStatus(signatureRequestId, signerInfo, 'signed');
      await this.notifyPartialSigning(signatureRequest, signerInfo);

      return { status: 'processed', action: 'signature_request_signed' };
    } catch (error) {
      logger.error('Error processing signature request signed event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle signature request all signed event
   */
  async handleSignatureRequestAllSigned(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.info('Processing signature request all signed event', { signatureRequestId });

    try {
      await this.updateAgreementStatus(signatureRequestId, 'completed');
      await this.notifyAgreementCompleted(signatureRequest);
      await this.triggerEquityManagement(signatureRequest);

      return { status: 'processed', action: 'signature_request_all_signed' };
    } catch (error) {
      logger.error('Error processing signature request all signed event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle email bounce event
   */
  async handleEmailBounce(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.warn('Processing email bounce event', { signatureRequestId });

    try {
      await this.handleBouncedEmail(signatureRequest);
      await this.notifyAdminOfBounce(signatureRequest);

      return { status: 'processed', action: 'signature_request_email_bounce' };
    } catch (error) {
      logger.error('Error processing email bounce event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle reminder event
   */
  async handleReminder(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.info('Processing reminder event', { signatureRequestId });

    try {
      await this.logReminder(signatureRequest);
      await this.notifyReminderSent(signatureRequest);

      return { status: 'processed', action: 'signature_request_remind' };
    } catch (error) {
      logger.error('Error processing reminder event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle downloadable event
   */
  async handleDownloadable(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.info('Processing downloadable event', { signatureRequestId });

    try {
      await this.downloadAndStoreDocument(signatureRequest);
      await this.notifyDocumentReady(signatureRequest);

      return { status: 'processed', action: 'signature_request_downloadable' };
    } catch (error) {
      logger.error('Error processing downloadable event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle signature request declined event
   */
  async handleSignatureRequestDeclined(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.info('Processing signature request declined event', { signatureRequestId });

    try {
      const declinerInfo = this.extractDeclinerInfo(signatureRequest);
      
      await this.updateAgreementStatus(signatureRequestId, 'declined');
      await this.notifyAgreementDeclined(signatureRequest, declinerInfo);

      return { status: 'processed', action: 'signature_request_declined' };
    } catch (error) {
      logger.error('Error processing signature request declined event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Handle signature request error event
   */
  async handleSignatureRequestError(webhookData) {
    const signatureRequest = webhookData.signature_request;
    const signatureRequestId = signatureRequest.signature_request_id;
    
    logger.error('Processing signature request error event', { signatureRequestId });

    try {
      await this.updateAgreementStatus(signatureRequestId, 'error');
      await this.notifyAgreementError(signatureRequest);

      return { status: 'processed', action: 'signature_request_error' };
    } catch (error) {
      logger.error('Error processing signature request error event', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Extract signer information from signature request
   */
  extractSignerInfo(signatureRequest) {
    // Find the most recently signed signature
    const signatures = signatureRequest.signatures || [];
    const recentlySigned = signatures
      .filter(sig => sig.status_code === 'signed')
      .sort((a, b) => new Date(b.signed_at) - new Date(a.signed_at))[0];

    return recentlySigned ? {
      signatureId: recentlySigned.signature_id,
      signerEmail: recentlySigned.signer_email_address,
      signerName: recentlySigned.signer_name,
      signedAt: recentlySigned.signed_at
    } : null;
  }

  /**
   * Extract decliner information from signature request
   */
  extractDeclinerInfo(signatureRequest) {
    const signatures = signatureRequest.signatures || [];
    const declined = signatures.find(sig => sig.status_code === 'declined');

    return declined ? {
      signatureId: declined.signature_id,
      signerEmail: declined.signer_email_address,
      signerName: declined.signer_name,
      declinedAt: declined.declined_at,
      declineReason: declined.decline_reason
    } : null;
  }

  /**
   * Update agreement status in database
   */
  async updateAgreementStatus(signatureRequestId, status) {
    logger.info('Updating agreement status', { signatureRequestId, status });
    
    // TODO: Implement database update
    // await agreementService.updateStatusBySignatureRequestId(signatureRequestId, status);
  }

  /**
   * Update signer status in database
   */
  async updateSignerStatus(signatureRequestId, signerInfo, status) {
    logger.info('Updating signer status', { 
      signatureRequestId, 
      signerEmail: signerInfo?.signerEmail, 
      status 
    });
    
    // TODO: Implement database update
    // await agreementService.updateSignerStatus(signatureRequestId, signerInfo, status);
  }

  /**
   * Update viewed status
   */
  async updateViewedStatus(signatureRequest) {
    logger.info('Updating viewed status', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
    
    // TODO: Implement database update
    // await agreementService.updateViewedStatus(signatureRequest);
  }

  /**
   * Download and store completed document
   */
  async downloadAndStoreDocument(signatureRequest) {
    logger.info('Downloading and storing document', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
    
    try {
      const helloSignService = new (require('./HelloSignService'))();
      const document = await helloSignService.downloadCompletedDocument(
        signatureRequest.signature_request_id
      );
      
      // TODO: Store document
      // await documentService.store(signatureRequest.signature_request_id, document);
    } catch (error) {
      logger.error('Failed to download and store document', {
        error: error.message,
        signatureRequestId: signatureRequest.signature_request_id
      });
      throw error;
    }
  }

  /**
   * Handle bounced email
   */
  async handleBouncedEmail(signatureRequest) {
    logger.warn('Handling bounced email', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
    
    // TODO: Implement bounce handling
    // await emailService.handleBounce(signatureRequest);
  }

  /**
   * Log reminder sent
   */
  async logReminder(signatureRequest) {
    logger.info('Logging reminder', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
    
    // TODO: Log reminder in database
    // await reminderService.logReminder(signatureRequest);
  }

  /**
   * Notification methods (placeholder implementations)
   */
  async notifyRecipientsOfSending(signatureRequest) {
    logger.info('Notifying recipients of sending', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
  }

  async notifySignatureViewed(signatureRequest) {
    logger.info('Notifying signature viewed', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
  }

  async notifyPartialSigning(signatureRequest, signerInfo) {
    logger.info('Notifying partial signing', { 
      signatureRequestId: signatureRequest.signature_request_id,
      signerEmail: signerInfo?.signerEmail
    });
  }

  async notifyAgreementCompleted(signatureRequest) {
    logger.info('Notifying agreement completed', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
  }

  async notifyAgreementDeclined(signatureRequest, declinerInfo) {
    logger.info('Notifying agreement declined', { 
      signatureRequestId: signatureRequest.signature_request_id,
      declinerEmail: declinerInfo?.signerEmail
    });
  }

  async notifyAgreementError(signatureRequest) {
    logger.error('Notifying agreement error', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
  }

  async notifyAdminOfBounce(signatureRequest) {
    logger.warn('Notifying admin of bounce', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
  }

  async notifyReminderSent(signatureRequest) {
    logger.info('Notifying reminder sent', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
  }

  async notifyDocumentReady(signatureRequest) {
    logger.info('Notifying document ready', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
  }

  /**
   * Trigger equity management workflow
   */
  async triggerEquityManagement(signatureRequest) {
    logger.info('Triggering equity management workflow', { 
      signatureRequestId: signatureRequest.signature_request_id 
    });
    
    // TODO: Integrate with Carta service
    // const cartaService = new (require('../carta/CartaService'))();
    // await cartaService.createSAFEAgreementFromHelloSign(signatureRequest);
  }
}

module.exports = HelloSignWebhookHandler;