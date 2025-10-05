const express = require('express');
const router = express.Router();
const ContentController = require('../controllers/contentController');

// Legacy-compatible routes without /api prefix are mounted too via app.js
router.get('/schedulecontent/:status', ContentController.getByStatus);
router.get('/userscheduledposts/:id', ContentController.getUserScheduledPosts);
router.get('/instagramcontent/:pageId', ContentController.getInstagramContent);
router.post('/instagramScheduledContent', ContentController.createInstagramScheduledContent);
router.delete('/instagramcontent/:id', ContentController.deleteInstagramContent);
router.post('/schedulecontent', ContentController.createFacebookScheduledContent);
router.get('/userhashtags', ContentController.getUserHashtags);
router.get('/hashtags', ContentController.getAllHashtags);
router.post('/checkchallenges/:userid', ContentController.checkChallenges);
router.post('/hashtagtracker', ContentController.hashtagTracker);

module.exports = router;


