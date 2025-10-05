const Subscription = require('../models/Subscription');
const Auth = require('../models/Auth');

// Initialize Stripe only if secret key is available
let stripe = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
}

class SubscriptionController {
  // Frontend compatibility: Get simplified subscription status by user
  static async getSubscriptionStatus(req, res) {
    try {
      const { userId } = req.params;
      const subscription = await Subscription.findOne({ userId });

      if (!subscription) {
        return res.status(200).json({
          planId: null,
          status: 'no_subscription',
          cancelAtPeriodEnd: false,
          currentPeriodEnd: null
        });
      }

      return res.status(200).json({
        planId: subscription.planId || null,
        status: subscription.status || 'inactive',
        cancelAtPeriodEnd: !!subscription.cancelAtPeriodEnd,
        currentPeriodEnd: subscription.currentPeriodEnd || null
      });
    } catch (error) {
      console.error('Get subscription status error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  // Frontend compatibility: Create Stripe Checkout session
  static async createCheckoutSession(req, res) {
    try {
      if (!stripe) {
        return res.status(400).json({ error: 'Stripe not configured' });
      }

      const { planId, successUrl, cancelUrl, userId } = req.body;
      if (!planId || !userId) {
        return res.status(400).json({ error: 'Missing planId or userId' });
      }

      // Map planId to Stripe Price ID via env vars
      const planToPrice = {
        free_trial: process.env.STRIPE_PRICE_FREE_TRIAL,
        starter: process.env.STRIPE_PRICE_STARTER,
        pro: process.env.STRIPE_PRICE_PRO
      };
      const priceId = planToPrice[planId];
      if (!priceId) {
        return res.status(400).json({ error: `Price ID not configured for plan ${planId}` });
      }

      // Ensure user exists and has stripe customer id
      let user = await Auth.findById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (!user.stripeCustomerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          metadata: { userId: String(user._id) }
        });
        user.stripeCustomerId = customer.id;
        await user.save();
      }

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer: user.stripeCustomerId,
        line_items: [
          {
            price: priceId,
            quantity: 1
          }
        ],
        success_url: successUrl,
        cancel_url: cancelUrl,
        metadata: {
          userId: String(user._id),
          planId
        }
      });

      return res.status(200).json({ sessionId: session.id });
    } catch (error) {
      console.error('Create checkout session error:', error);
      return res.status(500).json({ error: 'Failed to create checkout session' });
    }
  }

  // Frontend compatibility: Cancel by userId
  static async cancelByUser(req, res) {
    try {
      const { userId } = req.params;
      const subscription = await Subscription.findOne({ userId });
      if (!subscription) {
        return res.status(404).json({ success: false, message: 'Subscription not found' });
      }

      if (stripe && subscription.stripeSubscriptionId) {
        await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
          cancel_at_period_end: true
        });
        subscription.cancelAtPeriodEnd = true;
      } else {
        subscription.status = 'canceled';
        subscription.cancelAtPeriodEnd = true;
      }

      await subscription.save();
      return res.status(200).json({ success: true, message: 'Subscription cancellation scheduled', data: subscription });
    } catch (error) {
      console.error('Cancel by user error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  // Frontend compatibility: Change plan by userId
  static async changePlanByUser(req, res) {
    try {
      const { userId } = req.params;
      const { newPlanId } = req.body;
      const subscription = await Subscription.findOne({ userId });
      if (!subscription) {
        return res.status(404).json({ success: false, message: 'Subscription not found' });
      }

      if (!newPlanId) {
        return res.status(400).json({ success: false, message: 'newPlanId is required' });
      }

      if (stripe && subscription.stripeSubscriptionId) {
        const planToPrice = {
          free_trial: process.env.STRIPE_PRICE_FREE_TRIAL,
          starter: process.env.STRIPE_PRICE_STARTER,
          pro: process.env.STRIPE_PRICE_PRO
        };
        const priceId = planToPrice[newPlanId];
        if (!priceId) {
          return res.status(400).json({ success: false, message: `Price ID not configured for plan ${newPlanId}`});
        }

        // Update the subscription's items to the new price
        const stripeSub = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);
        const itemId = stripeSub.items.data[0].id;
        await stripe.subscriptionItems.update(itemId, { price: priceId });
      }

      subscription.planId = newPlanId;
      await subscription.save();
      await Auth.findByIdAndUpdate(subscription.userId, { subscriptionType: newPlanId });

      return res.status(200).json({ success: true, message: 'Subscription changed successfully', data: subscription });
    } catch (error) {
      console.error('Change plan by user error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  // Frontend compatibility: Billing history by userId
  static async getBillingHistory(req, res) {
    try {
      const { userId } = req.params;
      const user = await Auth.findById(userId);
      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }

      if (!stripe || !user.stripeCustomerId) {
        return res.status(200).json({ invoices: [] });
      }

      const invoices = await stripe.invoices.list({ customer: user.stripeCustomerId, limit: 20 });
      const formatted = invoices.data.map((inv) => ({
        id: inv.id,
        amount: inv.amount_due,
        currency: inv.currency,
        status: inv.status,
        date: inv.created,
        invoiceUrl: inv.hosted_invoice_url,
        description: inv.lines?.data?.[0]?.description || 'Subscription invoice'
      }));

      return res.status(200).json({ invoices: formatted });
    } catch (error) {
      console.error('Get billing history error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
  // Create a new subscription
  static async createSubscription(req, res) {
    try {
      const { userId, stripeCustomerId, stripeSubscriptionId, planId, status, currentPeriodStart, currentPeriodEnd, trialStart, trialEnd } = req.body;

      // Check if user exists
      const user = await Auth.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Create new subscription
      const newSubscription = new Subscription({
        userId,
        stripeCustomerId,
        stripeSubscriptionId,
        planId,
        status,
        currentPeriodStart,
        currentPeriodEnd,
        trialStart,
        trialEnd
      });

      await newSubscription.save();

      // Update user's subscription type
      user.subscriptionType = planId;
      user.stripeCustomerId = stripeCustomerId;
      await user.save();

      res.status(201).json({
        success: true,
        message: 'Subscription created successfully',
        data: newSubscription
      });
    } catch (error) {
      console.error('Create subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get subscription by user ID
  static async getSubscriptionByUserId(req, res) {
    try {
      const { userId } = req.params;
      const subscription = await Subscription.findOne({ userId }).populate('userId', 'userName email');

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Subscription not found'
        });
      }

      res.status(200).json({
        success: true,
        data: subscription
      });
    } catch (error) {
      console.error('Get subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Update subscription
  static async updateSubscription(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const updatedSubscription = await Subscription.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!updatedSubscription) {
        return res.status(404).json({
          success: false,
          message: 'Subscription not found'
        });
      }

      // Update user's subscription type if plan changed
      if (updateData.planId) {
        await Auth.findByIdAndUpdate(updatedSubscription.userId, {
          subscriptionType: updateData.planId
        });
      }

      res.status(200).json({
        success: true,
        message: 'Subscription updated successfully',
        data: updatedSubscription
      });
    } catch (error) {
      console.error('Update subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Cancel subscription
  static async cancelSubscription(req, res) {
    try {
      const { id } = req.params;
      const { cancelAtPeriodEnd = true } = req.body;

      const subscription = await Subscription.findById(id);
      if (!subscription) {
        return res.status(404).json({
          success: false,
          message: 'Subscription not found'
        });
      }

      // Cancel with Stripe if available
      if (stripe) {
        if (cancelAtPeriodEnd) {
          await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
            cancel_at_period_end: true
          });
          subscription.cancelAtPeriodEnd = true;
        } else {
          await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
          subscription.status = 'canceled';
        }
      } else {
        // Fallback: just update status locally
        subscription.status = 'canceled';
        subscription.cancelAtPeriodEnd = cancelAtPeriodEnd;
      }

      await subscription.save();

      res.status(200).json({
        success: true,
        message: 'Subscription canceled successfully',
        data: subscription
      });
    } catch (error) {
      console.error('Cancel subscription error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get all subscriptions (admin)
  static async getAllSubscriptions(req, res) {
    try {
      const { page = 1, limit = 10, status, planId } = req.query;
      const skip = (page - 1) * limit;

      // Build filter
      const filter = {};
      if (status) filter.status = status;
      if (planId) filter.planId = planId;

      const subscriptions = await Subscription.find(filter)
        .populate('userId', 'userName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Subscription.countDocuments(filter);

      res.status(200).json({
        success: true,
        data: {
          subscriptions,
          pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / limit),
            total
          }
        }
      });
    } catch (error) {
      console.error('Get all subscriptions error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get subscription statistics
  static async getSubscriptionStats(req, res) {
    try {
      const stats = await Subscription.aggregate([
        {
          $group: {
            _id: '$planId',
            count: { $sum: 1 },
            active: {
              $sum: {
                $cond: [{ $eq: ['$status', 'active'] }, 1, 0]
              }
            }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      const totalSubscriptions = await Subscription.countDocuments();
      const activeSubscriptions = await Subscription.countDocuments({ status: 'active' });

      res.status(200).json({
        success: true,
        data: {
          totalSubscriptions,
          activeSubscriptions,
          byPlan: stats
        }
      });
    } catch (error) {
      console.error('Get subscription stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Handle Stripe webhook
  static async handleStripeWebhook(req, res) {
    try {
      if (!stripe) {
        return res.status(400).json({
          success: false,
          message: 'Stripe not configured'
        });
      }

      const sig = req.headers['stripe-signature'];
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

      let event;

      try {
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Handle the event
      switch (event.type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          await SubscriptionController.handleSubscriptionUpdate(event.data.object);
          break;
        case 'customer.subscription.deleted':
          await SubscriptionController.handleSubscriptionDeleted(event.data.object);
          break;
        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      res.json({ received: true });
    } catch (error) {
      console.error('Stripe webhook error:', error);
      res.status(500).json({
        success: false,
        message: 'Webhook error'
      });
    }
  }

  // Handle subscription update from Stripe
  static async handleSubscriptionUpdate(subscription) {
    try {
      const existingSubscription = await Subscription.findOne({
        stripeSubscriptionId: subscription.id
      });

      if (existingSubscription) {
        // Update existing subscription
        existingSubscription.status = subscription.status;
        existingSubscription.currentPeriodStart = new Date(subscription.current_period_start * 1000);
        existingSubscription.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
        existingSubscription.cancelAtPeriodEnd = subscription.cancel_at_period_end;
        
        if (subscription.trial_start) {
          existingSubscription.trialStart = new Date(subscription.trial_start * 1000);
        }
        if (subscription.trial_end) {
          existingSubscription.trialEnd = new Date(subscription.trial_end * 1000);
        }

        await existingSubscription.save();
      }
    } catch (error) {
      console.error('Handle subscription update error:', error);
    }
  }

  // Handle subscription deletion from Stripe
  static async handleSubscriptionDeleted(subscription) {
    try {
      await Subscription.findOneAndUpdate(
        { stripeSubscriptionId: subscription.id },
        { status: 'canceled' }
      );
    } catch (error) {
      console.error('Handle subscription deleted error:', error);
    }
  }
}

module.exports = SubscriptionController;
