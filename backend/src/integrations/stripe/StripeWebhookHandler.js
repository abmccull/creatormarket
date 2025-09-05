const WebhookHandler = require('../shared/WebhookHandler');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * Stripe webhook handler for processing payment and subscription events
 * Handles subscription lifecycle, payment events, and Connect account events
 */
class StripeWebhookHandler extends WebhookHandler {
  constructor() {
    super('Stripe', config.thirdParty.stripe.webhookSecret);
    
    // Register subscription event processors
    this.registerProcessor('customer.subscription.created', this.handleSubscriptionCreated.bind(this));
    this.registerProcessor('customer.subscription.updated', this.handleSubscriptionUpdated.bind(this));
    this.registerProcessor('customer.subscription.deleted', this.handleSubscriptionDeleted.bind(this));
    this.registerProcessor('customer.subscription.trial_will_end', this.handleTrialWillEnd.bind(this));
    
    // Register payment event processors
    this.registerProcessor('invoice.payment_succeeded', this.handleInvoicePaymentSucceeded.bind(this));
    this.registerProcessor('invoice.payment_failed', this.handleInvoicePaymentFailed.bind(this));
    this.registerProcessor('invoice.upcoming', this.handleUpcomingInvoice.bind(this));
    this.registerProcessor('payment_intent.succeeded', this.handlePaymentIntentSucceeded.bind(this));
    this.registerProcessor('payment_intent.payment_failed', this.handlePaymentIntentFailed.bind(this));
    
    // Register customer event processors
    this.registerProcessor('customer.created', this.handleCustomerCreated.bind(this));
    this.registerProcessor('customer.updated', this.handleCustomerUpdated.bind(this));
    this.registerProcessor('customer.deleted', this.handleCustomerDeleted.bind(this));
    
    // Register Connect event processors
    this.registerProcessor('account.updated', this.handleAccountUpdated.bind(this));
    this.registerProcessor('account.application.deauthorized', this.handleAccountDeauthorized.bind(this));
    this.registerProcessor('transfer.created', this.handleTransferCreated.bind(this));
    this.registerProcessor('transfer.failed', this.handleTransferFailed.bind(this));
  }

  /**
   * Extract signature from Stripe webhook
   */
  extractSignature(req) {
    return req.headers['stripe-signature'];
  }

  /**
   * Extract event type from Stripe webhook data
   */
  extractEventType(webhookData) {
    return webhookData.type;
  }

  /**
   * Parse webhook data using Stripe SDK
   */
  parseWebhookData(payload) {
    const StripeService = require('./StripeService');
    const stripeService = new StripeService();
    
    const signature = this.extractSignature(this.currentRequest);
    return stripeService.constructWebhookEvent(payload, signature);
  }

  /**
   * Override webhook processing to use Stripe's verification
   */
  async processWebhook(req, res) {
    this.currentRequest = req; // Store request for signature extraction
    
    try {
      const payload = req.body;
      const signature = this.extractSignature(req);

      // Parse and verify webhook using Stripe SDK
      const webhookEvent = this.parseWebhookData(payload, signature);
      const eventType = webhookEvent.type;

      logger.info(`Processing ${this.serviceName} webhook`, {
        eventType,
        eventId: webhookEvent.id
      });

      // Find and execute processor
      const processor = this.processors.get(eventType);
      if (!processor) {
        logger.warn(`No processor found for ${this.serviceName} event`, { eventType });
        return res.status(200).json({ message: 'Event type not handled' });
      }

      // Process the webhook
      const result = await processor(webhookEvent);

      logger.info(`Successfully processed ${this.serviceName} webhook`, {
        eventType,
        eventId: webhookEvent.id
      });

      return res.status(200).json({ 
        message: 'Webhook processed successfully',
        result 
      });

    } catch (error) {
      logger.error(`Error processing ${this.serviceName} webhook`, {
        error: error.message,
        stack: error.stack,
        ip: req.ip
      });

      return res.status(400).json({ 
        error: 'Webhook signature verification failed' 
      });
    }
  }

  /**
   * Handle subscription created event
   */
  async handleSubscriptionCreated(webhookEvent) {
    const subscription = webhookEvent.data.object;
    
    logger.info('Processing subscription created event', {
      subscriptionId: subscription.id,
      customerId: subscription.customer
    });

    try {
      await this.updateUserSubscriptionStatus(
        subscription.metadata.userId,
        subscription.id,
        'active',
        subscription.metadata.planType
      );

      await this.notifySubscriptionActivated(subscription);

      return { status: 'processed', action: 'subscription_created' };
    } catch (error) {
      logger.error('Error processing subscription created event', {
        error: error.message,
        subscriptionId: subscription.id
      });
      throw error;
    }
  }

  /**
   * Handle subscription updated event
   */
  async handleSubscriptionUpdated(webhookEvent) {
    const subscription = webhookEvent.data.object;
    const previousAttributes = webhookEvent.data.previous_attributes;
    
    logger.info('Processing subscription updated event', {
      subscriptionId: subscription.id,
      status: subscription.status
    });

    try {
      // Check if plan changed
      if (previousAttributes?.items) {
        await this.handlePlanChange(subscription, previousAttributes);
      }

      // Update subscription status
      await this.updateUserSubscriptionStatus(
        subscription.metadata.userId,
        subscription.id,
        subscription.status,
        subscription.metadata.planType
      );

      await this.notifySubscriptionUpdated(subscription, previousAttributes);

      return { status: 'processed', action: 'subscription_updated' };
    } catch (error) {
      logger.error('Error processing subscription updated event', {
        error: error.message,
        subscriptionId: subscription.id
      });
      throw error;
    }
  }

  /**
   * Handle subscription deleted event
   */
  async handleSubscriptionDeleted(webhookEvent) {
    const subscription = webhookEvent.data.object;
    
    logger.info('Processing subscription deleted event', {
      subscriptionId: subscription.id
    });

    try {
      await this.updateUserSubscriptionStatus(
        subscription.metadata.userId,
        subscription.id,
        'cancelled',
        null
      );

      await this.downgradeUserFeatures(subscription.metadata.userId);
      await this.notifySubscriptionCancelled(subscription);

      return { status: 'processed', action: 'subscription_deleted' };
    } catch (error) {
      logger.error('Error processing subscription deleted event', {
        error: error.message,
        subscriptionId: subscription.id
      });
      throw error;
    }
  }

  /**
   * Handle trial will end event
   */
  async handleTrialWillEnd(webhookEvent) {
    const subscription = webhookEvent.data.object;
    
    logger.info('Processing trial will end event', {
      subscriptionId: subscription.id,
      trialEnd: subscription.trial_end
    });

    try {
      await this.notifyTrialEnding(subscription);

      return { status: 'processed', action: 'trial_will_end' };
    } catch (error) {
      logger.error('Error processing trial will end event', {
        error: error.message,
        subscriptionId: subscription.id
      });
      throw error;
    }
  }

  /**
   * Handle invoice payment succeeded event
   */
  async handleInvoicePaymentSucceeded(webhookEvent) {
    const invoice = webhookEvent.data.object;
    
    logger.info('Processing invoice payment succeeded event', {
      invoiceId: invoice.id,
      subscriptionId: invoice.subscription
    });

    try {
      if (invoice.subscription) {
        await this.updateSubscriptionPaymentStatus(invoice.subscription, 'paid');
      }

      await this.recordPaymentSuccess(invoice);
      await this.notifyPaymentSucceeded(invoice);

      return { status: 'processed', action: 'invoice_payment_succeeded' };
    } catch (error) {
      logger.error('Error processing invoice payment succeeded event', {
        error: error.message,
        invoiceId: invoice.id
      });
      throw error;
    }
  }

  /**
   * Handle invoice payment failed event
   */
  async handleInvoicePaymentFailed(webhookEvent) {
    const invoice = webhookEvent.data.object;
    
    logger.info('Processing invoice payment failed event', {
      invoiceId: invoice.id,
      subscriptionId: invoice.subscription
    });

    try {
      if (invoice.subscription) {
        await this.updateSubscriptionPaymentStatus(invoice.subscription, 'failed');
      }

      await this.recordPaymentFailure(invoice);
      await this.notifyPaymentFailed(invoice);
      await this.handlePaymentRetry(invoice);

      return { status: 'processed', action: 'invoice_payment_failed' };
    } catch (error) {
      logger.error('Error processing invoice payment failed event', {
        error: error.message,
        invoiceId: invoice.id
      });
      throw error;
    }
  }

  /**
   * Handle upcoming invoice event
   */
  async handleUpcomingInvoice(webhookEvent) {
    const invoice = webhookEvent.data.object;
    
    logger.info('Processing upcoming invoice event', {
      subscriptionId: invoice.subscription,
      amount: invoice.amount_due
    });

    try {
      await this.notifyUpcomingPayment(invoice);

      return { status: 'processed', action: 'upcoming_invoice' };
    } catch (error) {
      logger.error('Error processing upcoming invoice event', {
        error: error.message,
        subscriptionId: invoice.subscription
      });
      throw error;
    }
  }

  /**
   * Handle payment intent succeeded event
   */
  async handlePaymentIntentSucceeded(webhookEvent) {
    const paymentIntent = webhookEvent.data.object;
    
    logger.info('Processing payment intent succeeded event', {
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount
    });

    try {
      await this.recordOneTimePayment(paymentIntent);
      await this.processPaymentPurpose(paymentIntent);
      await this.notifyOneTimePaymentSucceeded(paymentIntent);

      return { status: 'processed', action: 'payment_intent_succeeded' };
    } catch (error) {
      logger.error('Error processing payment intent succeeded event', {
        error: error.message,
        paymentIntentId: paymentIntent.id
      });
      throw error;
    }
  }

  /**
   * Handle payment intent failed event
   */
  async handlePaymentIntentFailed(webhookEvent) {
    const paymentIntent = webhookEvent.data.object;
    
    logger.info('Processing payment intent failed event', {
      paymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount
    });

    try {
      await this.recordPaymentIntentFailure(paymentIntent);
      await this.notifyOneTimePaymentFailed(paymentIntent);

      return { status: 'processed', action: 'payment_intent_failed' };
    } catch (error) {
      logger.error('Error processing payment intent failed event', {
        error: error.message,
        paymentIntentId: paymentIntent.id
      });
      throw error;
    }
  }

  /**
   * Handle customer created event
   */
  async handleCustomerCreated(webhookEvent) {
    const customer = webhookEvent.data.object;
    
    logger.info('Processing customer created event', {
      customerId: customer.id,
      email: customer.email
    });

    try {
      if (customer.metadata.userId) {
        await this.updateUserStripeCustomerId(customer.metadata.userId, customer.id);
      }

      return { status: 'processed', action: 'customer_created' };
    } catch (error) {
      logger.error('Error processing customer created event', {
        error: error.message,
        customerId: customer.id
      });
      throw error;
    }
  }

  /**
   * Handle customer updated event
   */
  async handleCustomerUpdated(webhookEvent) {
    const customer = webhookEvent.data.object;
    
    logger.info('Processing customer updated event', {
      customerId: customer.id
    });

    try {
      if (customer.metadata.userId) {
        await this.syncCustomerData(customer.metadata.userId, customer);
      }

      return { status: 'processed', action: 'customer_updated' };
    } catch (error) {
      logger.error('Error processing customer updated event', {
        error: error.message,
        customerId: customer.id
      });
      throw error;
    }
  }

  /**
   * Handle customer deleted event
   */
  async handleCustomerDeleted(webhookEvent) {
    const customer = webhookEvent.data.object;
    
    logger.info('Processing customer deleted event', {
      customerId: customer.id
    });

    try {
      if (customer.metadata.userId) {
        await this.removeUserStripeCustomerId(customer.metadata.userId);
      }

      return { status: 'processed', action: 'customer_deleted' };
    } catch (error) {
      logger.error('Error processing customer deleted event', {
        error: error.message,
        customerId: customer.id
      });
      throw error;
    }
  }

  /**
   * Handle Connect account updated event
   */
  async handleAccountUpdated(webhookEvent) {
    const account = webhookEvent.data.object;
    
    logger.info('Processing account updated event', {
      accountId: account.id,
      payoutsEnabled: account.payouts_enabled,
      chargesEnabled: account.charges_enabled
    });

    try {
      if (account.metadata.userId) {
        await this.updateConnectAccountStatus(account.metadata.userId, account);
      }

      return { status: 'processed', action: 'account_updated' };
    } catch (error) {
      logger.error('Error processing account updated event', {
        error: error.message,
        accountId: account.id
      });
      throw error;
    }
  }

  /**
   * Handle Connect account deauthorized event
   */
  async handleAccountDeauthorized(webhookEvent) {
    const account = webhookEvent.data.object;
    
    logger.info('Processing account deauthorized event', {
      accountId: account.id
    });

    try {
      if (account.metadata.userId) {
        await this.removeConnectAccount(account.metadata.userId);
      }

      return { status: 'processed', action: 'account_deauthorized' };
    } catch (error) {
      logger.error('Error processing account deauthorized event', {
        error: error.message,
        accountId: account.id
      });
      throw error;
    }
  }

  /**
   * Handle transfer created event
   */
  async handleTransferCreated(webhookEvent) {
    const transfer = webhookEvent.data.object;
    
    logger.info('Processing transfer created event', {
      transferId: transfer.id,
      amount: transfer.amount,
      destination: transfer.destination
    });

    try {
      await this.recordTransfer(transfer);
      await this.notifyTransferCompleted(transfer);

      return { status: 'processed', action: 'transfer_created' };
    } catch (error) {
      logger.error('Error processing transfer created event', {
        error: error.message,
        transferId: transfer.id
      });
      throw error;
    }
  }

  /**
   * Handle transfer failed event
   */
  async handleTransferFailed(webhookEvent) {
    const transfer = webhookEvent.data.object;
    
    logger.info('Processing transfer failed event', {
      transferId: transfer.id,
      failureCode: transfer.failure_code,
      failureMessage: transfer.failure_message
    });

    try {
      await this.recordTransferFailure(transfer);
      await this.notifyTransferFailed(transfer);

      return { status: 'processed', action: 'transfer_failed' };
    } catch (error) {
      logger.error('Error processing transfer failed event', {
        error: error.message,
        transferId: transfer.id
      });
      throw error;
    }
  }

  /**
   * Database update methods (placeholder implementations)
   */
  async updateUserSubscriptionStatus(userId, subscriptionId, status, planType) {
    logger.info('Updating user subscription status', {
      userId, subscriptionId, status, planType
    });
    // TODO: Implement database update
  }

  async updateSubscriptionPaymentStatus(subscriptionId, status) {
    logger.info('Updating subscription payment status', {
      subscriptionId, status
    });
    // TODO: Implement database update
  }

  async updateUserStripeCustomerId(userId, customerId) {
    logger.info('Updating user Stripe customer ID', {
      userId, customerId
    });
    // TODO: Implement database update
  }

  async updateConnectAccountStatus(userId, account) {
    logger.info('Updating Connect account status', {
      userId, accountId: account.id, payoutsEnabled: account.payouts_enabled
    });
    // TODO: Implement database update
  }

  /**
   * Business logic methods (placeholder implementations)
   */
  async handlePlanChange(subscription, previousAttributes) {
    logger.info('Handling plan change', {
      subscriptionId: subscription.id,
      newPlan: subscription.metadata.planType
    });
    // TODO: Implement plan change logic
  }

  async downgradeUserFeatures(userId) {
    logger.info('Downgrading user features', { userId });
    // TODO: Implement feature downgrade
  }

  async processPaymentPurpose(paymentIntent) {
    const purpose = paymentIntent.metadata.purpose;
    logger.info('Processing payment purpose', {
      paymentIntentId: paymentIntent.id,
      purpose
    });
    // TODO: Implement purpose-specific logic
  }

  async handlePaymentRetry(invoice) {
    logger.info('Handling payment retry', {
      invoiceId: invoice.id,
      attemptCount: invoice.attempt_count
    });
    // TODO: Implement retry logic
  }

  /**
   * Notification methods (placeholder implementations)
   */
  async notifySubscriptionActivated(subscription) {
    logger.info('Notifying subscription activated', {
      subscriptionId: subscription.id
    });
    // TODO: Implement notification
  }

  async notifySubscriptionUpdated(subscription, previousAttributes) {
    logger.info('Notifying subscription updated', {
      subscriptionId: subscription.id
    });
    // TODO: Implement notification
  }

  async notifySubscriptionCancelled(subscription) {
    logger.info('Notifying subscription cancelled', {
      subscriptionId: subscription.id
    });
    // TODO: Implement notification
  }

  async notifyTrialEnding(subscription) {
    logger.info('Notifying trial ending', {
      subscriptionId: subscription.id
    });
    // TODO: Implement notification
  }

  async notifyPaymentSucceeded(invoice) {
    logger.info('Notifying payment succeeded', {
      invoiceId: invoice.id
    });
    // TODO: Implement notification
  }

  async notifyPaymentFailed(invoice) {
    logger.info('Notifying payment failed', {
      invoiceId: invoice.id
    });
    // TODO: Implement notification
  }

  async notifyUpcomingPayment(invoice) {
    logger.info('Notifying upcoming payment', {
      subscriptionId: invoice.subscription
    });
    // TODO: Implement notification
  }

  async notifyOneTimePaymentSucceeded(paymentIntent) {
    logger.info('Notifying one-time payment succeeded', {
      paymentIntentId: paymentIntent.id
    });
    // TODO: Implement notification
  }

  async notifyOneTimePaymentFailed(paymentIntent) {
    logger.info('Notifying one-time payment failed', {
      paymentIntentId: paymentIntent.id
    });
    // TODO: Implement notification
  }

  async notifyTransferCompleted(transfer) {
    logger.info('Notifying transfer completed', {
      transferId: transfer.id
    });
    // TODO: Implement notification
  }

  async notifyTransferFailed(transfer) {
    logger.info('Notifying transfer failed', {
      transferId: transfer.id
    });
    // TODO: Implement notification
  }

  /**
   * Record keeping methods (placeholder implementations)
   */
  async recordPaymentSuccess(invoice) {
    logger.info('Recording payment success', {
      invoiceId: invoice.id
    });
    // TODO: Implement database record
  }

  async recordPaymentFailure(invoice) {
    logger.info('Recording payment failure', {
      invoiceId: invoice.id
    });
    // TODO: Implement database record
  }

  async recordOneTimePayment(paymentIntent) {
    logger.info('Recording one-time payment', {
      paymentIntentId: paymentIntent.id
    });
    // TODO: Implement database record
  }

  async recordPaymentIntentFailure(paymentIntent) {
    logger.info('Recording payment intent failure', {
      paymentIntentId: paymentIntent.id
    });
    // TODO: Implement database record
  }

  async recordTransfer(transfer) {
    logger.info('Recording transfer', {
      transferId: transfer.id
    });
    // TODO: Implement database record
  }

  async recordTransferFailure(transfer) {
    logger.info('Recording transfer failure', {
      transferId: transfer.id
    });
    // TODO: Implement database record
  }

  async syncCustomerData(userId, customer) {
    logger.info('Syncing customer data', {
      userId, customerId: customer.id
    });
    // TODO: Implement data sync
  }

  async removeUserStripeCustomerId(userId) {
    logger.info('Removing user Stripe customer ID', { userId });
    // TODO: Implement database update
  }

  async removeConnectAccount(userId) {
    logger.info('Removing Connect account', { userId });
    // TODO: Implement database update
  }
}

module.exports = StripeWebhookHandler;