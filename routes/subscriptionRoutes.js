const express = require('express');
const router = express.Router();
const SubscriptionController = require('../controllers/subscriptionController');

// Subscription routes
router.post('/subscriptions', SubscriptionController.createSubscription);
router.get('/subscriptions/user/:userId', SubscriptionController.getSubscriptionByUserId);
router.put('/subscriptions/:id', SubscriptionController.updateSubscription);
router.delete('/subscriptions/:id', SubscriptionController.cancelSubscription);
router.get('/subscriptions', SubscriptionController.getAllSubscriptions);
router.get('/subscriptions/stats', SubscriptionController.getSubscriptionStats);
router.post('/webhooks/stripe', SubscriptionController.handleStripeWebhook);

// Frontend compatibility routes (match existing frontend calls)
router.get('/subscription/status/:userId', SubscriptionController.getSubscriptionStatus);
router.post('/subscription/create-checkout-session', SubscriptionController.createCheckoutSession);
router.post('/subscription/cancel/:userId', SubscriptionController.cancelByUser);
router.post('/subscription/change/:userId', SubscriptionController.changePlanByUser);
router.get('/subscription/billing-history/:userId', SubscriptionController.getBillingHistory);

module.exports = router;


