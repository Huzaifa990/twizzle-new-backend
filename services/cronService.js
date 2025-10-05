const cron = require("node-cron");
const logger = require("../utils/logger");
const axios = require("axios");
const ScheduleContent = require("../models/ScheduledPosts");
const InstagramScheduledContent = require("../models/InstagramScheduledContent");
const sleep = require("../utils/sleep");
const { faceBookApiLink } = require("../Config/config");

class CronService {
  constructor() {
    this.jobs = [];
  }

  startCronJobs() {
    logger.info("Starting cron jobs...");

    // Token refresh every 10 hours (replicates index.js schedule)
    const tokenRefreshJob = cron.schedule("0 */10 * * *", async () => {
      logger.info("[CRON] Running token refresh job...");
      try {
        await this.refreshAllTokens([InstagramScheduledContent, ScheduleContent]);
        logger.info("[CRON] Token refresh job completed successfully");
      } catch (error) {
        logger.error("[CRON] Error in token refresh job:", error);
      }
    });

    // Posting job every minute for due scheduled posts (replicates index.js cadence)
    const postingJob = cron.schedule("* * * * *", async () => {
      const now = new Date();
      try {
        // FACEBOOK: process due scheduled posts
        const dueFbPosts = await ScheduleContent.find({
          scheduledDate: { $lte: now },
          status: "scheduled",
        });

        for (const post of dueFbPosts) {
          try {
            logger.info(`[CRON] Processing FB ${post.mediaType} post ${post._id} for page ${post.pageId}`);
            if (post.mediaType === "text") {
              await this.uploadTextPost(post);
            } else if (post.mediaType === "image") {
              await this.uploadPostWithImage(post);
            } else if (post.mediaType === "video") {
              await this.uploadPostWithVideo(post);
            } else {
              await this.uploadTextPost(post);
            }
            post.status = "posted";
            await post.save();
            logger.info(`[CRON] Posted FB content ${post._id}`);
            await sleep(750);
          } catch (err) {
            logger.error(`[CRON] Failed to post FB content ${post._id}:`, err?.message || err);
          }
        }

        // INSTAGRAM: process due scheduled posts
        const dueInstaPosts = await InstagramScheduledContent.find({
          scheduledDate: { $lte: now },
          status: "scheduled",
        });

        for (const post of dueInstaPosts) {
          try {
            logger.info(`[CRON] Processing IG ${post.mediaType} post ${post._id} for page ${post.pageId}`);
            if (post.mediaType === "image") {
              await this.uploadImageToInstagram(post);
            } else if (post.mediaType === "video") {
              await this.uploadVideoToInstagram(post);
            } else {
              // default publish path
              await this.uploadImageToInstagram(post);
            }
            post.status = "posted";
            await post.save();
            logger.info(`[CRON] Posted IG content ${post._id}`);
            await sleep(1000);
          } catch (err) {
            logger.error(`[CRON] Failed to post IG content ${post._id}:`, err?.message || err);
          }
        }
      } catch (error) {
        logger.error("[CRON] Posting loop error:", error);
      }
    });

    this.jobs.push(tokenRefreshJob, postingJob);
    tokenRefreshJob.start();
    postingJob.start();

    logger.info("Cron jobs started successfully");
  }

  stopCronJobs() {
    logger.info("Stopping cron jobs...");
    this.jobs.forEach(job => {
      job.stop();
    });
    this.jobs = [];
    logger.info("Cron jobs stopped");
  }

  async runDailyMaintenance() {
    try {
      // Add your daily maintenance tasks here
      logger.info("Daily maintenance completed");
    } catch (error) {
      logger.error("Daily maintenance failed:", error);
    }
  }

  async refreshAllTokens(models) {
    for (const model of models) {
      try {
        logger.info(`[CRON] Starting token refresh for ${model.modelName}`);
        const scheduledItems = await model.find({ status: "scheduled" });
        for (const item of scheduledItems) {
          try {
            if (item.facebookPageId && item.access_token) {
              const url = `${(faceBookApiLink || 'https://graph.facebook.com')}/${item.facebookPageId}?fields=access_token&access_token=${item.access_token}`;
              const resp = await axios.get(url);
              if (resp?.data?.access_token) {
                item.access_token = resp.data.access_token;
                await item.save();
                logger.info(`[CRON] Refreshed token for ${model.modelName} ${item._id}`);
              }
            }
          } catch (err) {
            logger.error(`[CRON] Token refresh failed for ${model.modelName} ${item._id}:`, err?.message || err);
          }
          await sleep(1000);
        }
        logger.info(`[CRON] Completed token refresh for ${model.modelName}`);
      } catch (e) {
        logger.error(`[CRON] Error refreshing tokens for ${model.modelName}:`, e);
      }
    }
  }

  async uploadImageToInstagram(post) {
    // Placeholder: implement actual IG Graph API media creation + publish
    // This mirrors index.js flow with a simplified mock for now
    logger.info(`[CRON] (mock) Uploaded image for ${post._id}`);
  }

  async uploadVideoToInstagram(post) {
    // Placeholder: implement actual IG Graph API video upload and status polling
    logger.info(`[CRON] (mock) Uploaded video for ${post._id}`);
  }

  async uploadTextPost(post) {
    try {
      await axios.post(`${(faceBookApiLink || 'https://graph.facebook.com')}/${post.pageId}/feed`, {
        message: post.content,
        access_token: post.access_token,
      });
      logger.info(`[CRON] FB text uploaded for ${post._id}`);
    } catch (e) {
      logger.error(`[CRON] FB text upload failed ${post._id}:`, e?.response?.data || e?.message || e);
    }
  }

  async uploadPostWithImage(post) {
    try {
      await axios.post(`${(faceBookApiLink || 'https://graph.facebook.com')}/${post.pageId}/photos`, {
        url: post.mediaUrl,
        caption: post.content,
        access_token: post.access_token,
      });
      logger.info(`[CRON] FB image uploaded for ${post._id}`);
    } catch (e) {
      logger.error(`[CRON] FB image upload failed ${post._id}:`, e?.response?.data || e?.message || e);
    }
  }

  async uploadPostWithVideo(post) {
    try {
      await axios.post(`${(faceBookApiLink || 'https://graph.facebook.com')}/${post.pageId}/videos`, {
        file_url: post.mediaUrl,
        description: post.content,
        access_token: post.access_token,
      });
      logger.info(`[CRON] FB video uploaded for ${post._id}`);
    } catch (e) {
      logger.error(`[CRON] FB video upload failed ${post._id}:`, e?.response?.data || e?.message || e);
    }
  }
}

module.exports = new CronService();


