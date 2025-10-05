const Admin = require('../models/Admin');
const Auth = require('../models/Auth');
const Challenge = require('../models/Challanges');
const Subscription = require('../models/Subscription');
const PostUsage = require('../models/PostUsage');

class AdminController {
  // Admin login
  static async adminLogin(req, res) {
    try {
      const { username, password } = req.body;

      const admin = await Admin.findOne({ username });
      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Invalid admin credentials'
        });
      }

      // Use bcrypt to compare password
      const isPasswordValid = await admin.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid admin credentials'
        });
      }

      // Update last login
      admin.lastLogin = new Date();
      await admin.save();

      res.status(200).json({
        success: true,
        message: 'Admin login successful',
        admin: {
          _id: admin._id,
          username: admin.username,
          email: admin.email,
          role: admin.role,
          permissions: admin.permissions,
          lastLogin: admin.lastLogin
        }
      });
    } catch (error) {
      console.error('Admin login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get admin dashboard analytics
  static async getDashboardAnalytics(req, res) {
    try {
      // Get overview stats
      const totalUsers = await Auth.countDocuments();
      const activeUsers = await Auth.countDocuments({ isActive: true });
      const totalChallenges = await Challenge.countDocuments();
      const activeChallenges = await Challenge.countDocuments({ isActive: true });

      // Get subscription stats
      const subscriptionStats = await Subscription.aggregate([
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
        }
      ]);

      // Calculate revenue stats
      const revenueStats = {
        totalSubscribers: await Subscription.countDocuments(),
        activeSubscribers: await Subscription.countDocuments({ status: 'active' }),
        monthlyRevenue: 0, // Calculate based on active subscriptions
        expectedMonthlyIncome: 0 // Calculate based on subscription plans
      };

      // Get post usage analytics
      let postAnalytics = {
        totalPosts: 0,
        scheduledPosts: 0,
        postsByPlatform: [],
        monthlyPostTrend: []
      };

      try {
        const postStats = await PostUsage.aggregate([
          {
            $group: {
              _id: null,
              totalPosts: { $sum: '$postCount' },
              scheduledPosts: { $sum: '$scheduledCount' }
            }
          }
        ]);

        if (postStats.length > 0) {
          postAnalytics.totalPosts = postStats[0].totalPosts;
          postAnalytics.scheduledPosts = postStats[0].scheduledPosts;
        }

        // Get posts by platform
        const platformStats = await PostUsage.aggregate([
          {
            $group: {
              _id: '$platform',
              count: { $sum: '$postCount' }
            }
          },
          { $sort: { count: -1 } }
        ]);

        postAnalytics.postsByPlatform = platformStats;

        // Get monthly post trend
        const monthlyTrend = await PostUsage.aggregate([
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
              },
              posts: { $sum: '$postCount' }
            }
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        postAnalytics.monthlyPostTrend = monthlyTrend;
      } catch (postError) {
        console.error('Post analytics error:', postError);
        // Provide fallback data
        postAnalytics.postsByPlatform = [
          { _id: 'Instagram', count: 0 },
          { _id: 'Facebook', count: 0 }
        ];
        postAnalytics.monthlyPostTrend = [];
      }

      // Get media upload analytics
      let mediaAnalytics = {
        totalImages: 0,
        totalVideos: 0,
        mediaUploadTrend: []
      };

      try {
        const mediaStats = await Auth.aggregate([
          {
            $group: {
              _id: null,
              totalImages: { $sum: { $size: { $ifNull: ['$userContent.userImages', []] } } },
              totalVideos: { $sum: { $size: { $ifNull: ['$userContent.userVideos', []] } } }
            }
          }
        ]);

        if (mediaStats.length > 0) {
          mediaAnalytics.totalImages = mediaStats[0].totalImages;
          mediaAnalytics.totalVideos = mediaStats[0].totalVideos;
        }

        // Get media upload trend
        const mediaTrend = await Auth.aggregate([
          { $unwind: { path: '$userContent.userImages', preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: {
                year: { $year: '$userContent.userImages.date' },
                month: { $month: '$userContent.userImages.date' }
              },
              images: { $sum: 1 }
            }
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        mediaAnalytics.mediaUploadTrend = mediaTrend;
      } catch (mediaError) {
        console.error('Media analytics error:', mediaError);
        // Provide fallback data
        mediaAnalytics.mediaUploadTrend = [];
      }

      // Get registration trend
      const registrationTrend = await Auth.aggregate([
        {
          $group: {
            _id: {
              year: { $year: { $ifNull: ['$createdAt', new Date(parseInt('$._id'.substring(0, 8), 16) * 1000)] } },
              month: { $month: { $ifNull: ['$createdAt', new Date(parseInt('$._id'.substring(0, 8), 16) * 1000)] } }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);

      // Get challenge stats
      const challengeStats = await Auth.aggregate([
        {
          $group: {
            _id: null,
            totalCompletedChallenges: { $sum: { $size: { $ifNull: ['$completedChallenges', []] } } },
            totalPoints: { $sum: { $ifNull: ['$totalPoints', 0] } },
            avgPoints: { $avg: { $ifNull: ['$totalPoints', 0] } }
          }
        }
      ]);

      // Get top categories
      const topCategories = await Auth.aggregate([
        { $match: { category: { $exists: true, $ne: null } } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]);

      res.status(200).json({
        success: true,
        data: {
          overview: {
            totalUsers,
            activeUsers,
            totalChallenges,
            activeChallenges
          },
          subscriptions: subscriptionStats,
          revenue: revenueStats,
          posts: postAnalytics,
          media: mediaAnalytics,
          registrationTrend,
          challengeStats: challengeStats[0] || {
            totalCompletedChallenges: 0,
            totalPoints: 0,
            avgPoints: 0
          },
          topCategories
        }
      });
    } catch (error) {
      console.error('Dashboard analytics error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get all users (admin)
  static async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
      const skip = (page - 1) * limit;

      // Build query
      const query = {};
      if (search) {
        query.$or = [
          { userName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ];
      }

      // Build sort
      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const users = await Auth.find(query)
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));

      // Extract createdAt from _id for users without explicit createdAt
      const usersWithCreatedAt = users.map(user => {
        const userObj = user.toObject();
        if (!userObj.createdAt) {
          userObj.createdAt = new Date(parseInt(userObj._id.toString().substring(0, 8), 16) * 1000);
        }
        return userObj;
      });

      const total = await Auth.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          users: usersWithCreatedAt,
          pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / limit),
            total
          }
        }
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get user by ID (admin)
  static async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await Auth.findById(id).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Extract createdAt from _id if not present
      const userObj = user.toObject();
      if (!userObj.createdAt) {
        userObj.createdAt = new Date(parseInt(userObj._id.toString().substring(0, 8), 16) * 1000);
      }

      res.status(200).json({
        success: true,
        data: userObj
      });
    } catch (error) {
      console.error('Get user by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Toggle user status (activate/deactivate)
  static async toggleUserStatus(req, res) {
    try {
      const { userId } = req.params;
      const user = await Auth.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      user.isActive = !user.isActive;
      await user.save();

      res.status(200).json({
        success: true,
        message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
        data: {
          userId: user._id,
          isActive: user.isActive
        }
      });
    } catch (error) {
      console.error('Toggle user status error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get challenge analytics
  static async getChallengeAnalytics(req, res) {
    try {
      // Get challenge completion rates
      const challengeCompletionStats = await Auth.aggregate([
        {
          $unwind: { path: '$completedChallenges', preserveNullAndEmptyArrays: true }
        },
        {
          $group: {
            _id: '$completedChallenges.challengeId',
            challengeName: { $first: '$completedChallenges.challengeName' },
            completions: { $sum: 1 }
          }
        },
        {
          $sort: { completions: -1 }
        }
      ]);

      // Get challenges by category
      const challengesByCategory = await Challenge.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            totalPoints: { $sum: '$points' },
            avgPoints: { $avg: '$points' }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      // Get challenges by type
      const challengeTypes = await Challenge.aggregate([
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 }
          }
        }
      ]);

      res.status(200).json({
        success: true,
        data: {
          completionStats: challengeCompletionStats,
          byCategory: challengesByCategory,
          byType: challengeTypes
        }
      });
    } catch (error) {
      console.error('Challenge analytics error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = AdminController;
