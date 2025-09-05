const docusign = require('docusign-esign');
const BaseIntegration = require('../shared/BaseIntegration');
const OAuthHandler = require('../shared/OAuthHandler');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * DocuSign integration service for SAFE agreement management
 * Handles OAuth, templates, envelopes, and signature workflows
 */
class DocuSignService extends BaseIntegration {
  constructor() {
    super(config.thirdParty.docusign, 'DocuSign');
    
    this.apiClient = new docusign.ApiClient();
    this.apiClient.setBasePath(this.config.basePath);
    
    this.oauthHandler = new DocuSignOAuthHandler(this.config);
    
    // Initialize DocuSign APIs
    this.envelopesApi = new docusign.EnvelopesApi(this.apiClient);
    this.templatesApi = new docusign.TemplatesApi(this.apiClient);
    this.accountsApi = new docusign.AccountsApi(this.apiClient);
  }

  /**
   * Initialize OAuth flow for user
   */
  async initializeOAuth(userId, scopes = ['signature', 'impersonation']) {
    return this.oauthHandler.generateAuthUrl(userId, { scope: scopes.join(' ') });
  }

  /**
   * Complete OAuth flow and store tokens
   */
  async completeOAuth(code, state, userId) {
    const tokenData = await this.oauthHandler.exchangeCodeForToken(code, state, userId);
    
    // Set access token for API client
    this.apiClient.addDefaultHeader('Authorization', `Bearer ${tokenData.accessToken}`);
    
    // Get user info to validate account access
    const userInfo = await this.getUserInfo(tokenData.accessToken);
    
    return {
      tokenData,
      userInfo,
      accountId: userInfo.accounts[0]?.accountId
    };
  }

  /**
   * Get user information from DocuSign
   */
  async getUserInfo(accessToken) {
    try {
      const response = await this.makeRequest({
        method: 'GET',
        url: `${this.config.basePath.replace('/restapi', '')}/oauth/userinfo`,
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      return response;
    } catch (error) {
      logger.error('Failed to get DocuSign user info', { error: error.message });
      throw error;
    }
  }

  /**
   * Create SAFE agreement template
   */
  async createSAFETemplate(templateData) {
    try {
      const template = this.buildSAFETemplate(templateData);
      
      const result = await this.templatesApi.createTemplate(
        this.config.accountId,
        { envelopeTemplate: template }
      );

      logger.info('Created SAFE agreement template', {
        templateId: result.templateId,
        templateName: templateData.name
      });

      return result;
    } catch (error) {
      logger.error('Failed to create SAFE template', {
        error: error.message,
        templateName: templateData.name
      });
      throw error;
    }
  }

  /**
   * Build SAFE agreement template structure
   */
  buildSAFETemplate(templateData) {
    return {
      description: templateData.description || 'SAFE Agreement Template',
      name: templateData.name,
      shared: 'false',
      documents: [{
        documentBase64: templateData.documentBase64,
        documentId: '1',
        fileExtension: 'pdf',
        name: 'SAFE Agreement'
      }],
      recipients: {
        signers: [
          {
            email: '',
            name: '',
            recipientId: '1',
            routingOrder: '1',
            roleName: 'Creator',
            tabs: {
              signHereTabs: [
                {
                  documentId: '1',
                  pageNumber: templateData.creatorSignPage || '1',
                  xPosition: templateData.creatorSignX || '100',
                  yPosition: templateData.creatorSignY || '100'
                }
              ],
              dateSignedTabs: [
                {
                  documentId: '1',
                  pageNumber: templateData.creatorSignPage || '1',
                  xPosition: templateData.creatorDateX || '300',
                  yPosition: templateData.creatorDateY || '100'
                }
              ]
            }
          },
          {
            email: '',
            name: '',
            recipientId: '2',
            routingOrder: '2',
            roleName: 'Brand',
            tabs: {
              signHereTabs: [
                {
                  documentId: '1',
                  pageNumber: templateData.brandSignPage || '1',
                  xPosition: templateData.brandSignX || '100',
                  yPosition: templateData.brandSignY || '200'
                }
              ],
              dateSignedTabs: [
                {
                  documentId: '1',
                  pageNumber: templateData.brandSignPage || '1',
                  xPosition: templateData.brandDateX || '300',
                  yPosition: templateData.brandDateY || '200'
                }
              ]
            }
          }
        ]
      }
    };
  }

  /**
   * Create envelope from template for SAFE agreement
   */
  async createSAFEEnvelope(agreementData) {
    try {
      const envelope = this.buildSAFEEnvelope(agreementData);
      
      const result = await this.envelopesApi.createEnvelope(
        this.config.accountId,
        { envelopeDefinition: envelope }
      );

      logger.info('Created SAFE agreement envelope', {
        envelopeId: result.envelopeId,
        agreementId: agreementData.agreementId
      });

      return result;
    } catch (error) {
      logger.error('Failed to create SAFE envelope', {
        error: error.message,
        agreementId: agreementData.agreementId
      });
      throw error;
    }
  }

  /**
   * Build SAFE agreement envelope from template
   */
  buildSAFEEnvelope(agreementData) {
    return {
      templateId: agreementData.templateId,
      templateRoles: [
        {
          email: agreementData.creator.email,
          name: agreementData.creator.name,
          roleName: 'Creator',
          tabs: {
            textTabs: this.buildCreatorTabs(agreementData)
          }
        },
        {
          email: agreementData.brand.email,
          name: agreementData.brand.name,
          roleName: 'Brand',
          tabs: {
            textTabs: this.buildBrandTabs(agreementData)
          }
        }
      ],
      status: 'sent',
      emailSubject: `SAFE Agreement - ${agreementData.title}`,
      emailBlurb: 'Please review and sign the SAFE agreement.'
    };
  }

  /**
   * Build creator-specific tabs for SAFE agreement
   */
  buildCreatorTabs(agreementData) {
    return [
      {
        tabLabel: 'creator_name',
        value: agreementData.creator.name,
        locked: 'true'
      },
      {
        tabLabel: 'creator_address',
        value: agreementData.creator.address,
        locked: 'true'
      },
      {
        tabLabel: 'equity_percentage',
        value: agreementData.terms.equityPercentage.toString(),
        locked: 'true'
      },
      {
        tabLabel: 'vesting_period',
        value: agreementData.terms.vestingPeriod.toString(),
        locked: 'true'
      }
    ];
  }

  /**
   * Build brand-specific tabs for SAFE agreement
   */
  buildBrandTabs(agreementData) {
    return [
      {
        tabLabel: 'company_name',
        value: agreementData.brand.companyName,
        locked: 'true'
      },
      {
        tabLabel: 'company_address',
        value: agreementData.brand.address,
        locked: 'true'
      },
      {
        tabLabel: 'investment_amount',
        value: agreementData.terms.investmentAmount.toString(),
        locked: 'true'
      },
      {
        tabLabel: 'valuation_cap',
        value: agreementData.terms.valuationCap.toString(),
        locked: 'true'
      }
    ];
  }

  /**
   * Get envelope status and signing information
   */
  async getEnvelopeStatus(envelopeId) {
    try {
      const envelope = await this.envelopesApi.getEnvelope(
        this.config.accountId,
        envelopeId
      );

      const recipients = await this.envelopesApi.listRecipients(
        this.config.accountId,
        envelopeId
      );

      return {
        status: envelope.status,
        sentDateTime: envelope.sentDateTime,
        completedDateTime: envelope.completedDateTime,
        recipients: recipients.signers.map(signer => ({
          name: signer.name,
          email: signer.email,
          status: signer.status,
          signedDateTime: signer.signedDateTime
        }))
      };
    } catch (error) {
      logger.error('Failed to get envelope status', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Download completed SAFE agreement
   */
  async downloadCompletedDocument(envelopeId) {
    try {
      const documents = await this.envelopesApi.getDocument(
        this.config.accountId,
        envelopeId,
        'combined'
      );

      return documents;
    } catch (error) {
      logger.error('Failed to download completed document', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Send reminder to pending signers
   */
  async sendSigningReminder(envelopeId) {
    try {
      await this.envelopesApi.updateRecipientsStatus(
        this.config.accountId,
        envelopeId,
        {
          signers: [{
            recipientId: '1',
            status: 'sent'
          }]
        }
      );

      logger.info('Sent signing reminder', { envelopeId });
    } catch (error) {
      logger.error('Failed to send signing reminder', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }

  /**
   * Void an envelope
   */
  async voidEnvelope(envelopeId, reason = 'Agreement cancelled') {
    try {
      await this.envelopesApi.update(
        this.config.accountId,
        envelopeId,
        {
          status: 'voided',
          voidedReason: reason
        }
      );

      logger.info('Voided envelope', { envelopeId, reason });
    } catch (error) {
      logger.error('Failed to void envelope', {
        error: error.message,
        envelopeId
      });
      throw error;
    }
  }
}

/**
 * DocuSign OAuth handler
 */
class DocuSignOAuthHandler extends OAuthHandler {
  constructor(config) {
    super({
      ...config,
      scopes: ['signature', 'impersonation']
    }, 'DocuSign');
  }

  getAuthBaseUrl() {
    return 'https://account-d.docusign.com/oauth/auth';
  }

  async requestAccessToken(code) {
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      code,
      redirect_uri: this.redirectUri
    });

    const response = await this.makeRequest({
      method: 'POST',
      url: 'https://account-d.docusign.com/oauth/token',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: params.toString()
    });

    return response;
  }

  async requestTokenRefresh(refreshToken) {
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: this.clientId,
      client_secret: this.clientSecret
    });

    const response = await this.makeRequest({
      method: 'POST',
      url: 'https://account-d.docusign.com/oauth/token',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: params.toString()
    });

    return response;
  }

  async requestTokenRevocation(token) {
    const params = new URLSearchParams({
      token
    });

    await this.makeRequest({
      method: 'POST',
      url: 'https://account-d.docusign.com/oauth/revoke',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`
      },
      data: params.toString()
    });
  }
}

module.exports = DocuSignService;