const mongoose = require("mongoose");

const postUsageSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  month: {
    type: String,
    required: true,
    index: true
  },
  year: {
    type: Number,
    required: true,
    index: true
  },
  postCount: {
    type: Number,
    default: 0
  },
  platform: {
    type: String,
    enum: ['instagram', 'facebook', 'twitter', 'linkedin'],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient queries
postUsageSchema.index({ userId: 1, month: 1, year: 1, platform: 1 });

const PostUsage = mongoose.model("PostUsage", postUsageSchema);

module.exports = PostUsage;
