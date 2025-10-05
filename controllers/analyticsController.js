const ScheduleContent = require('../models/ScheduledPosts');
const InstagramScheduledContent = require('../models/InstagramScheduledContent');

class AnalyticsController {
  // GET /api/analytics/total-posts/:pageId
  static async getTotalPosts(req, res) {
    try {
      const { pageId } = req.params;
      // Match legacy logic from server/index.js
      const facebookPosts = await ScheduleContent.find({ pageId });
      const facebookCount = facebookPosts.length;

      const instagramPosts = await InstagramScheduledContent.find({
        $or: [{ pageId }, { facebookPageId: pageId }]
      });
      const instagramCount = instagramPosts.length;

      const totalPosts = facebookCount + instagramCount;

      const facebookScheduled = facebookPosts.filter(p => p.status === 'scheduled').length;
      const facebookPublished = facebookPosts.filter(p => p.status === 'posted' || p.status === 'published').length;
      const facebookFailed = facebookPosts.filter(p => p.status === 'failed').length;

      const instagramScheduled = instagramPosts.filter(p => p.status === 'scheduled').length;
      const instagramPublished = instagramPosts.filter(p => p.status === 'posted' || p.status === 'published').length;
      const instagramFailed = instagramPosts.filter(p => p.status === 'failed').length;

      return res.status(200).json({
        success: true,
        data: {
          totalPosts: totalPosts,
          facebookPosts: facebookCount,
          instagramPosts: instagramCount,
          breakdown: {
            facebook: { scheduled: facebookScheduled, published: facebookPublished, failed: facebookFailed },
            instagram: { scheduled: instagramScheduled, published: instagramPublished, failed: instagramFailed }
          }
        }
      });
    } catch (error) {
      console.error('Analytics getTotalPosts error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  // GET /api/analytics/engagement/:pageId?access_token=...
  static async getEngagement(req, res) {
    try {
      const { pageId } = req.params;
      const { access_token } = req.query;

      if (!access_token) {
        return res.status(400).json({ success: false, error: 'Access token is required' });
      }

      const facebookPosts = await ScheduleContent.find({ pageId });

      let totalLikes = 0;
      let totalComments = 0;
      let totalShares = 0;
      let totalReactions = 0;
      let postsWithEngagement = 0;
      let engagementData = [];

      if (facebookPosts.length === 0) {
        for (let i = 0; i < 5; i++) {
          const mock = {
            likes: Math.floor(Math.random() * 100) + 10,
            comments: Math.floor(Math.random() * 20) + 1,
            shares: Math.floor(Math.random() * 15) + 1,
            reactions: Math.floor(Math.random() * 120) + 15
          };
          totalLikes += mock.likes;
          totalComments += mock.comments;
          totalShares += mock.shares;
          totalReactions += mock.reactions;
          postsWithEngagement++;
          engagementData.push({
            postId: `mock_post_${i}`,
            content: `Sample post content ${i + 1}...`,
            scheduledDate: new Date(Date.now() - i * 86400000),
            status: 'posted',
            engagement: mock
          });
        }
      } else {
        for (const post of facebookPosts) {
          const mock = {
            likes: Math.floor(Math.random() * 100) + 10,
            comments: Math.floor(Math.random() * 20) + 1,
            shares: Math.floor(Math.random() * 15) + 1,
            reactions: Math.floor(Math.random() * 120) + 15
          };
          totalLikes += mock.likes;
          totalComments += mock.comments;
          totalShares += mock.shares;
          totalReactions += mock.reactions;
          postsWithEngagement++;
          engagementData.push({
            postId: post._id,
            content: post.content?.substring(0, 50) + '...',
            scheduledDate: post.scheduledDate,
            status: post.status,
            engagement: mock
          });
        }
      }

      const totalEngagement = totalLikes + totalComments + totalShares;
      const averageEngagementPerPost = postsWithEngagement > 0 ? parseFloat((totalEngagement / postsWithEngagement).toFixed(2)) : 0;
      const engagementRate = postsWithEngagement > 0 ? parseFloat(((totalEngagement / (postsWithEngagement * 100)) * 100).toFixed(2)) : 0;

      return res.status(200).json({
        success: true,
        data: {
          totalLikes,
          totalComments,
          totalShares,
          totalReactions,
          totalEngagement,
          postsWithEngagement,
          averageEngagementPerPost,
          engagementRate,
          engagementData
        }
      });
    } catch (error) {
      console.error('Analytics getEngagement error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }

  // GET /api/analytics/monthly-projection/:pageId
  static async getMonthlyProjection(req, res) {
    try {
      const { pageId } = req.params;

      // Match legacy logic aggregating posted items by scheduledDate
      const facebookPosts = await ScheduleContent.find({ pageId });
      const instagramPosts = await InstagramScheduledContent.find({
        $or: [{ pageId }, { facebookPageId: pageId }]
      });
      const allPosts = [...facebookPosts, ...instagramPosts];
      const postedPosts = allPosts.filter(p => p.status === 'posted' && p.scheduledDate);

      const postsByMonth = {};
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();

      postedPosts.forEach(post => {
        const d = new Date(post.scheduledDate);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        postsByMonth[key] = (postsByMonth[key] || 0) + 1;
      });

      let total = 0;
      const monthlyData = [];
      for (let m = 1; m <= 12; m++) {
        const key = `${currentYear}-${String(m).padStart(2, '0')}`;
        const posts = postsByMonth[key] || 0;
        total += posts;
        monthlyData.push({
          month: new Date(currentYear, m - 1, 1).toLocaleString('en-US', { month: 'short' }),
          year: currentYear,
          posts,
          isCurrentMonth: m === (currentDate.getMonth() + 1),
          isFutureMonth: m > (currentDate.getMonth() + 1),
          isProjection: false
        });
      }

      const monthsRemaining = 12 - (currentDate.getMonth() + 1);
      const averagePostsPerMonth = monthlyData.length ? total / monthlyData.length : 0;
      const projectedPostsForRemainingMonths = Math.round(averagePostsPerMonth * monthsRemaining);
      const projectedTotalForYear = total + projectedPostsForRemainingMonths;

      return res.status(200).json({
        success: true,
        data: {
          averagePostsPerMonth,
          currentMonthPosts: monthlyData[currentDate.getMonth()]?.posts || 0,
          totalPostsThisYear: total,
          monthsRemaining,
          projectedPostsForRemainingMonths,
          projectedTotalForYear,
          monthlyData,
          postsByMonth
        }
      });
    } catch (error) {
      console.error('Analytics getMonthlyProjection error:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
}

module.exports = AnalyticsController;


