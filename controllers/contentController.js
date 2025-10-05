const ScheduleContent = require('../models/ScheduledPosts');
const InstagramScheduledContent = require('../models/InstagramScheduledContent');
const Hashtags = require('../models/Hashtags');
const Auth = require('../models/Auth');
const mongoose = require('mongoose');
const axios = require('axios');
const { faceBookApiLink } = require('../Config/config');

class ContentController {
  static async getByStatus(req, res) {
    try {
      const { mediaType, from, to, page = 1, limit = 10 } = req.query;
      const status = req.params.status;

      const filter = { status };
      if (mediaType) filter.mediaType = mediaType;
      if (from || to) {
        filter.scheduledDate = {};
        if (from) filter.scheduledDate.$gte = new Date(from);
        if (to) filter.scheduledDate.$lte = new Date(to);

        
      }

      const pipeline = [
        { $match: filter },
        {
          $addFields: {
            sortOrder: {
              $switch: {
                branches: [
                  { case: { $eq: ["$mediaType", "video"] }, then: 1 },
                  { case: { $eq: ["$mediaType", "image"] }, then: 2 },
                  { case: { $eq: ["$mediaType", "text"] }, then: 3 },
                ],
                default: 4,
              },
            },
          },
        },
        { $sort: { sortOrder: 1, scheduledDate: 1 } },
        { $skip: (Number(page) - 1) * Number(limit) },
        { $limit: Number(limit) },
      ];

      const [items, totalCount] = await Promise.all([
        ScheduleContent.aggregate(pipeline),
        ScheduleContent.countDocuments(filter),
      ]);

      return res.status(200).json({
        success: true,
        data: items,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total: totalCount,
          pages: Math.ceil(totalCount / Number(limit)),
        },
      });
    } catch (error) {
      console.error('Content getByStatus error:', error);
      return res.status(500).json({ success: false, message: 'Failed to fetch content' });
    }
  }

  static async getUserScheduledPosts(req, res) {
    try {
      const userId = req.params.id;
      const items = await ScheduleContent.find({ userId });
      return res.status(200).json(items);
    } catch (error) {
      console.error('Content getUserScheduledPosts error:', error);
      return res.status(500).json({ success: false, message: 'Failed to fetch user scheduled posts' });
    }
  }

  static async getInstagramContent(req, res) {
    try {
      const { pageId } = req.params;
      const items = await InstagramScheduledContent.find({ pageId });
      return res.status(200).json(items);
    } catch (error) {
      console.error('Content getInstagramContent error:', error);
      return res.status(500).json({ success: false, message: 'Failed to fetch instagram content' });
    }
  }

  // Legacy: POST /instagramScheduledContent
  static async createInstagramScheduledContent(req, res) {
    try {
      const { content, mediaUrl, mediaType, scheduledDate, pageId, access_token, facebookPageId } = req.body || {};

      if (!mediaType || !pageId || !facebookPageId || !access_token) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }

      let longAccessToken = access_token;
      try {
        const url = `${(faceBookApiLink || 'https://graph.facebook.com')}/${facebookPageId}?fields=access_token&access_token=${access_token}`;
        const resp = await axios.get(url);
        if (resp?.data?.access_token) {
          longAccessToken = resp.data.access_token;
        }
      } catch (e) {
        // keep original token if exchange fails
        console.error('Token exchange failed; using provided token');
      }

      const doc = new InstagramScheduledContent({
        content,
        mediaUrl,
        mediaType,
        scheduledDate,
        pageId,
        facebookPageId,
        access_token: longAccessToken,
      });

      await doc.save();
      return res.status(200).json(doc);
    } catch (error) {
      console.error('createInstagramScheduledContent error:', error);
      return res.status(500).json({ success: false, message: 'Failed to schedule instagram content' });
    }
  }

  // DELETE /instagramcontent/:id
  static async deleteInstagramContent(req, res) {
    try {
      const { id } = req.params;
      const deleted = await InstagramScheduledContent.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Not found' });
      }
      return res.status(200).json({ success: true, id });
    } catch (error) {
      console.error('deleteInstagramContent error:', error);
      return res.status(500).json({ success: false, message: 'Failed to delete content' });
    }
  }

  // POST /schedulecontent - Facebook scheduled content
  static async createFacebookScheduledContent(req, res) {
    try {
      const doc = new ScheduleContent(req.body);
      await doc.save();
      return res.status(200).json(doc);
    } catch (error) {
      console.error('createFacebookScheduledContent error:', error);
      return res.status(500).json({ success: false, message: 'Failed to schedule content' });
    }
  }

  // GET /userhashtags - join users with their hashtags
  static async getUserHashtags(req, res) {
    try {
      const usersWithHashtags = await Auth.aggregate([
        {
          $lookup: {
            from: 'hashtags',
            let: { userId: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$userId', { $toString: '$$userId' }] } } }
            ],
            as: 'hashtags'
          }
        }
      ]);
      return res.status(200).json(usersWithHashtags);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // GET /hashtags - list all hashtags
  static async getAllHashtags(req, res) {
    try {
      const list = await Hashtags.find();
      return res.status(200).json(list);
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }

  // POST /checkchallenges/:userid - check if user's challenge matches media type
  static async checkChallenges(req, res) {
    try {
      const { userid } = req.params;
      const { mediaType } = req.body;

      if (!mediaType || !mediaType.type) {
        return res.status(400).json({ message: "Media type is required" });
      }

      // Be defensive about ObjectId handling across environments
      let user = null;
      if (mongoose.Types.ObjectId.isValid(userid)) {
        user = await Auth.findById(userid);
      }
      if (!user) {
        // Fallbacks in case of string-vs-ObjectId casting edge cases
        user = await Auth.findOne({ _id: userid }).lean();
      }

      if (!user) {
        return res.status(404).json({ message: "User not found!" });
      }

      const { challenge } = user;

      if (!challenge) {
        return res
          .status(404)
          .json({ message: "Challenge not found for the user" });
      }

      const isMediaTypeMatching =
        challenge.mediaType.toLowerCase() === "any" ||
        challenge.mediaType.toLowerCase() === mediaType.type.toLowerCase();

      if (!isMediaTypeMatching) {
        return res.status(200).json({
          message: "Media type does not match the challenge",
          challenge,
        });
      }

      const currentDate = new Date();

      if (challenge.type === "date") {
        if (!challenge.endDate) {
          challenge.endDate = new Date(challenge.challengeDateStart);
          challenge.endDate.setDate(challenge.endDate.getDate() + challenge.days);
        }

        if (currentDate > challenge.endDate) {
          challenge.status = "expired";
          user.completedChallenges.push(challenge);
          user.challenge = null;
          await user.save();
          return res
            .status(200)
            .json({ message: "Challenge has expired", challenge });
        }

        const todayCompletion = challenge.dailyCompletions.find(
          (completion) =>
            completion.date.toDateString() === currentDate.toDateString()
        );

        if (todayCompletion && todayCompletion.completed) {
          return res.status(200).json({
            message: "Challenge already completed for today",
            challenge,
          });
        }

        if (todayCompletion) {
          todayCompletion.completed = true;
        } else {
          challenge.dailyCompletions.push({ date: currentDate, completed: true });
        }

        challenge.completed += 1;

        if (challenge.completed >= challenge.days) {
          challenge.status = "completed";
          user.completedChallenges.push(challenge);
          user.challenge = null;
          await user.save();
          return res.status(200).json({
            message: "Challenge completed successfully!",
            challenge,
          });
        }
      } else if (challenge.type === "count") {
        challenge.completed += 1;

        if (challenge.completed >= challenge.targetCount) {
          challenge.status = "completed";
          user.completedChallenges.push(challenge);
          user.challenge = null;
          await user.save();
          return res.status(200).json({
            message: "Challenge completed successfully!",
            challenge,
          });
        }
      }

      await user.save();

      return res.status(200).json({
        message: "Challenge progress updated",
        challenge,
      });
    } catch (error) {
      console.error("Error checking challenges:", error);
      return res.status(500).json({ message: "Server Error" });
    }
  }

  // POST /hashtagtracker - track hashtags in content
  static async hashtagTracker(req, res) {
    try {
      const { content, niche, category, userId } = req.body;

      const hashtagRegex = /#(\w+)/g;
      const hashtags = [];
      let match;

      // Find all hashtags in the content
      while ((match = hashtagRegex.exec(content)) !== null) {
        hashtags.push(match[1]); // match[1] contains the hashtag without the # symbol
      }

      // Process each hashtag
      for (const tag of hashtags) {
        // Check if hashtag already exists with the same niche and category
        const existingHashtag = await Hashtags.findOne({
          hashtag: tag,
        });

        if (existingHashtag) {
          // If hashtag exists, increment the count
          existingHashtag.count += 1;
          await existingHashtag.save();
        } else {
          // If hashtag doesn't exist, create a new document
          await Hashtags.create({
            hashtag: tag,
            count: 1,
            niche: niche,
            category: category,
            userId: userId
          });
        }
      }

      return res.status(201).json({
        message: "Comment created successfully",
        hashtagsProcessed: hashtags.length,
      });
    } catch (error) {
      console.error("Error processing comment:", error);
      return res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ContentController;


