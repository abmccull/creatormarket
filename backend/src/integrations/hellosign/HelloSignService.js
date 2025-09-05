const hellosign = require('hellosign-sdk');
const BaseIntegration = require('../shared/BaseIntegration');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * HelloSign integration service for document signing
 * Alternative to DocuSign for SAFE agreement management
 */
class HelloSignService extends BaseIntegration {
  constructor() {
    super(config.thirdParty.hellosign, 'HelloSign');
    
    this.client = hellosign({ 
      key: this.config.apiKey,
      client_id: this.config.clientId 
    });
  }

  /**
   * Create signature request from template
   */
  async createSignatureRequestFromTemplate(requestData) {
    try {
      const options = this.buildSignatureRequest(requestData);
      
      const response = await this.client.signatureRequest
        .createEmbeddedWithTemplate(options);

      logger.info('Created HelloSign signature request from template', {
        signatureRequestId: response.signature_request.signature_request_id,
        templateId: requestData.templateId
      });

      return {
        signatureRequestId: response.signature_request.signature_request_id,
        signatureId: response.signature_request.signatures[0].signature_id,
        detailsUrl: response.signature_request.details_url
      };
    } catch (error) {
      logger.error('Failed to create HelloSign signature request', {
        error: error.message,
        templateId: requestData.templateId
      });
      throw error;
    }
  }

  /**
   * Create signature request with document upload
   */
  async createSignatureRequestWithDocument(requestData) {
    try {
      const options = {
        test_mode: config.server.env !== 'production',
        title: requestData.title,
        subject: requestData.subject,
        message: requestData.message,
        signers: requestData.signers.map(signer => ({
          email_address: signer.email,
          name: signer.name,
          order: signer.order || 0
        })),
        files: [requestData.documentPath],
        metadata: {
          agreementId: requestData.agreementId,
          agreementType: 'SAFE'
        }
      };

      const response = await this.client.signatureRequest.send(options);

      logger.info('Created HelloSign signature request with document', {
        signatureRequestId: response.signature_request.signature_request_id,
        agreementId: requestData.agreementId
      });

      return {
        signatureRequestId: response.signature_request.signature_request_id,
        signatures: response.signature_request.signatures.map(sig => ({
          signatureId: sig.signature_id,
          signerEmail: sig.signer_email_address,
          signerName: sig.signer_name
        }))
      };
    } catch (error) {
      logger.error('Failed to create HelloSign signature request with document', {
        error: error.message,
        agreementId: requestData.agreementId
      });
      throw error;
    }
  }

  /**
   * Build signature request options
   */
  buildSignatureRequest(requestData) {
    return {
      test_mode: config.server.env !== 'production',
      template_id: requestData.templateId,
      title: requestData.title || 'SAFE Agreement Signature Request',
      subject: requestData.subject || 'Please sign the SAFE agreement',
      message: requestData.message || 'Please review and sign the attached SAFE agreement.',
      signers: requestData.signers.map((signer, index) => ({
        role: signer.role,
        email_address: signer.email,
        name: signer.name
      })),
      custom_fields: this.buildCustomFields(requestData),
      metadata: {
        agreementId: requestData.agreementId,
        agreementType: 'SAFE',
        createdBy: requestData.createdBy
      }
    };
  }

  /**
   * Build custom fields for SAFE agreement
   */
  buildCustomFields(requestData) {
    const customFields = [];

    if (requestData.terms) {
      if (requestData.terms.equityPercentage) {
        customFields.push({
          name: 'equity_percentage',
          value: requestData.terms.equityPercentage.toString(),
          editor: 'Creator'
        });
      }

      if (requestData.terms.investmentAmount) {
        customFields.push({
          name: 'investment_amount',
          value: requestData.terms.investmentAmount.toString(),
          editor: 'Brand'
        });
      }

      if (requestData.terms.valuationCap) {
        customFields.push({
          name: 'valuation_cap',
          value: requestData.terms.valuationCap.toString(),
          editor: 'Brand'
        });
      }

      if (requestData.terms.vestingPeriod) {
        customFields.push({
          name: 'vesting_period',
          value: requestData.terms.vestingPeriod.toString(),
          editor: 'Creator'
        });
      }
    }

    return customFields;
  }

  /**
   * Get signature request status
   */
  async getSignatureRequestStatus(signatureRequestId) {
    try {
      const response = await this.client.signatureRequest.get(signatureRequestId);
      const signatureRequest = response.signature_request;

      return {
        status: signatureRequest.is_complete ? 'completed' : 'pending',
        isComplete: signatureRequest.is_complete,
        hasError: signatureRequest.has_error,
        customFields: signatureRequest.custom_fields,
        signatures: signatureRequest.signatures.map(sig => ({
          signatureId: sig.signature_id,
          signerEmail: sig.signer_email_address,
          signerName: sig.signer_name,
          status: sig.status_code,
          signedAt: sig.signed_at,
          lastViewedAt: sig.last_viewed_at,
          lastRemindedAt: sig.last_reminded_at
        })),
        finalCopyUri: signatureRequest.final_copy_uri
      };
    } catch (error) {
      logger.error('Failed to get HelloSign signature request status', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Get embedded signing URL
   */
  async getEmbeddedSigningUrl(signatureId) {
    try {
      const response = await this.client.embedded.getSignUrl(signatureId);

      return {
        signUrl: response.embedded.sign_url,
        expiresAt: response.embedded.expires_at
      };
    } catch (error) {
      logger.error('Failed to get HelloSign embedded signing URL', {
        error: error.message,
        signatureId
      });
      throw error;
    }
  }

  /**
   * Download completed document
   */
  async downloadCompletedDocument(signatureRequestId, fileType = 'pdf') {
    try {
      const response = await this.client.signatureRequest.download(
        signatureRequestId,
        { file_type: fileType }
      );

      return response;
    } catch (error) {
      logger.error('Failed to download HelloSign completed document', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Send reminder to signers
   */
  async sendReminder(signatureRequestId, emailAddress) {
    try {
      const response = await this.client.signatureRequest.remind(
        signatureRequestId,
        { email_address: emailAddress }
      );

      logger.info('Sent HelloSign signing reminder', {
        signatureRequestId,
        emailAddress
      });

      return response;
    } catch (error) {
      logger.error('Failed to send HelloSign reminder', {
        error: error.message,
        signatureRequestId,
        emailAddress
      });
      throw error;
    }
  }

  /**
   * Cancel signature request
   */
  async cancelSignatureRequest(signatureRequestId) {
    try {
      await this.client.signatureRequest.cancel(signatureRequestId);

      logger.info('Cancelled HelloSign signature request', {
        signatureRequestId
      });
    } catch (error) {
      logger.error('Failed to cancel HelloSign signature request', {
        error: error.message,
        signatureRequestId
      });
      throw error;
    }
  }

  /**
   * Create reusable template
   */
  async createTemplate(templateData) {
    try {
      const options = {
        test_mode: config.server.env !== 'production',
        title: templateData.title,
        subject: templateData.subject,
        message: templateData.message,
        signer_roles: templateData.signerRoles.map(role => ({
          name: role.name,
          order: role.order || 0
        })),
        files: [templateData.documentPath],
        merge_fields: templateData.mergeFields || []
      };

      const response = await this.client.template.createEmbeddedDraft(options);

      logger.info('Created HelloSign template', {
        templateId: response.template.template_id,
        title: templateData.title
      });

      return {
        templateId: response.template.template_id,
        editUrl: response.template.edit_url,
        expiresAt: response.template.expires_at
      };
    } catch (error) {
      logger.error('Failed to create HelloSign template', {
        error: error.message,
        title: templateData.title
      });
      throw error;
    }
  }

  /**
   * Get template information
   */
  async getTemplate(templateId) {
    try {
      const response = await this.client.template.get(templateId);

      return {
        templateId: response.template.template_id,
        title: response.template.title,
        message: response.template.message,
        signerRoles: response.template.signer_roles,
        customFields: response.template.custom_fields,
        documents: response.template.documents
      };
    } catch (error) {
      logger.error('Failed to get HelloSign template', {
        error: error.message,
        templateId
      });
      throw error;
    }
  }

  /**
   * List templates
   */
  async listTemplates(pageSize = 20, page = 1) {
    try {
      const response = await this.client.template.list({
        page_size: pageSize,
        page: page
      });

      return {
        templates: response.templates.map(template => ({
          templateId: template.template_id,
          title: template.title,
          isEmbedded: template.is_embedded,
          isCreator: template.is_creator,
          createdAt: template.created_at
        })),
        listInfo: response.list_info
      };
    } catch (error) {
      logger.error('Failed to list HelloSign templates', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update template
   */
  async updateTemplate(templateId, updateData) {
    try {
      const response = await this.client.template.update(templateId, updateData);

      logger.info('Updated HelloSign template', {
        templateId,
        updates: Object.keys(updateData)
      });

      return response.template;
    } catch (error) {
      logger.error('Failed to update HelloSign template', {
        error: error.message,
        templateId
      });
      throw error;
    }
  }

  /**
   * Delete template
   */
  async deleteTemplate(templateId) {
    try {
      await this.client.template.delete(templateId);

      logger.info('Deleted HelloSign template', { templateId });
    } catch (error) {
      logger.error('Failed to delete HelloSign template', {
        error: error.message,
        templateId
      });
      throw error;
    }
  }
}

module.exports = HelloSignService;