const express = require('express');
const router = express.Router();
const ChallengeController = require('../controllers/challengeController');
const { validateChallengeCreation } = require('../middleware/validationMiddleware');

// Challenge routes
router.get('/challenges', ChallengeController.getAllChallenges);
router.get('/challenges/admin', ChallengeController.getAllChallengesForAdmin);
router.get('/challenges/category/:category', ChallengeController.getChallengesByCategory);
router.post('/challenges', validateChallengeCreation, ChallengeController.createChallenge);
router.put('/challenges/:id', ChallengeController.updateChallenge);
router.delete('/challenges/:challengeId', ChallengeController.deleteChallenge);
router.get('/findchallenge/:userId/:challengeId', ChallengeController.findUserChallenge);
router.post('/checkchallenges/:userid', ChallengeController.checkChallengeProgress);
router.post('/checkfollowers/:userid', ChallengeController.checkFollowersChallenge);

module.exports = router;
