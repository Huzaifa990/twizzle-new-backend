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
  userId: String,
});

const ScheduleContent = new mongoose.model("scheduledContent", scheduleContentSchema);
module.exports = ScheduleContent;
