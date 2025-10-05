const mongoose = require("mongoose");

const scheduleContentSchema = new mongoose.Schema({
  content: String,
  mediaUrl: String,
  mediaType: String,
  scheduledDate: Date,
  status: { type: String, default: "scheduled" },
  createdAt: { type: Date, default: Date.now },
  pageId: String,
  access_token: String,
  facebookPageId: String
});

const InstaScheduleContent = new mongoose.model("instagramcontent", scheduleContentSchema);
module.exports = InstaScheduleContent;