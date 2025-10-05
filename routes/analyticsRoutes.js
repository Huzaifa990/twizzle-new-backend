const express = require('express');
const router = express.Router();
const AnalyticsController = require('../controllers/analyticsController');

router.get('/analytics/total-posts/:pageId', AnalyticsController.getTotalPosts);
router.get('/analytics/engagement/:pageId', AnalyticsController.getEngagement);
router.get('/analytics/monthly-projection/:pageId', AnalyticsController.getMonthlyProjection);

module.exports = router;


