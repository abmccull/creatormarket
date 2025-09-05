const stripe = require('stripe');
const BaseIntegration = require('../shared/BaseIntegration');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * Enhanced Stripe integration service for subscription management and payments
 * Handles Pro/Enterprise tiers, payment processing, and invoice generation
 */
class StripeService extends BaseIntegration {
  constructor() {
    super(config.thirdParty.stripe, 'Stripe');
    
    this.stripeClient = stripe(this.config.secretKey);
    this.publishableKey = this.config.publishableKey;
  }

  /**
   * Create customer in Stripe
   */
  async createCustomer(customerData) {
    try {
      const customer = await this.stripeClient.customers.create({
        email: customerData.email,
        name: customerData.name,
        phone: customerData.phone,
        address: customerData.address,
        metadata: {
          userId: customerData.userId,
          userType: customerData.userType, // 'creator' or 'brand'
          source: 'creator_marketplace'
        }
      });

      logger.info('Created Stripe customer', {
        customerId: customer.id,
        userId: customerData.userId
      });

      return {
        customerId: customer.id,
        email: customer.email,
        name: customer.name,
        created: customer.created
      };
    } catch (error) {
      logger.error('Failed to create Stripe customer', {
        error: error.message,
        userId: customerData.userId
      });
      throw error;
    }
  }

  /**
   * Update customer information
   */
  async updateCustomer(customerId, updateData) {
    try {
      const customer = await this.stripeClient.customers.update(customerId, updateData);

      logger.info('Updated Stripe customer', { customerId });

      return customer;
    } catch (error) {
      logger.error('Failed to update Stripe customer', {
        error: error.message,
        customerId
      });
      throw error;
    }
  }

  /**
   * Create subscription for Pro/Enterprise tiers
   */
  async createSubscription(subscriptionData) {
    try {
      const subscription = await this.stripeClient.subscriptions.create({
        customer: subscriptionData.customerId,
        items: [{
          price: subscriptionData.priceId,
          quantity: subscriptionData.quantity || 1
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
        metadata: {
          userId: subscriptionData.userId,
          planType: subscriptionData.planType, // 'pro' or 'enterprise'
          source: 'creator_marketplace'
        },
        trial_period_days: subscriptionData.trialDays || null
      });

      logger.info('Created Stripe subscription', {
        subscriptionId: subscription.id,
        customerId: subscriptionData.customerId,
        planType: subscriptionData.planType
      });

      return {
        subscriptionId: subscription.id,
        clientSecret: subscription.latest_invoice.payment_intent.client_secret,
        status: subscription.status,
        currentPeriodEnd: subscription.current_period_end,
        trialEnd: subscription.trial_end
      };
    } catch (error) {
      logger.error('Failed to create Stripe subscription', {
        error: error.message,
        customerId: subscriptionData.customerId
      });
      throw error;
    }
  }

  /**
   * Update subscription (upgrade/downgrade)
   */
  async updateSubscription(subscriptionId, updateData) {
    try {
      const subscription = await this.stripeClient.subscriptions.retrieve(subscriptionId);
      
      const updatedSubscription = await this.stripeClient.subscriptions.update(subscriptionId, {
        items: [{
          id: subscription.items.data[0].id,
          price: updateData.newPriceId,
          quantity: updateData.quantity || 1
        }],
        proration_behavior: updateData.prorationBehavior || 'create_prorations',
        metadata: {
          ...subscription.metadata,
          planType: updateData.planType,
          previousPlanType: subscription.metadata.planType
        }
      });

      logger.info('Updated Stripe subscription', {
        subscriptionId,
        newPlanType: updateData.planType,
        previousPlanType: subscription.metadata.planType
      });

      return {
        subscriptionId: updatedSubscription.id,
        status: updatedSubscription.status,
        currentPeriodEnd: updatedSubscription.current_period_end,
        planType: updateData.planType
      };
    } catch (error) {
      logger.error('Failed to update Stripe subscription', {
        error: error.message,
        subscriptionId
      });
      throw error;
    }
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId, options = {}) {
    try {
      const subscription = await this.stripeClient.subscriptions.update(subscriptionId, {
        cancel_at_period_end: options.cancelAtPeriodEnd !== false,
        cancellation_details: {
          comment: options.reason,
          feedback: options.feedback
        }
      });

      if (options.cancelImmediately) {
        await this.stripeClient.subscriptions.cancel(subscriptionId);
      }

      logger.info('Cancelled Stripe subscription', {
        subscriptionId,
        cancelAtPeriodEnd: options.cancelAtPeriodEnd !== false,
        cancelImmediately: options.cancelImmediately
      });

      return {
        subscriptionId: subscription.id,
        status: subscription.status,
        cancelAt: subscription.cancel_at,
        canceledAt: subscription.canceled_at
      };
    } catch (error) {
      logger.error('Failed to cancel Stripe subscription', {
        error: error.message,
        subscriptionId
      });
      throw error;
    }
  }

  /**
   * Process one-time payment
   */
  async processPayment(paymentData) {
    try {
      const paymentIntent = await this.stripeClient.paymentIntents.create({
        amount: Math.round(paymentData.amount * 100), // Convert to cents
        currency: paymentData.currency || 'usd',
        customer: paymentData.customerId,
        payment_method: paymentData.paymentMethodId,
        confirmation_method: 'manual',
        confirm: true,
        return_url: paymentData.returnUrl,
        metadata: {
          userId: paymentData.userId,
          agreementId: paymentData.agreementId,
          purpose: paymentData.purpose, // 'marketplace_fee', 'equity_investment', etc.
          source: 'creator_marketplace'
        }
      });

      logger.info('Processed Stripe payment', {
        paymentIntentId: paymentIntent.id,
        amount: paymentData.amount,
        purpose: paymentData.purpose
      });

      return {
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        clientSecret: paymentIntent.client_secret,
        amount: paymentIntent.amount / 100
      };
    } catch (error) {
      logger.error('Failed to process Stripe payment', {
        error: error.message,
        amount: paymentData.amount
      });
      throw error;
    }
  }

  /**
   * Create invoice for custom charges
   */
  async createInvoice(invoiceData) {
    try {
      // Create invoice items first
      const invoiceItems = [];
      for (const item of invoiceData.items) {
        const invoiceItem = await this.stripeClient.invoiceItems.create({
          customer: invoiceData.customerId,
          amount: Math.round(item.amount * 100),
          currency: item.currency || 'usd',
          description: item.description,
          metadata: {
            agreementId: invoiceData.agreementId,
            itemType: item.type
          }
        });
        invoiceItems.push(invoiceItem);
      }

      // Create the invoice
      const invoice = await this.stripeClient.invoices.create({
        customer: invoiceData.customerId,
        description: invoiceData.description,
        due_date: invoiceData.dueDate ? Math.floor(new Date(invoiceData.dueDate).getTime() / 1000) : null,
        auto_advance: invoiceData.autoAdvance !== false,
        metadata: {
          agreementId: invoiceData.agreementId,
          source: 'creator_marketplace'
        }
      });

      // Send the invoice if requested
      if (invoiceData.sendInvoice !== false) {
        await this.stripeClient.invoices.sendInvoice(invoice.id);
      }

      logger.info('Created Stripe invoice', {
        invoiceId: invoice.id,
        customerId: invoiceData.customerId,
        amount: invoice.amount_due / 100
      });

      return {
        invoiceId: invoice.id,
        invoiceNumber: invoice.number,
        status: invoice.status,
        amountDue: invoice.amount_due / 100,
        dueDate: invoice.due_date,
        hostedInvoiceUrl: invoice.hosted_invoice_url
      };
    } catch (error) {
      logger.error('Failed to create Stripe invoice', {
        error: error.message,
        customerId: invoiceData.customerId
      });
      throw error;
    }
  }

  /**
   * Set up payment method for customer
   */
  async setupPaymentMethod(customerId, paymentMethodId) {
    try {
      // Attach payment method to customer
      await this.stripeClient.paymentMethods.attach(paymentMethodId, {
        customer: customerId
      });

      // Set as default payment method
      await this.stripeClient.customers.update(customerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId
        }
      });

      logger.info('Set up payment method for customer', {
        customerId,
        paymentMethodId
      });

      return { success: true };
    } catch (error) {
      logger.error('Failed to set up payment method', {
        error: error.message,
        customerId,
        paymentMethodId
      });
      throw error;
    }
  }

  /**
   * Create setup intent for payment method collection
   */
  async createSetupIntent(customerId, metadata = {}) {
    try {
      const setupIntent = await this.stripeClient.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
        usage: 'off_session',
        metadata: {
          source: 'creator_marketplace',
          ...metadata
        }
      });

      logger.info('Created setup intent', {
        setupIntentId: setupIntent.id,
        customerId
      });

      return {
        setupIntentId: setupIntent.id,
        clientSecret: setupIntent.client_secret,
        status: setupIntent.status
      };
    } catch (error) {
      logger.error('Failed to create setup intent', {
        error: error.message,
        customerId
      });
      throw error;
    }
  }

  /**
   * Get customer's payment methods
   */
  async getPaymentMethods(customerId, type = 'card') {
    try {
      const paymentMethods = await this.stripeClient.paymentMethods.list({
        customer: customerId,
        type
      });

      return paymentMethods.data.map(pm => ({
        id: pm.id,
        type: pm.type,
        card: pm.card ? {
          brand: pm.card.brand,
          last4: pm.card.last4,
          expMonth: pm.card.exp_month,
          expYear: pm.card.exp_year
        } : null,
        created: pm.created
      }));
    } catch (error) {
      logger.error('Failed to get payment methods', {
        error: error.message,
        customerId
      });
      throw error;
    }
  }

  /**
   * Get subscription details
   */
  async getSubscription(subscriptionId) {
    try {
      const subscription = await this.stripeClient.subscriptions.retrieve(subscriptionId, {
        expand: ['latest_invoice', 'customer']
      });

      return {
        subscriptionId: subscription.id,
        status: subscription.status,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        trialEnd: subscription.trial_end,
        planType: subscription.metadata.planType,
        customer: {
          id: subscription.customer.id,
          email: subscription.customer.email,
          name: subscription.customer.name
        },
        latestInvoice: subscription.latest_invoice ? {
          id: subscription.latest_invoice.id,
          status: subscription.latest_invoice.status,
          amountDue: subscription.latest_invoice.amount_due / 100
        } : null
      };
    } catch (error) {
      logger.error('Failed to get subscription details', {
        error: error.message,
        subscriptionId
      });
      throw error;
    }
  }

  /**
   * Get customer's invoices
   */
  async getCustomerInvoices(customerId, limit = 10) {
    try {
      const invoices = await this.stripeClient.invoices.list({
        customer: customerId,
        limit
      });

      return invoices.data.map(invoice => ({
        invoiceId: invoice.id,
        invoiceNumber: invoice.number,
        status: invoice.status,
        amountDue: invoice.amount_due / 100,
        amountPaid: invoice.amount_paid / 100,
        created: invoice.created,
        dueDate: invoice.due_date,
        hostedInvoiceUrl: invoice.hosted_invoice_url,
        invoicePdf: invoice.invoice_pdf
      }));
    } catch (error) {
      logger.error('Failed to get customer invoices', {
        error: error.message,
        customerId
      });
      throw error;
    }
  }

  /**
   * Create Stripe Connect account for creators/brands
   */
  async createConnectAccount(accountData) {
    try {
      const account = await this.stripeClient.accounts.create({
        type: 'express',
        country: accountData.country || 'US',
        email: accountData.email,
        business_type: accountData.businessType || 'individual',
        individual: accountData.individual,
        business_profile: {
          name: accountData.businessName,
          url: accountData.businessUrl,
          support_email: accountData.email
        },
        metadata: {
          userId: accountData.userId,
          userType: accountData.userType,
          source: 'creator_marketplace'
        }
      });

      logger.info('Created Stripe Connect account', {
        accountId: account.id,
        userId: accountData.userId
      });

      return {
        accountId: account.id,
        type: account.type,
        created: account.created
      };
    } catch (error) {
      logger.error('Failed to create Stripe Connect account', {
        error: error.message,
        userId: accountData.userId
      });
      throw error;
    }
  }

  /**
   * Create account onboarding link
   */
  async createAccountLink(accountId, returnUrl, refreshUrl) {
    try {
      const accountLink = await this.stripeClient.accountLinks.create({
        account: accountId,
        refresh_url: refreshUrl,
        return_url: returnUrl,
        type: 'account_onboarding'
      });

      logger.info('Created account onboarding link', { accountId });

      return {
        url: accountLink.url,
        created: accountLink.created,
        expiresAt: accountLink.expires_at
      };
    } catch (error) {
      logger.error('Failed to create account link', {
        error: error.message,
        accountId
      });
      throw error;
    }
  }

  /**
   * Create transfer to connected account
   */
  async createTransfer(transferData) {
    try {
      const transfer = await this.stripeClient.transfers.create({
        amount: Math.round(transferData.amount * 100),
        currency: transferData.currency || 'usd',
        destination: transferData.destinationAccountId,
        transfer_group: transferData.transferGroup,
        metadata: {
          agreementId: transferData.agreementId,
          purpose: transferData.purpose,
          source: 'creator_marketplace'
        }
      });

      logger.info('Created Stripe transfer', {
        transferId: transfer.id,
        amount: transferData.amount,
        destinationAccountId: transferData.destinationAccountId
      });

      return {
        transferId: transfer.id,
        amount: transfer.amount / 100,
        created: transfer.created,
        status: 'succeeded'
      };
    } catch (error) {
      logger.error('Failed to create Stripe transfer', {
        error: error.message,
        amount: transferData.amount
      });
      throw error;
    }
  }

  /**
   * Get publishable key for frontend
   */
  getPublishableKey() {
    return this.publishableKey;
  }

  /**
   * Construct webhook event
   */
  constructWebhookEvent(payload, signature) {
    try {
      return this.stripeClient.webhooks.constructEvent(
        payload,
        signature,
        this.config.webhookSecret
      );
    } catch (error) {
      logger.error('Failed to construct webhook event', {
        error: error.message
      });
      throw error;
    }
  }
}

module.exports = StripeService;