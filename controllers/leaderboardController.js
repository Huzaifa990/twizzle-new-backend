const Auth = require('../models/Auth');

class LeaderboardController {
  static async getLeaderboard(req, res) {
    try {
      const users = await Auth.find().select('userName totalPoints');
      const leaderboard = users.map(u => ({
        _id: u._id,
        userName: u.userName,
        points: u.totalPoints || 0
      })).sort((a, b) => b.points - a.points);

      return res.status(200).json(leaderboard);
    } catch (error) {
      console.error('Leaderboard error:', error);
      return res.status(500).json({ message: 'Server Error' });
    }
  }
}

module.exports = LeaderboardController;


