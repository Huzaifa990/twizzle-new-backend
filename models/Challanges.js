const mongoose = require("mongoose");

const challengesSchema = new mongoose.Schema({
    challenge: {
        type: String,
        required: true
    },
    total: {
        type: Number,
        required: true,
        min: 1
    },
    points: {
        type: Number,
        required: true,
        min: 1
    },
    type: {
        type: String,
        enum: ['count', 'date', 'hashtag', 'followers'],
        default: 'count'
    },
    days: {
        type: Number,
        min: 1
    },
    mediaType: {
        type: String,
        enum: ['any', 'text', 'image', 'video'],
        default: 'any'
    },
    category: {
        type: String,
        required: true
    },
    niche: {
        type: String
    },
    createdBy: {
        type: String, // User ID who created this challenge
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },
    description: {
        type: String
    },
    requirements: {
        type: String // Additional requirements or instructions
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
})

// Middleware to update the updatedAt field
challengesSchema.pre('save', function(next) {
    this.updatedAt = new Date();
    next();
});

challengesSchema.pre('findOneAndUpdate', function(next) {
    this.set({ updatedAt: new Date() });
    next();
});

const Challenge = new mongoose.model("challenges", challengesSchema);

module.exports = Challenge;