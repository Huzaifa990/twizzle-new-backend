const mongoose = require('mongoose');

const HashtagsSchema = new mongoose.Schema({
    hashtag: {
        type: String,
    },
    count: {
        type: Number,
    },
    niche: {
        type: String,
    },
    category: {
        type: String,
    },

    userId: {
        type: String
    }
});

module.exports = mongoose.model('Hashtags', HashtagsSchema);