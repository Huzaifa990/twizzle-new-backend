const express = require('express');
const router = express.Router();
const LeaderboardController = require('../controllers/leaderboardController');

router.get('/leaderboard', LeaderboardController.getLeaderboard);
router.get('/api/leaderboard', LeaderboardController.getLeaderboard);

module.exports = router;


