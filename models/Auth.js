const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const authSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
  },

  email: {
    required: true,
    type: String,
  },

  password: {
    required: true,
    type: String,
  },

  bio: {
    type: String,
  },

  image: {
    type: String,
  },

  challenge: {
    challengeId: {
      type: String,
    },
    challengeName: {
      type: String,
    },
    challengeDateStart: {
      type: Date,
      default: new Date(),
    },
    completed: {
      type: Number,
    },
    total: {
      type: Number,
    },
    status: {
      type: String,
    },
    mediaType: {
      type: String,
    },
    started: {
      type: Date,
    },
    points: {
      type: Number,
    },
    endDate: {
      type: Date,
    },
    type: {
      type: String,
      enum: ["count", "date"],
      default: "count",
    },
    days: {
      type: Number,
    },
    dailyCompletions: [
      {
        date: Date,
        completed: Boolean,
      },
    ],
  },

  completedChallenges: [
    {
      challengeId: {
        type: String,
      },
      challengeName: {
        type: String,
      },
      challengeDateStart: {
        type: Date,
        default: new Date(),
      },
      completed: {
        type: Number,
      },
      total: {
        type: Number,
      },
      status: {
        type: String,
      },
      mediaType: {
        type: String,
      },
      started: {
        type: Date,
      },
      points: {
        type: Number,
      },
      endDate: {
        type: Date,
      },
    },
  ],
  userContent: {
    userImages: [
      {
        image: {
          type: String,
        },
        date: {
          type: Date,
          default: new Date(),
        },
      },
    ],
    userVideos: [
      {
        video: {
          type: String,
        },
        date: {
          type: Date,
          default: new Date(),
        },
      },
    ],
  },

  category: {
    type: String,
  },
  niche: {
    type: String,
  },
  socialPoints: {
    type: Number,
    default: 0,
  },
  totalPoints: {
    type: Number,
  },
  subscriptionType: {
    type: String,
    default: "free",
  },
  stripeCustomerId: {
    type: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true // This will automatically add createdAt and updatedAt fields
});

authSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }

  next();
});

const Auth = new mongoose.model("auth", authSchema);

module.exports = Auth;
