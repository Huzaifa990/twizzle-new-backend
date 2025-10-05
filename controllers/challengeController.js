const Challenge = require('../models/Challanges');
const Auth = require('../models/Auth');

// Escape a string for safe usage in a RegExp
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class ChallengeController {
  // Get all challenges
  static async getAllChallenges(req, res) {
    try {
      const challenges = await Challenge.find({ isActive: true });
      res.status(200).json(challenges);
    } catch (error) {
      console.error('Get challenges error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get all challenges for admin (including inactive)
  static async getAllChallengesForAdmin(req, res) {
    try {
      const challenges = await Challenge.find({});
      console.log(`Found ${challenges.length} total challenges in database`);
      res.status(200).json(challenges);
    } catch (error) {
      console.error('Get all challenges for admin error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get challenges by category
  static async getChallengesByCategory(req, res) {
    try {
      const { category } = req.params;
      const normalized = (category || '').trim();
      // Case-insensitive exact match on category
      const challenges = await Challenge.find({
        category: { $regex: `^${escapeRegex(normalized)}$`, $options: 'i' },
        isActive: true
      });
      res.status(200).json(challenges);
    } catch (error) {
      console.error('Get challenges by category error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Create a new challenge
  static async createChallenge(req, res) {
    try {
      const challengeData = req.body;
      const newChallenge = new Challenge(challengeData);
      await newChallenge.save();

      res.status(201).json({
        success: true,
        message: 'Challenge created successfully',
        data: newChallenge
      });
    } catch (error) {
      console.error('Create challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Update a challenge
  static async updateChallenge(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const updatedChallenge = await Challenge.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!updatedChallenge) {
        return res.status(404).json({
          success: false,
          message: 'Challenge not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Challenge updated successfully',
        data: updatedChallenge
      });
    } catch (error) {
      console.error('Update challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Delete a challenge
  static async deleteChallenge(req, res) {
    try {
      const { id } = req.params;
      const deletedChallenge = await Challenge.findByIdAndDelete(id);

      if (!deletedChallenge) {
        return res.status(404).json({
          success: false,
          message: 'Challenge not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Challenge deleted successfully'
      });
    } catch (error) {
      console.error('Delete challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Find user's current challenge
  static async findUserChallenge(req, res) {
    try {
      const { userId, challengeId } = req.params;
      const user = await Auth.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Check if user has this challenge
      const userChallenge = user.challenge;
      if (userChallenge && userChallenge.challengeId === challengeId) {
        res.status(200).json({
          success: true,
          data: { challenge: userChallenge }
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Challenge not found for user'
        });
      }
    } catch (error) {
      console.error('Find user challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Check and update challenge progress
  static async checkChallengeProgress(req, res) {
    try {
      const { userId } = req.params;
      const { mediaType } = req.body;

      if (!mediaType || !mediaType.type) {
        return res.status(400).json({
          success: false,
          message: 'Media type is required'
        });
      }

      const user = await Auth.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const currentChallenge = user.challenge;
      if (!currentChallenge || !currentChallenge.challengeId) {
        return res.status(404).json({
          success: false,
          message: 'No active challenge found'
        });
      }

      // Get the challenge details
      const challengeDetails = await Challenge.findById(currentChallenge.challengeId);
      if (!challengeDetails) {
        return res.status(404).json({
          success: false,
          message: 'Challenge details not found'
        });
      }

      // Check if media type matches
      if (challengeDetails.mediaType !== 'any' && challengeDetails.mediaType !== mediaType.type) {
        return res.status(400).json({
          success: false,
          message: 'Media type does not match challenge requirements'
        });
      }

      // Update progress
      let newCompleted = currentChallenge.completed + 1;
      let newStatus = 'started';

      // Check if challenge is completed
      if (newCompleted >= currentChallenge.total) {
        newCompleted = currentChallenge.total;
        newStatus = 'completed';

        // Add to completed challenges
        user.completedChallenges.push({
          challengeId: currentChallenge.challengeId,
          challengeName: currentChallenge.challengeName,
          challengeDateStart: currentChallenge.challengeDateStart,
          completed: newCompleted,
          total: currentChallenge.total,
          status: newStatus,
          mediaType: currentChallenge.mediaType,
          started: currentChallenge.challengeDateStart,
          points: currentChallenge.points,
          endDate: new Date()
        });

        // Clear current challenge
        user.challenge = {};
      } else {
        // Update current challenge
        user.challenge.completed = newCompleted;
        user.challenge.status = newStatus;
      }

      await user.save();

      res.status(200).json({
        success: true,
        message: 'Challenge updated successfully',
        data: {
          challenge: user.challenge,
          completed: newCompleted,
          total: currentChallenge.total,
          status: newStatus
        }
      });
    } catch (error) {
      console.error('Check challenge progress error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Check followers challenge
  static async checkFollowersChallenge(req, res) {
    try {
      const { userId } = req.params;
      const { totalFollowers } = req.body;

      const user = await Auth.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      const currentChallenge = user.challenge;
      if (!currentChallenge || !currentChallenge.challengeId) {
        return res.status(404).json({
          success: false,
          message: 'No active challenge found'
        });
      }

      // Get the challenge details
      const challengeDetails = await Challenge.findById(currentChallenge.challengeId);
      if (!challengeDetails || challengeDetails.type !== 'followers') {
        return res.status(400).json({
          success: false,
          message: 'Challenge is not a followers challenge'
        });
      }

      // Update progress based on followers
      let newCompleted = Math.min(totalFollowers, currentChallenge.total);
      let newStatus = 'started';

      // Check if challenge is completed
      if (newCompleted >= currentChallenge.total) {
        newCompleted = currentChallenge.total;
        newStatus = 'completed';

        // Add to completed challenges
        user.completedChallenges.push({
          challengeId: currentChallenge.challengeId,
          challengeName: currentChallenge.challengeName,
          challengeDateStart: currentChallenge.challengeDateStart,
          completed: newCompleted,
          total: currentChallenge.total,
          status: newStatus,
          mediaType: currentChallenge.mediaType,
          started: currentChallenge.challengeDateStart,
          points: currentChallenge.points,
          endDate: new Date()
        });

        // Clear current challenge
        user.challenge = {};
      } else {
        // Update current challenge
        user.challenge.completed = newCompleted;
        user.challenge.status = newStatus;
      }

      await user.save();

      res.status(200).json({
        success: true,
        message: 'Followers challenge updated successfully',
        data: {
          challenge: user.challenge,
          completed: newCompleted,
          total: currentChallenge.total,
          status: newStatus
        }
      });
    } catch (error) {
      console.error('Check followers challenge error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = ChallengeController;
