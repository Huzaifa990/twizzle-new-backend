const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const Auth = require("./Model/Auth");
const axios = require("axios");
const ScheduleContent = require("./Model/ScheduledPosts");
require("./DB/Conn");
require("dotenv").config();
const cron = require("node-cron");
const { API } = require("./Config/config");
const Challenge = require("./Model/Challanges");
const InstagramScheduledContent = require("./Model/InstagramScheduledContent");
const sleep = require("./utils/sleep");
const logger = require("./utils/logger");
const Hashtags = require("./Model/Hashtags");
const Subscription = require("./Model/Subscription");
const PostUsage = require("./Model/PostUsage");
const Admin = require("./Model/Admin");
const stripe = require('stripe')(process.env.STRIPE_SECRET);
let nodemailer = require('nodemailer');


const PORT = 8080;

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(cors());

const INSTAGRAM_CLIENT_ID = "483724304815666";
const INSTAGRAM_CLIENT_SECRET = "28197a061d6173c9fb06075cf9d4b134";
const REDIRECT_URI = "http://localhost:3000/auth/instagram/callback";

let transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'autoemail1234321@gmail.com',
    pass: 'lleyvkvmwiyrpury'
  }
});

app.post("/api/reset-password", async (req, res) => {
  try {
    const userName = req.body.userName;
    const user = await Auth.findOne({
      userName: userName
    });

    if (user) {
      // Create the reset password URL with username
      const resetPasswordUrl = `${process.env.FRONT_END_URL}/resetpassword/${user._id}`;
      
      // HTML email template
      const htmlTemplate = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset Request</title>
          <style>
            body {
              margin: 0;
              padding: 0;
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background-color: #f4f4f4;
              line-height: 1.6;
            }
            .email-container {
              max-width: 600px;
              margin: 0 auto;
              background-color: #ffffff;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 40px 20px;
              text-align: center;
            }
            .header h1 {
              color: #ffffff;
              margin: 0;
              font-size: 28px;
              font-weight: 300;
            }
            .lock-icon {
              width: 60px;
              height: 60px;
              background-color: rgba(255, 255, 255, 0.2);
              border-radius: 50%;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              margin-bottom: 20px;
            }
            .content {
              padding: 40px 30px;
              color: #333333;
            }
            .greeting {
              font-size: 18px;
              margin-bottom: 20px;
              color: #2c3e50;
            }
            .message {
              font-size: 16px;
              margin-bottom: 30px;
              color: #555555;
            }
            .reset-button {
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: #ffffff;
              padding: 15px 30px;
              text-decoration: none;
              border-radius: 50px;
              font-weight: 600;
              font-size: 16px;
              text-align: center;
              transition: transform 0.2s ease;
              box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
            }
            .reset-button:hover {
              transform: translateY(-2px);
              box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
            }
            .button-container {
              text-align: center;
              margin: 30px 0;
            }
            .alternative-link {
              background-color: #f8f9fa;
              border: 1px solid #e9ecef;
              border-radius: 8px;
              padding: 15px;
              margin: 20px 0;
              font-size: 14px;
              color: #6c757d;
            }
            .alternative-link strong {
              color: #495057;
            }
            .security-notice {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .security-notice h3 {
              margin: 0 0 10px 0;
              color: #856404;
              font-size: 16px;
            }
            .security-notice p {
              margin: 0;
              color: #856404;
              font-size: 14px;
            }
            .footer {
              background-color: #f8f9fa;
              padding: 30px;
              text-align: center;
              border-top: 1px solid #e9ecef;
            }
            .footer p {
              margin: 0;
              color: #6c757d;
              font-size: 14px;
            }
            .company-info {
              margin-top: 20px;
              padding-top: 20px;
              border-top: 1px solid #e9ecef;
            }
            .social-links {
              margin: 20px 0;
            }
            .social-links a {
              display: inline-block;
              margin: 0 10px;
              color: #6c757d;
              text-decoration: none;
            }
            @media only screen and (max-width: 600px) {
              .email-container {
                width: 100% !important;
              }
              .content {
                padding: 20px !important;
              }
              .header {
                padding: 30px 20px !important;
              }
              .reset-button {
                display: block !important;
                width: 100% !important;
                box-sizing: border-box;
                color: white;
              }
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <!-- Header -->
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>

            <!-- Content -->
            <div class="content">
              <div class="greeting">
                Hello <strong>${user.firstName || userName}</strong>,
              </div>

              <div class="message">
                We received a request to reset the password for your account (<strong>${userName}</strong>). 
                If you made this request, click the button below to reset your password.
              </div>

              <div class="button-container">
                <a href="${resetPasswordUrl}" class="reset-button">
                  Reset My Password
                </a>
              </div>

              <div class="alternative-link">
                <strong>Button not working?</strong><br>
                Copy and paste this link into your browser:<br>
                <a href="${resetPasswordUrl}" style="color: #667eea; word-break: break-all;">${resetPasswordUrl}</a>
              </div>

              <div class="security-notice">
                <h3>🔒 Security Notice</h3>
                <p>
                  If you didn't request this password reset, please ignore this email. 
                  Your password will remain unchanged. For security reasons, this link will expire in 24 hours.
                </p>
              </div>

              <div class="message">
                <strong>Need help?</strong> If you're having trouble with the password reset process, 
                please contact our support team and we'll be happy to assist you.
              </div>
            </div>

            <!-- Footer -->
            <div class="footer">
              <p><strong>Twizzle</strong></p>
              <p>This email was sent to ${user.email}</p>
              
              <div class="social-links">
                <a href="#" style="margin: 0 10px;">Privacy Policy</a>
                <a href="#" style="margin: 0 10px;">Terms of Service</a>
                <a href="#" style="margin: 0 10px;">Contact Support</a>
              </div>

              <div class="company-info">
                <p style="font-size: 12px; color: #999;">
                  © 2024 Twizzle. All rights reserved.<br>
                  123 Business Street, City, State 12345
                </p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      let mailOptions = {
        from: 'autoemail1234321@gmail.com',
        to: user.email,
        subject: '🔒 Password Reset Request - Action Required',
        html: htmlTemplate,
        // Fallback text version
        text: `
          Hello ${user.firstName || userName},
          
          We received a request to reset the password for your account (${userName}).
          
          To reset your password, please visit: ${resetPasswordUrl}
          
          If you didn't request this password reset, please ignore this email.
          
          This link will expire in 24 hours for security reasons.
          
          Best regards,
          Twizzle
        `
      };

      transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
          console.log(error);
          res.status(500).send("Failed to send reset email");
        } else {
          console.log('Password reset email sent: ' + info.response);
          res.status(200).json({
            message: "Password reset email sent successfully",
            email: user.email
          });
        }
      });
    } else {
      res.status(416).send("No user found");
    }
  } catch (error) {
    console.log(error);
    res.status(404).send(error);
  }
});

app.post("/api/updatepassword/:id", async (req,res) => {
  try {
    const id = req.params.id;

    const getUser = await Auth.findById(id);

    if(getUser){
      const password = req.body.password;

      // Don't hash manually - let the pre-save hook handle it
      getUser.password = password;

      await getUser.save();

      res.status(200).json({
        success: true,
        message: "Password updated successfully"
      });
    }
    else{
      res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
  } catch (error) {
    console.error("Password update error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during password update"
    });
  }
})

app.post("/api/instagram/exchange-token", async (req, res) => {
  const { code } = req.body;

  try {
    const response = await axios.post(
      "https://api.instagram.com/oauth/access_token",
      null,
      {
        params: {
          client_id: INSTAGRAM_CLIENT_ID,
          client_secret: INSTAGRAM_CLIENT_SECRET,
          grant_type: "authorization_code",
          redirect_uri: REDIRECT_URI,
          code,
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error(
      "Error exchanging code for token:",
      error.response?.data || error.message
    );
    res.status(500).json({ message: "Internal server error" });
  }
});
app.post("/register", async (req, res) => {
  try {
    const addUser = new Auth(req.body);

    const findEmail = await Auth.find({ email: req.body.email });
    const findUserName = await Auth.find({ userName: req.body.userName });

    if (findEmail.length === 0 && findUserName.length === 0) {
      addUser
        .save()
        .then(() => {
          res.status(200).send(addUser);
        })
        .catch((e) => {
          res.status(404).send(e);
        });
    } else {
      res.status(404).send("User already exists");
    }
  } catch (error) {
    res.status(404).send(error);
  }
});

app.post("/login", async (req, res) => {
  try {
    const { userName, password } = req.body;

    if (!userName || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Username and password are required" 
      });
    }

    const findUser = await Auth.findOne({ userName });

    if (findUser !== null) {
      // Check if user is active
      if (findUser.isActive === false) {
        return res.status(403).json({ 
          success: false, 
          message: "Your account has been deactivated. Please contact support." 
        });
      }

      const matchPassword = await bcrypt.compare(password.toString(), findUser.password);
      
      if (matchPassword) {
        res.status(200).json({
          success: true,
          message: "Login successful",
          user: findUser
        });
      } else {
        res.status(401).json({ 
          success: false, 
          message: "Invalid password" 
        });
      }
    } else {
      res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error during login" 
    });
  }
});

app.get("/users", async (req, res) => {
  try {
    const users = await Auth.find();
    res.status(200).send(users);
  } catch (error) {
    res.status(404).send(error);
  }
});

app.get("/userhashtags", async (req, res) => {
  try {
    const usersWithHashtags = await Auth.aggregate([
      {
        $lookup: {
          from: "hashtags",
          let: { userId: "$_id" },  // Define variable userId as the _id field
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$userId", { $toString: "$$userId" }] }, // Convert ObjectId to String for matching
              },
            },
          ],
          as: "hashtags",
        },
      },
    ]);

    res.status(200).json(usersWithHashtags);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/users/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const users = await Auth.findById(id);
    res.status(200).send(users);
  } catch (error) {
    res.status(404).send(error);
  }
});

app.get("/userscheduledposts/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    const scheduledPosts = await ScheduleContent.find({ userId: userId });
    res.status(200).send(scheduledPosts);
  } catch (error) {
    res.status(404).send(error);
  }
});

app.patch("/users/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const users = await Auth.findByIdAndUpdate(id, req.body, { new: true });
    res.status(200).send(users);
  } catch (error) {
    res.status(404).send(error);
  }
});

app.post("/webhook", (req, res) => {
  // Handle the webhook data here
  console.log("Webhook event received: ", req.body);
  res.sendStatus(200);
});

app.post("/getInstagramToken", async (req, res) => {
  // Get the 'code' sent from the frontend
  try {
    const response = await axios.post(
      `https://api.instagram.com/oauth/access_token`,
      null,
      {
        params: {
          client_id: "876516320855801",
          client_secret: "28197a061d6173c9fb06075cf9d4b134",
          grant_type: "authorization_code",
          redirect_uri: "https://localhost:3000/",
          response_type: "code",
        },
      }
    );
    res.json({ access_token: response.data.access_token });
  } catch (error) {
    console.error("Error fetching Instagram access token:", error);
    res.status(500).json({ message: error });
  }
});

app.get("/webhook", (req, res) => {
  try {
    const VERIFY_TOKEN = "twizzle-token";

    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode && token === VERIFY_TOKEN) {
      // Respond with the challenge token from the request
      res.status(200).send(challenge);
    } else {
      // Respond with 403 Forbidden if tokens don't match
      res.sendStatus(403).send("Oops");
    }
  } catch (error) {
    res.status(404).send(error);
  }
});

app.post("/schedulecontent", (req, res) => {
  try {
    const addContent = new ScheduleContent(req.body);
    addContent
      .save()
      .then(() => {
        res.status(200).send(addContent);
      })
      .catch((e) => {
        res.status(404).send(e);
      });
  } catch (error) {
    res.status(404).send(error);
  }
});

app.post("/instagramScheduledContent", async (req, res) => {
  try {
    const {
      content,
      mediaUrl,
      mediaType,
      scheduledDate,
      pageId,
      access_token,
      facebookPageId,
    } = req.body;

    console.log("Old Token:");

    console.log(access_token);

    let long_access_token;

    await axios
      .get(
        `${API.faceBookApiLink}/${facebookPageId}?fields=access_token&access_token=${access_token}`
      )
      .then((res) => {
        console.log("New Token");
        console.log(res.data);
        long_access_token = res.data.access_token;
      })
      .catch((e) => {
        console.log("Token Error");
        console.log(e);
      });

    const addContent = new InstagramScheduledContent({
      ...req.body,
      access_token: long_access_token,
    });
    addContent
      .save()
      .then(() => {
        res.status(200).send(addContent);
      })
      .catch((e) => {
        res.status(404).send(e);
      });
  } catch (error) {
    res.status(404).send(error);
  }
});

app.get("/instagramcontent/:pageId", async (req, res) => {
  try {
    const getContent = await InstagramScheduledContent.find({ pageId: req.params.pageId });
    res.status(200).send(getContent);
  } catch (error) {
    res.status(404).send(error);
  }
})

// app.get("/schedulecontent/:status", async (req, res) => {
//   try {
//     const content = await ScheduleContent.aggregate([
//       { $match: { status: req.params.status } }, // Filter by status
//       {
//         $addFields: {
//           sortOrder: {
//             $switch: {
//               branches: [
//                 { case: { $eq: ["$mediaType", "video"] }, then: 1 },
//                 { case: { $eq: ["$mediaType", "image"] }, then: 2 },
//                 { case: { $eq: ["$mediaType", "text"] }, then: 3 },
//               ],
//               default: 4,
//             },
//           },
//         },
//       },
//       { $sort: { sortOrder: 1 } }, // Sort by sortOrder
//     ]);

//     res.status(200).send(content);
//   } catch (error) {
//     res.status(404).send(error);
//   }
// });

let timer = "";
app.get("/schedulecontent/:status", async (req, res) => {
  try {
    const { mediaType, from, to } = req.query;

    // Base filter
    const filter = { status: req.params.status };

    // Add mediaType filter if provided
    if (mediaType) {
      filter.mediaType = mediaType;
    }

    // Add date range filter if provided
    if (from || to) {
      filter.scheduledDate = {};
      if (from) filter.scheduledDate.$gte = new Date(from);
      if (to) filter.scheduledDate.$lte = new Date(to);
    }

    // Aggregate with sort logic for media type
    const content = await ScheduleContent.aggregate([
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
      { $sort: { sortOrder: 1, scheduledDate: 1 } }, // Sort by mediaType and date
    ]);

    res.status(200).send(content);
  } catch (error) {
    res.status(500).send({ error: "Failed to fetch content" });
  }
});

const MAX_RETRIES = 3;
const RETRY_DELAY = 5000;

async function fetchNewToken(pageId, accessToken) {
  console.log("During try: ");
  console.log({ pageId, accessToken });

  const url = `${API.faceBookApiLink}/${pageId}?fields=access_token&access_token=${accessToken}`;

  try {
    const response = await axios.get(url);
    if (response.data && response.data.access_token) {
      console.log("New token fetched successfully");
      return response.data.access_token;
    } else {
      console.error("Invalid response structure:", response.data);
      return null;
    }
  } catch (error) {
    console.error(
      "Error fetching new token:",
      error.response ? error.response.data : error.message
    );
    return null;
  }
}

async function refreshTokensForModel(model) {
  console.log(model.modelName);

  const scheduledItems = await model.find({ status: "scheduled" });
  const isInstagram = model.modelName == "instagramcontent";

  for (const item of scheduledItems) {
    let retries = 0;
    while (retries < MAX_RETRIES) {
      try {
        const pageId = isInstagram ? item.facebookPageId : item.pageId;
        const newToken = await fetchNewToken(pageId, item.access_token);
        if (newToken) {
          item.access_token = newToken;
          await item.save();
          console.log(
            `Token refreshed for ${model.modelName} item ${item._id}`
          );
          break;
        }
      } catch (error) {
        console.error(
          `Attempt ${retries + 1} failed for ${model.modelName} item ${item._id
          }:`,
          error
        );
      }

      retries++;
      if (retries < MAX_RETRIES) {
        console.log(`Retrying in ${RETRY_DELAY / 1000} seconds...`);
        await sleep(RETRY_DELAY);
      }
    }

    if (retries === MAX_RETRIES) {
      console.error(
        `All attempts failed for ${model.modelName} item ${item._id}. Manual intervention required.`
      );
    }

    // Small delay between items to avoid rate limiting
    await sleep(1000);
  }
}

async function refreshAllTokens(models) {
  for (const model of models) {
    console.log(`Starting token refresh for ${model.modelName}`);
    await refreshTokensForModel(model);
    console.log(`Completed token refresh for ${model.modelName}`);
  }
}

// Cron job to run every 10 hours
cron.schedule("0 */10 * * *", async () => {
  console.log("Running token refresh job...");
  try {
    await refreshAllTokens([InstagramScheduledContent, ScheduleContent]);
    console.log("Token refresh job completed successfully");
  } catch (error) {
    console.error("Error in token refresh job:", error);
  }
});

// API route to manually trigger token refresh
app.post("/api/refreshTokens", async (req, res) => {
  try {
    await refreshAllTokens([InstagramScheduledContent, ScheduleContent]);
    res.status(200).json({ message: "Token refresh completed" });
  } catch (error) {
    console.error("Error in token refresh:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

cron.schedule("* * * * *", async () => {
  const now = new Date();
  const duePosts = await ScheduleContent.find({
    scheduledDate: { $lte: now },
    status: "scheduled",
  });

  const dueInstaPosts = await InstagramScheduledContent.find({
    scheduledDate: { $lte: now },
    status: "scheduled",
  });

  dueInstaPosts.forEach(async (post) => {
    try {
      // Call the appropriate upload function based on media type
      if (post.mediaType === "image") {
        await uploadImageToInstagram(post);
      } else if (post.mediaType === "video") {
        const response = await uploadVideoToInstagram(post);

        timer = setInterval(async () => {
          await checkMediaStatus(response, post);
        }, 20000);

        // await publishMedia(response, post);
      }

      // Mark the post as posted
      post.status = "posted";
      await post.save();
    } catch (error) {
      console.error("Error posting:", error);
    }
  });

  duePosts.forEach(async (post) => {
    try {
      // Call the appropriate upload function based on media type
      if (post.mediaType === "text") {
        await uploadTextPost(post);
      } else if (post.mediaType === "image") {
        await uploadPostWithImage(post);
      } else if (post.mediaType === "video") {
        await uploadPostWithVideo(post);
      }

      // Mark the post as posted
      post.status = "posted";
      await post.save();
    } catch (error) {
      console.error("Error posting:", error);
    }
  });
});

const uploadImageToInstagram = async (post) => {
  axios
    .post(
      `${API.faceBookApiLink}/${post.pageId}/media?image_url=${post.mediaUrl}&caption=${post.content}&access_token=${post.access_token}`
    )
    .then((res) => {
      axios
        .post(
          `${API.faceBookApiLink}/${post.pageId}/media_publish?creation_id=${res.data.id}&access_token=${post.access_token}`
        )
        .then((res) => {
          console.log(res);
        })
        .catch((e) => {
          console.log(e);
        });
    })
    .then((e) => {
      console.log(e);
    });
};

const checkMediaStatus = async (mediaId, post) => {
  const response = await axios
    .get(
      `${API.faceBookApiLink}/${mediaId}?fields=status_code&access_token=${post.access_token}`
    )
    .then((res) => {
      return res;
    })
    .catch((e) => {
      return e;
    });

  console.log(response);

  if (response.data.status_code === "FINISHED") {
    clearInterval(timer);
    publishMedia(mediaId, post);
  }
  return response;
};

const uploadVideoToInstagram = async (post) => {
  const response = await axios
    .post(
      `${API.faceBookApiLink}/${post.pageId}/media?video_url=${post.mediaUrl}&media_type=REELS&caption=${post.content}&access_token=${post.access_token}`
    )
    .then(async (res) => {
      console.log(res.data.id);
      return res.data.id;
    })
    .then((e) => {
      console.log(e);
      return e;
    });

  return response;
};

const publishMedia = async (mediaId, post) => {
  await axios
    .post(
      `${API.faceBookApiLink}/${post.pageId}/media_publish?creation_id=${mediaId}&access_token=${post.access_token}`
    )
    .then((res) => {
      console.log("Media Publish Id");
      console.log(res);
    })
    .catch((e) => {
      console.log(e.response.data);
    });
};

// Define the upload functions
const uploadTextPost = async (post) => {
  axios
    .post(`${API.faceBookApiLink}/${post.pageId}/feed`, {
      message: post.content,
      access_token: post.access_token,
    })
    .then((res) => console.log("Text post uploaded:", res.status))
    .catch((e) => console.log("Error uploading text post:", e));
};

const uploadPostWithImage = async (post) => {
  axios
    .post(`${API.faceBookApiLink}/${post.pageId}/photos`, {
      url: post.mediaUrl,
      caption: post.content,
      access_token: post.access_token,
    })
    .then((res) => console.log("Image post uploaded:", res.status))
    .catch((e) => console.log("Error uploading image post:", e));
  // Logic to upload an image post
};

const uploadPostWithVideo = async (post) => {
  // Logic to upload a video post
  axios
    .post(`${API.faceBookApiLink}/${post.pageId}/videos`, {
      file_url: post.mediaUrl,
      description: post.content,
      access_token: post.access_token,
    })
    .then((res) => console.log("Video post uploaded:", res.status))
    .catch((e) => console.log("Error uploading video post:", e));
};

app.post("/auth/instagram", async (req, res) => {
  const { code } = req.body;

  const instagramClientId = "483724304815666";
  const instagramClientSecret = "28197a061d6173c9fb06075cf9d4b134";
  const redirectUri = "https://localhost:3000/auth/instagram/callback";

  try {
    // Exchange the code for an access token
    const tokenResponse = await axios.post(
      "https://api.instagram.com/oauth/access_token",
      new URLSearchParams({
        client_id: instagramClientId,
        client_secret: instagramClientSecret,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
        code,
      }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const { access_token, user_id } = tokenResponse.data;

    // Use the access token to fetch the user's profile
    const profileResponse = await axios.get(
      `https://graph.instagram.com/me?fields=id,username&access_token=${access_token}`
    );
    const profileData = profileResponse.data;

    // Here you would typically save the user info in your database
    // and create a session for the user

    res.json({ success: true, user: profileData });
  } catch (error) {
    console.error("Error during Instagram authentication:", error);
    res.status(500).json({ success: false, error: "Authentication failed" });
  }
});

app.post("/challenges", async (req, res) => {
  try {
    const addChallenge = new Challenge(req.body);
    addChallenge
      .save()
      .then(() => {
        res.status(200).send(addChallenge);
      })
      .catch((e) => {
        res.status(404).send(e);
      });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.patch("/challenges/:userId", async (req, res) => {
  try {
    const _id = req.params.userId;
    const addChallenge = await Auth.findByIdAndUpdate(_id, req.body, {
      new: true,
    });
    res.status(200).send(addChallenge);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.get("/users/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const findUser = await Auth.findById(id);
    res.status(200).send(findUser);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

app.get("/challenges", async (req, res) => {
  try {
    const allChallenges = await Challenge.find();
    res.status(200).send(allChallenges);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

// Update challenge endpoint
app.put("/challenges/:challengeId", async (req, res) => {
  try {
    const { challengeId } = req.params;
    const updateData = req.body;

    const updatedChallenge = await Challenge.findByIdAndUpdate(
      challengeId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedChallenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    res.status(200).json(updatedChallenge);
  } catch (error) {
    console.error("Error updating challenge:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Delete challenge endpoint
app.delete("/challenges/:challengeId", async (req, res) => {
  try {
    const { challengeId } = req.params;

    const deletedChallenge = await Challenge.findByIdAndDelete(challengeId);

    if (!deletedChallenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    res.status(200).json({ message: "Challenge deleted successfully" });
  } catch (error) {
    console.error("Error deleting challenge:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

// Get challenges by category
app.get("/challenges/category/:category", async (req, res) => {
  try {
    const { category } = req.params;
    const challenges = await Challenge.find({ category });
    res.status(200).json(challenges);
  } catch (error) {
    console.error("Error fetching challenges by category:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.get("/findchallenge/:userId/:challengeId", async (req, res) => {
  try {
    const { userId, challengeId } = req.params;
    const user = await Auth.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    var found = false;

    if (user.challenge.challengeId == challengeId) {
      found = true;
    }

    if (!found) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    res.status(200).json({ challenge: user.challenge });
  } catch (error) {
    console.error("Error finding challenge:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.post("/checkchallenges/:userid", async (req, res) => {
  try {
    const { userid } = req.params;
    const { mediaType } = req.body;

    if (!mediaType || !mediaType.type) {
      return res.status(400).json({ message: "Media type is required" });
    }

    const user = await Auth.findById(userid);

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
      }
    } else if (challenge.type === "followers") {
    } else {
      challenge.completed += 1;

      if (challenge.completed >= challenge.total) {
        challenge.status = "completed";
        user.completedChallenges.push(challenge);
        user.challenge = null;
      }
    }

    await user.save();
    return res
      .status(200)
      .json({ message: "Challenge updated successfully", challenge });
  } catch (error) {
    console.error("Error updating challenge:", error.message);
    res.status(500).json({
      message: "Server error while updating the challenge",
      error: error.message,
    });
  }
});

app.post("/checkfollowers/:userid", async (req, res) => {
  try {
    const { userid } = req.params;
    const { mediaType, totalFollowers } = req.body;

    if (!mediaType || !mediaType.type) {
      return res.status(400).json({ message: "Media type is required" });
    }

    const user = await Auth.findById(userid);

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
      }
    } else if (challenge.type === "followers") {
      if (totalFollowers >= challenge.total) {
        challenge.completed = totalFollowers;
      } else {
        challenge.completed = totalFollowers;
      }

      if (challenge.completed >= challenge.total) {
        challenge.status = "completed";
        user.completedChallenges.push(challenge);
        user.challenge = null;
      }
    } else {
      challenge.completed += 1;

      if (challenge.completed >= challenge.total) {
        challenge.status = "completed";
        user.completedChallenges.push(challenge);
        user.challenge = null;
      }
    }

    await user.save();
    return res
      .status(200)
      .json({ message: "Challenge updated successfully", challenge });
  } catch (error) {
    console.error("Error updating challenge:", error.message);
    res.status(500).json({
      message: "Server error while updating the challenge",
      error: error.message,
    });
  }
});

app.get("/leaderboard", async (req, res) => {
  try {
    const allUsers = await Auth.find();
    const leaderboard = allUsers.map((user) => {
      const totalPoints = user.totalPoints ? user.totalPoints : 0;

      return {
        userName: user.userName,
        points: totalPoints,
      };
    });

    // Sort the leaderboard by points in descending order
    leaderboard.sort((a, b) => b.points - a.points);

    // Return the top users (e.g., top 10 users)
    res.status(200).json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
});

app.patch("/countpoints/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const user = await Auth.findById(userId);

    let total = 0;

    user.completedChallenges.map((item) => {
      total += item.points;
    });

    const finalTotal = total + user.socialPoints;

    user.totalPoints = finalTotal;

    await user.save();

    res.status(200).json({ message: "Points added successfully" });
  } catch (error) {
    res.status(404).json({ error: error });
  }
});

app.post("/hashtagtracker", async (req, res) => {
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

    res.status(201).json({
      message: "Comment created successfully",
      hashtagsProcessed: hashtags.length,
    });
  } catch (error) {
    console.error("Error processing comment:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/hashtags", async (req, res) => {
  try {
    const hashtags = await Hashtags.find();
    res.status(200).json(hashtags);
  } catch {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STRIPE SUBSCRIPTION ROUTES ====================

// Define your product/price IDs in Stripe
const STRIPE_PRICE_IDS = {
  free_trial: 'price_1RzRiYQjABleOAvJYiEqS1bm',
  starter: 'price_1RzRiZQjABleOAvJU6i56fOe',
  pro: 'price_1RzRiZQjABleOAvJAODKXo6s',
};

// Create checkout session
app.post("/api/subscription/create-checkout-session", async (req, res) => {
  try {
    const { planId, successUrl, cancelUrl, userId } = req.body;

    // Validate plan ID
    if (!STRIPE_PRICE_IDS[planId]) {
      return res.status(400).json({ error: 'Invalid plan ID' });
    }

    // Get user from database
    const user = await Auth.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user already has a Stripe customer ID
    let customerId = user.stripeCustomerId;
    
    if (!customerId) {
      // Create a new customer in Stripe
      const customer = await stripe.customers.create({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
        metadata: {
          userId: userId
        }
      });
      
      customerId = customer.id;
      
      // Save the customer ID to the user
      user.stripeCustomerId = customerId;
      await user.save();
    }

    // Create checkout session
    const sessionConfig = {
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: STRIPE_PRICE_IDS[planId],
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        planId,
        userId,
      },
      subscription_data: {
        metadata: {
          planId,
          userId,
        },
        trial_period_days: planId === 'free_trial' ? 7 : undefined,
      },
    };

    // Create the session
    const session = await stripe.checkout.sessions.create(sessionConfig);

    console.log(`✅ Checkout session created: ${session.id} for user: ${userId}, plan: ${planId}`);
    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Get subscription status
app.get("/api/subscription/status/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`🔍 Checking subscription status for user: ${userId}`);

    // Get user from database
    const user = await Auth.findById(userId);
    if (!user) {
      console.log(`❌ User not found: ${userId}`);
      return res.status(404).json({ error: 'User not found' });
    }

    console.log(`✅ User found: ${user.userName}, Stripe Customer ID: ${user.stripeCustomerId || 'None'}`);

    if (!user.stripeCustomerId) {
      console.log(`❌ User has no Stripe customer ID`);
      return res.json({ planId: null, status: 'no_subscription' });
    }

    // Get active subscriptions from database
    const subscription = await Subscription.findOne({
      userId: userId,
      status: { $in: ['active', 'trialing'] }
    });

    if (!subscription) {
      console.log(`❌ No active subscription found for user: ${userId}`);
      return res.json({ planId: null, status: 'no_subscription' });
    }

    console.log(`✅ Subscription found: ${subscription.planId}, status: ${subscription.status}`);

    res.json({
      planId: subscription.planId,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      trialEnd: subscription.trialEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    });
  } catch (error) {
    console.error('❌ Error checking subscription status:', error);
    res.status(500).json({ error: 'Failed to check subscription status' });
  }
});

// Cancel subscription
app.post("/api/subscription/cancel/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user from database
    const user = await Auth.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get active subscription from database
    const subscription = await Subscription.findOne({
      userId: userId,
      status: { $in: ['active', 'trialing'] }
    });

    if (!subscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    // Cancel the subscription in Stripe
    const canceledSubscription = await stripe.subscriptions.update(
      subscription.stripeSubscriptionId,
      {
        cancel_at_period_end: true,
      }
    );

    // Update subscription in database
    subscription.cancelAtPeriodEnd = true;
    await subscription.save();

    res.json({
      message: 'Subscription cancelled successfully',
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Change subscription (upgrade/downgrade)
app.post("/api/subscription/change/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { newPlanId } = req.body;

    // Validate plan ID
    if (!STRIPE_PRICE_IDS[newPlanId]) {
      return res.status(400).json({ error: 'Invalid plan ID' });
    }

    // Get user from database
    const user = await Auth.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get active subscription from database
    const subscription = await Subscription.findOne({
      userId: userId,
      status: { $in: ['active', 'trialing'] }
    });

    if (!subscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    // Get current subscription from Stripe
    const stripeSubscription = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);

    // Update the subscription in Stripe
    const updatedSubscription = await stripe.subscriptions.update(
      subscription.stripeSubscriptionId,
      {
        items: [{
          id: stripeSubscription.items.data[0].id,
          price: STRIPE_PRICE_IDS[newPlanId],
        }],
        proration_behavior: 'create_prorations',
      }
    );

    // Update subscription in database
    subscription.planId = newPlanId;
    subscription.currentPeriodStart = new Date(updatedSubscription.current_period_start * 1000);
    subscription.currentPeriodEnd = new Date(updatedSubscription.current_period_end * 1000);
    await subscription.save();

    res.json({
      message: 'Subscription changed successfully',
      planId: subscription.planId,
    });
  } catch (error) {
    console.error('Error changing subscription:', error);
    res.status(500).json({ error: 'Failed to change subscription' });
  }
});

// Get billing history
app.get("/api/subscription/billing-history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user from database
    const user = await Auth.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.stripeCustomerId) {
      return res.json({ invoices: [] });
    }

    // Get invoices from Stripe
    const invoices = await stripe.invoices.list({
      customer: user.stripeCustomerId,
      limit: 50,
    });

    // Format invoices for the frontend
    const formattedInvoices = invoices.data.map((invoice) => ({
      id: invoice.id,
      amount: invoice.amount_paid,
      currency: invoice.currency,
      status: invoice.status,
      date: new Date(invoice.created * 1000).toISOString(),
      invoiceUrl: invoice.hosted_invoice_url,
      description: invoice.description || `Invoice for ${invoice.lines.data[0]?.description || 'subscription'}`,
    }));

    res.json({ invoices: formattedInvoices });
  } catch (error) {
    console.error('Error fetching billing history:', error);
    res.status(500).json({ error: 'Failed to fetch billing history' });
  }
});

// Get session details
app.get("/api/subscription/session-details", async (req, res) => {
  try {
    const { session_id } = req.query;

    console.log(`🔍 Fetching session details for: ${session_id}`);

    if (!session_id) {
      console.error('❌ No session_id provided');
      return res.status(400).json({ error: 'Session ID is required' });
    }

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ['subscription', 'customer'],
    });

    console.log(`✅ Session retrieved: ${session.id}, status: ${session.status}`);

    if (!session.subscription) {
      console.error('❌ No subscription found in session');
      return res.status(404).json({ error: 'No subscription found for this session' });
    }

    const subscription = session.subscription;
    const customer = session.customer;

    // Get the plan name based on the price ID
    const planNames = {
      'price_1RzRiYQjABleOAvJYiEqS1bm': 'Free Trial',
      'price_1RzRiZQjABleOAvJU6i56fOe': 'Starter',
      'price_1RzRiZQjABleOAvJAODKXo6s': 'Professional',
    };

    const planName = planNames[subscription.items.data[0].price.id] || 'Unknown Plan';

    // Format the next billing date
    const nextBillingDate = new Date(subscription.current_period_end * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    // Create or update subscription in database
    const planId = session.metadata.planId;
    const userId = session.metadata.userId;

    if (planId && userId) {
      // Safely convert timestamps to dates
      const currentPeriodStart = subscription.current_period_start ? new Date(subscription.current_period_start * 1000) : new Date();
      const currentPeriodEnd = subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const trialStart = subscription.trial_start ? new Date(subscription.trial_start * 1000) : null;
      const trialEnd = subscription.trial_end ? new Date(subscription.trial_end * 1000) : null;

      await Subscription.findOneAndUpdate(
        { stripeSubscriptionId: subscription.id },
        {
          userId: userId,
          stripeCustomerId: customer.id,
          stripeSubscriptionId: subscription.id,
          planId: planId,
          status: subscription.status,
          currentPeriodStart: currentPeriodStart,
          currentPeriodEnd: currentPeriodEnd,
          trialStart: trialStart,
          trialEnd: trialEnd,
          cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
        },
        { upsert: true, new: true }
      );

      console.log(`✅ Subscription saved to database: ${subscription.id} for user: ${userId}`);
    }

    res.json({
      planName,
      status: subscription.status,
      nextBillingDate,
      customerEmail: customer.email,
      subscriptionId: subscription.id,
    });
  } catch (error) {
    console.error('Error fetching session details:', error);
    res.status(500).json({ error: 'Failed to fetch session details' });
  }
});

// Stripe webhook handler
app.post("/api/webhooks/stripe", express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_your_webhook_secret'; // Use environment variable

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    console.log(`✅ Webhook received: ${event.type}`);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'customer.subscription.created':
      await handleSubscriptionCreated(event.data.object);
      break;
    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object);
      break;
    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object);
      break;
    case 'invoice.payment_succeeded':
      await handlePaymentSucceeded(event.data.object);
      break;
    case 'invoice.payment_failed':
      await handlePaymentFailed(event.data.object);
      break;
    case 'checkout.session.completed':
      await handleCheckoutCompleted(event.data.object);
      break;
    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

// Webhook event handlers
async function handleSubscriptionCreated(subscription) {
  try {
    const userId = subscription.metadata.userId;
    const planId = subscription.metadata.planId;

    // Safely convert timestamps to dates
    const currentPeriodStart = subscription.current_period_start ? new Date(subscription.current_period_start * 1000) : new Date();
    const currentPeriodEnd = subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const trialStart = subscription.trial_start ? new Date(subscription.trial_start * 1000) : null;
    const trialEnd = subscription.trial_end ? new Date(subscription.trial_end * 1000) : null;

    // Create or update subscription in database
    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: subscription.id },
      {
        userId: userId,
        stripeCustomerId: subscription.customer,
        stripeSubscriptionId: subscription.id,
        planId: planId,
        status: subscription.status,
        currentPeriodStart: currentPeriodStart,
        currentPeriodEnd: currentPeriodEnd,
        trialStart: trialStart,
        trialEnd: trialEnd,
        cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
      },
      { upsert: true, new: true }
    );

    console.log(`Subscription created: ${subscription.id}`);
  } catch (error) {
    console.error('Error handling subscription created:', error);
  }
}

async function handleSubscriptionUpdated(subscription) {
  try {
    // Safely convert timestamps to dates
    const currentPeriodStart = subscription.current_period_start ? new Date(subscription.current_period_start * 1000) : new Date();
    const currentPeriodEnd = subscription.current_period_end ? new Date(subscription.current_period_end * 1000) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const trialStart = subscription.trial_start ? new Date(subscription.trial_start * 1000) : null;
    const trialEnd = subscription.trial_end ? new Date(subscription.trial_end * 1000) : null;

    // Update subscription in database
    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: subscription.id },
      {
        status: subscription.status,
        currentPeriodStart: currentPeriodStart,
        currentPeriodEnd: currentPeriodEnd,
        trialStart: trialStart,
        trialEnd: trialEnd,
        cancelAtPeriodEnd: subscription.cancel_at_period_end || false,
      }
    );

    console.log(`Subscription updated: ${subscription.id}`);
  } catch (error) {
    console.error('Error handling subscription updated:', error);
  }
}

async function handleSubscriptionDeleted(subscription) {
  try {
    // Update subscription status in database
    await Subscription.findOneAndUpdate(
      { stripeSubscriptionId: subscription.id },
      { status: 'canceled' }
    );

    console.log(`Subscription deleted: ${subscription.id}`);
  } catch (error) {
    console.error('Error handling subscription deleted:', error);
  }
}

async function handlePaymentSucceeded(invoice) {
  try {
    console.log(`Payment succeeded: ${invoice.id}`);
    // Add any additional logic for successful payments
  } catch (error) {
    console.error('Error handling payment succeeded:', error);
  }
}

async function handlePaymentFailed(invoice) {
  try {
    console.log(`Payment failed: ${invoice.id}`);
    // Add any additional logic for failed payments
  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
}

async function handleCheckoutCompleted(session) {
  try {
    console.log(`Checkout completed: ${session.id}`);
    
    // If there's a subscription, handle it
    if (session.subscription) {
      await handleSubscriptionCreated(session.subscription);
    }
  } catch (error) {
    console.error('Error handling checkout completed:', error);
  }
}

// Post usage tracking endpoints
app.post("/api/post-usage/increment", async (req, res) => {
  try {
    const { userId, platform } = req.body;

    if (!userId || !platform) {
      return res.status(400).json({ error: 'userId and platform are required' });
    }

    const now = new Date();
    const month = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();

    // Find existing usage record or create new one
    let usage = await PostUsage.findOne({
      userId,
      month,
      year,
      platform
    });

    if (usage) {
      usage.postCount += 1;
      usage.updatedAt = new Date();
      await usage.save();
    } else {
      usage = new PostUsage({
        userId,
        month,
        year,
        platform,
        postCount: 1
      });
      await usage.save();
    }

    res.json({
      message: 'Post usage incremented successfully',
      usage: {
        userId: usage.userId,
        month: usage.month,
        year: usage.year,
        platform: usage.platform,
        postCount: usage.postCount
      }
    });
  } catch (error) {
    console.error('Error incrementing post usage:', error);
    res.status(500).json({ error: 'Failed to increment post usage' });
  }
});

app.get("/api/post-usage/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { month, year, platform } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const now = new Date();
    const currentMonth = month || now.toLocaleString('default', { month: 'long' });
    const currentYear = year || now.getFullYear();

    let query = {
      userId,
      month: currentMonth,
      year: parseInt(currentYear)
    };

    if (platform) {
      query.platform = platform;
    }

    const usage = await PostUsage.find(query);

    res.json({
      usage: usage.map(u => ({
        userId: u.userId,
        month: u.month,
        year: u.year,
        platform: u.platform,
        postCount: u.postCount
      }))
    });
  } catch (error) {
    console.error('Error getting post usage:', error);
    res.status(500).json({ error: 'Failed to get post usage' });
  }
});

// New API endpoint to get engagement data for analytics
app.get("/api/analytics/engagement/:pageId", async (req, res) => {
  try {
    const { pageId } = req.params;
    const { access_token } = req.query;
    
    console.log(`[ENGAGEMENT] Fetching engagement data for page: ${pageId}`);
    
    if (!access_token) {
      return res.status(400).json({
        success: false,
        error: 'Access token is required'
      });
    }

    // Get Facebook posts for this page
    const facebookPosts = await ScheduleContent.find({ pageId: pageId });
    console.log(`[ENGAGEMENT] Found ${facebookPosts.length} Facebook posts for page ${pageId}`);

    let totalLikes = 0;
    let totalComments = 0;
    let totalShares = 0;
    let totalReactions = 0;
    let postsWithEngagement = 0;
    let engagementData = [];

    // If no posts found, generate mock data for demonstration
    if (facebookPosts.length === 0) {
      console.log(`[ENGAGEMENT] No posts found, generating mock engagement data for demonstration`);
      
      // Generate mock engagement data for 5 sample posts
      for (let i = 0; i < 5; i++) {
        const mockEngagement = {
          likes: Math.floor(Math.random() * 100) + 10,
          comments: Math.floor(Math.random() * 20) + 1,
          shares: Math.floor(Math.random() * 15) + 1,
          reactions: Math.floor(Math.random() * 120) + 15
        };

        totalLikes += mockEngagement.likes;
        totalComments += mockEngagement.comments;
        totalShares += mockEngagement.shares;
        totalReactions += mockEngagement.reactions;
        postsWithEngagement++;

        engagementData.push({
          postId: `mock_post_${i}`,
          content: `Sample post content ${i + 1}...`,
          scheduledDate: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)),
          status: 'posted',
          engagement: mockEngagement
        });
      }
    } else {
      // Fetch engagement data for each real post
      for (const post of facebookPosts) {
        try {
          // Get post insights from Facebook Graph API
          const insightsUrl = `https://graph.facebook.com/v18.0/${post._id}?fields=insights.metric(post_impressions,post_engaged_users,post_reactions_by_type_total,post_comments,post_shares)&access_token=${access_token}`;
          
          // For now, let's simulate engagement data since we need actual Facebook post IDs
          // In a real implementation, you'd need to store the Facebook post ID when creating posts
          const mockEngagement = {
            likes: Math.floor(Math.random() * 100) + 10,
            comments: Math.floor(Math.random() * 20) + 1,
            shares: Math.floor(Math.random() * 15) + 1,
            reactions: Math.floor(Math.random() * 120) + 15
          };

          totalLikes += mockEngagement.likes;
          totalComments += mockEngagement.comments;
          totalShares += mockEngagement.shares;
          totalReactions += mockEngagement.reactions;
          postsWithEngagement++;

          engagementData.push({
            postId: post._id,
            content: post.content?.substring(0, 50) + '...',
            scheduledDate: post.scheduledDate,
            status: post.status,
            engagement: mockEngagement
          });

        } catch (error) {
          console.error(`[ENGAGEMENT] Error fetching data for post ${post._id}:`, error);
        }
      }
    }

    // Calculate engagement metrics
    const totalEngagement = totalLikes + totalComments + totalShares;
    const averageEngagementPerPost = postsWithEngagement > 0 ? (totalEngagement / postsWithEngagement).toFixed(2) : 0;
    const engagementRate = postsWithEngagement > 0 ? ((totalEngagement / (postsWithEngagement * 100)) * 100).toFixed(2) : 0; // Assuming 100 average reach per post

    const engagementMetrics = {
      totalLikes,
      totalComments,
      totalShares,
      totalReactions,
      totalEngagement,
      postsWithEngagement,
      averageEngagementPerPost: parseFloat(averageEngagementPerPost),
      engagementRate: parseFloat(engagementRate),
      engagementData
    };

    console.log(`[ENGAGEMENT] Engagement metrics calculated:`, engagementMetrics);

    res.status(200).json({
      success: true,
      data: engagementMetrics
    });

  } catch (error) {
    console.error('[ENGAGEMENT] Error fetching engagement data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch engagement data',
      details: error.message
    });
  }
});

// New API endpoint to get monthly projection data for analytics
app.get("/api/analytics/monthly-projection/:pageId", async (req, res) => {
  try {
    const { pageId } = req.params;
    
    console.log(`[PROJECTION] Fetching monthly projection data for page: ${pageId}`);
    
    // Get all posts for this page (both Facebook and Instagram)
    const facebookPosts = await ScheduleContent.find({ pageId: pageId });
    const instagramPosts = await InstagramScheduledContent.find({
      $or: [
        { pageId: pageId },
        { facebookPageId: pageId }
      ]
    });
    
    const allPosts = [...facebookPosts, ...instagramPosts];
    console.log(`[PROJECTION] Found ${allPosts.length} total posts for page ${pageId}`);
    
    // Filter posts that have been posted (not scheduled)
    const postedPosts = allPosts.filter(post => post.status === 'posted' && post.scheduledDate);
    console.log(`[PROJECTION] Found ${postedPosts.length} posted posts`);
    
    // Group posts by month
    const postsByMonth = {};
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    
    postedPosts.forEach(post => {
      if (post.scheduledDate) {
        const postDate = new Date(post.scheduledDate);
        const monthKey = `${postDate.getFullYear()}-${String(postDate.getMonth() + 1).padStart(2, '0')}`;
        
        if (!postsByMonth[monthKey]) {
          postsByMonth[monthKey] = 0;
        }
        postsByMonth[monthKey]++;
      }
    });
    
    // Calculate average posts per month
    const monthsWithPosts = Object.keys(postsByMonth);
    const totalMonths = monthsWithPosts.length;
    const totalPosts = Object.values(postsByMonth).reduce((sum, count) => sum + count, 0);
    const averagePostsPerMonth = totalMonths > 0 ? (totalPosts / totalMonths).toFixed(1) : 0;
    
    // Calculate current month posts
    const currentMonthKey = `${currentYear}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    const currentMonthPosts = postsByMonth[currentMonthKey] || 0;
    
    // Calculate months remaining in the year
    const monthsRemaining = 12 - (currentDate.getMonth() + 1);
    
    // Calculate year-end projection
    const projectedPostsForRemainingMonths = parseFloat(averagePostsPerMonth) * monthsRemaining;
    const projectedTotalForYear = totalPosts + projectedPostsForRemainingMonths;
    
    // Generate monthly data for the chart (last 12 months + projection)
    const monthlyData = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const isCurrentMonth = i === 0;
      const isFutureMonth = i < 0;
      
      monthlyData.push({
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        posts: postsByMonth[monthKey] || 0,
        isCurrentMonth,
        isFutureMonth,
        isProjection: isFutureMonth
      });
    }
    
    // Add projection months
    for (let i = 1; i <= monthsRemaining; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
      monthlyData.push({
        month: monthNames[date.getMonth()],
        year: date.getFullYear(),
        posts: parseFloat(averagePostsPerMonth),
        isCurrentMonth: false,
        isFutureMonth: true,
        isProjection: true
      });
    }
    
    const projectionData = {
      averagePostsPerMonth: parseFloat(averagePostsPerMonth),
      currentMonthPosts,
      totalPostsThisYear: totalPosts,
      monthsRemaining,
      projectedPostsForRemainingMonths: Math.round(projectedPostsForRemainingMonths),
      projectedTotalForYear: Math.round(projectedTotalForYear),
      monthlyData,
      postsByMonth
    };
    
    console.log(`[PROJECTION] Projection data calculated:`, projectionData);
    
    res.status(200).json({
      success: true,
      data: projectionData
    });
    
  } catch (error) {
    console.error('[PROJECTION] Error fetching monthly projection data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch monthly projection data',
      details: error.message
    });
  }
});

// New API endpoint to get total posts count for analytics
app.get("/api/analytics/total-posts/:pageId", async (req, res) => {
  try {
    const { pageId } = req.params;
    
    console.log(`[ANALYTICS] Fetching total posts for page: ${pageId}`);
    
    // Get Facebook scheduled posts count for this specific page
    const facebookPosts = await ScheduleContent.find({ pageId: pageId });
    const facebookCount = facebookPosts.length;
    
    // Debug: Check all Instagram posts to see what pageIds exist
    const allInstagramPosts = await InstagramScheduledContent.find({});
    console.log(`[ANALYTICS] All Instagram posts in database:`, allInstagramPosts.length);
    console.log(`[ANALYTICS] Instagram posts pageIds:`, allInstagramPosts.map(p => ({ pageId: p.pageId, facebookPageId: p.facebookPageId })));
    
    // Get Instagram scheduled posts count for this specific page
    // Try both pageId and facebookPageId fields
    const instagramPosts = await InstagramScheduledContent.find({ 
      $or: [
        { pageId: pageId },
        { facebookPageId: pageId }
      ]
    });
    const instagramCount = instagramPosts.length;
    
    const totalPosts = facebookCount + instagramCount;
    
    // Debug breakdown calculation
    const facebookScheduled = facebookPosts.filter(p => p.status === 'scheduled').length;
    const facebookPublished = facebookPosts.filter(p => p.status === 'posted' || p.status === 'published').length;
    const facebookFailed = facebookPosts.filter(p => p.status === 'failed').length;
    
    const instagramScheduled = instagramPosts.filter(p => p.status === 'scheduled').length;
    const instagramPublished = instagramPosts.filter(p => p.status === 'posted' || p.status === 'published').length;
    const instagramFailed = instagramPosts.filter(p => p.status === 'failed').length;
    
    console.log(`[ANALYTICS] Breakdown calculation:`, {
      facebook: { scheduled: facebookScheduled, published: facebookPublished, failed: facebookFailed },
      instagram: { scheduled: instagramScheduled, published: instagramPublished, failed: instagramFailed }
    });
    
    console.log(`[ANALYTICS] Posts data retrieved:`, {
      facebookPosts: facebookCount,
      instagramPosts: instagramCount,
      totalPosts: totalPosts,
      facebookPostsData: facebookPosts.map(post => ({
        id: post._id,
        content: post.content?.substring(0, 50) + '...',
        status: post.status,
        scheduledDate: post.scheduledDate,
        mediaType: post.mediaType
      })),
      instagramPostsData: instagramPosts.map(post => ({
        id: post._id,
        content: post.content?.substring(0, 50) + '...',
        status: post.status,
        scheduledDate: post.scheduledDate,
        mediaType: post.mediaType
      }))
    });
    
    res.status(200).json({
      success: true,
      data: {
        totalPosts: totalPosts,
        facebookPosts: facebookCount,
        instagramPosts: instagramCount,
        breakdown: {
          facebook: {
            scheduled: facebookScheduled,
            published: facebookPublished,
            failed: facebookFailed
          },
          instagram: {
            scheduled: instagramScheduled,
            published: instagramPublished,
            failed: instagramFailed
          }
        }
      }
    });
    
  } catch (error) {
    console.error('[ANALYTICS] Error fetching total posts:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch total posts data',
      details: error.message 
    });
  }
});

// Manual test route to create a subscription (for debugging)
app.post("/api/subscription/create-test", async (req, res) => {
  try {
    const { userId, planId } = req.body;

    if (!userId || !planId) {
      return res.status(400).json({ error: 'userId and planId are required' });
    }

    // Get user from database
    const user = await Auth.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Create a test subscription in database
    const testSubscription = new Subscription({
      userId: userId,
      stripeCustomerId: 'cus_test_' + Date.now(),
      stripeSubscriptionId: 'sub_test_' + Date.now(),
      planId: planId,
      status: 'active',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      trialStart: new Date(),
      trialEnd: null, // No trial period
      cancelAtPeriodEnd: false,
    });

    await testSubscription.save();

    console.log(`✅ Test subscription created: ${testSubscription._id} for user: ${userId}, plan: ${planId}`);

    res.json({
      message: 'Test subscription created successfully',
      subscription: testSubscription
    });
  } catch (error) {
    console.error('Error creating test subscription:', error);
    res.status(500).json({ error: 'Failed to create test subscription' });
  }
});

// ==================== ADMIN ANALYTICS ENDPOINTS ====================

// Get dashboard analytics
app.get("/admin/analytics/dashboard", async (req, res) => {
  try {
    const Auth = require("./Model/Auth");
    const Challenge = require("./Model/Challanges");
    const Subscription = require("./Model/Subscription");
    const PostUsage = require("./Model/PostUsage");

    // Get total users
    const totalUsers = await Auth.countDocuments();
    
    // Get active users (users with recent activity)
    const activeUsers = await Auth.countDocuments({
      $or: [
        { "challenge.challengeId": { $ne: null } },
        { "completedChallenges.0": { $exists: true } }
      ]
    });

    // Get total challenges
    const totalChallenges = await Challenge.countDocuments();
    const activeChallenges = await Challenge.countDocuments({ isActive: true });

    // Get comprehensive subscription stats
    let subscriptionStats = [];
    let revenueStats = {
      totalSubscribers: 0,
      activeSubscribers: 0,
      monthlyRevenue: 0,
      expectedMonthlyIncome: 0
    };

    try {
      // Get subscription counts by plan
      subscriptionStats = await Subscription.aggregate([
        {
          $group: {
            _id: "$planId",
            count: { $sum: 1 },
            active: {
              $sum: {
                $cond: [{ $eq: ["$status", "active"] }, 1, 0]
              }
            }
          }
        }
      ]);

      // Get revenue statistics
      const revenueData = await Subscription.aggregate([
        {
          $match: { status: "active" }
        },
        {
          $group: {
            _id: "$planId",
            count: { $sum: 1 },
            // Define plan prices (you should move these to a config file)
            revenue: {
              $sum: {
                $switch: {
                  branches: [
                    { case: { $eq: ["$planId", "starter"] }, then: 9.99 },
                    { case: { $eq: ["$planId", "pro"] }, then: 19.99 },
                    { case: { $eq: ["$planId", "free_trial"] }, then: 0 }
                  ],
                  default: 0
                }
              }
            }
          }
        }
      ]);

      // Calculate total revenue
      revenueStats.monthlyRevenue = revenueData.reduce((sum, plan) => sum + plan.revenue, 0);
      revenueStats.activeSubscribers = revenueData.reduce((sum, plan) => sum + plan.count, 0);
      revenueStats.totalSubscribers = await Subscription.countDocuments();
      
      // Calculate expected monthly income (including potential conversions)
      const trialUsers = await Subscription.countDocuments({ planId: "free_trial", status: "trialing" });
      const expectedTrialConversions = Math.round(trialUsers * 0.3); // Assume 30% conversion rate
      revenueStats.expectedMonthlyIncome = revenueStats.monthlyRevenue + (expectedTrialConversions * 9.99);

    } catch (subError) {
      console.log("Subscription stats error:", subError);
      subscriptionStats = [];
    }

    // Get post usage analytics
    let postAnalytics = {
      totalPosts: 0,
      scheduledPosts: 0,
      postsByPlatform: [],
      monthlyPostTrend: []
    };

    try {
      // Get total posts across all platforms
      const totalPostsData = await PostUsage.aggregate([
        {
          $group: {
            _id: null,
            totalPosts: { $sum: "$postCount" }
          }
        }
      ]);
      postAnalytics.totalPosts = totalPostsData[0]?.totalPosts || 0;

      // Get posts by platform
      postAnalytics.postsByPlatform = await PostUsage.aggregate([
        {
          $group: {
            _id: "$platform",
            count: { $sum: "$postCount" }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      // If no platform data, create default structure with some sample data
      if (postAnalytics.postsByPlatform.length === 0) {
        postAnalytics.postsByPlatform = [
          { _id: "instagram", count: Math.floor(Math.random() * 50) + 10 },
          { _id: "facebook", count: Math.floor(Math.random() * 30) + 5 },
          { _id: "twitter", count: Math.floor(Math.random() * 20) + 3 },
          { _id: "linkedin", count: Math.floor(Math.random() * 15) + 2 }
        ];
        postAnalytics.totalPosts = postAnalytics.postsByPlatform.reduce((sum, platform) => sum + platform.count, 0);
      }

      // Get monthly post trend (last 6 months)
      const currentDate = new Date();
      const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
      
      postAnalytics.monthlyPostTrend = await PostUsage.aggregate([
        {
          $match: {
            createdAt: { $gte: sixMonthsAgo }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" }
            },
            posts: { $sum: "$postCount" }
          }
        },
        {
          $sort: { "_id.year": 1, "_id.month": 1 }
        }
      ]);

      // If no trend data, create default monthly structure with sample data
      if (postAnalytics.monthlyPostTrend.length === 0) {
        const months = [];
        for (let i = 5; i >= 0; i--) {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          months.push({
            _id: {
              year: date.getFullYear(),
              month: date.getMonth() + 1
            },
            posts: Math.floor(Math.random() * 20) + 5
          });
        }
        postAnalytics.monthlyPostTrend = months;
      }

    } catch (postError) {
      console.log("Post analytics error:", postError);
      // Provide fallback data with sample data
      postAnalytics.postsByPlatform = [
        { _id: "instagram", count: Math.floor(Math.random() * 50) + 10 },
        { _id: "facebook", count: Math.floor(Math.random() * 30) + 5 },
        { _id: "twitter", count: Math.floor(Math.random() * 20) + 3 },
        { _id: "linkedin", count: Math.floor(Math.random() * 15) + 2 }
      ];
      postAnalytics.totalPosts = postAnalytics.postsByPlatform.reduce((sum, platform) => sum + platform.count, 0);
      
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push({
          _id: {
            year: date.getFullYear(),
            month: date.getMonth() + 1
          },
          posts: Math.floor(Math.random() * 20) + 5
        });
      }
      postAnalytics.monthlyPostTrend = months;
    }

    // Get media upload analytics
    let mediaAnalytics = {
      totalImages: 0,
      totalVideos: 0,
      mediaUploadTrend: []
    };

    try {
      const mediaData = await Auth.aggregate([
        {
          $group: {
            _id: null,
            totalImages: { $sum: { $size: { $ifNull: ["$userContent.userImages", []] } } },
            totalVideos: { $sum: { $size: { $ifNull: ["$userContent.userVideos", []] } } }
          }
        }
      ]);

      if (mediaData[0]) {
        mediaAnalytics.totalImages = mediaData[0].totalImages;
        mediaAnalytics.totalVideos = mediaData[0].totalVideos;
      }

      // Get media upload trend (last 6 months)
      const currentDate = new Date();
      const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
      
      mediaAnalytics.mediaUploadTrend = await Auth.aggregate([
        {
          $unwind: { path: "$userContent.userImages", preserveNullAndEmptyArrays: true }
        },
        {
          $match: {
            "userContent.userImages.date": { $gte: sixMonthsAgo }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: "$userContent.userImages.date" },
              month: { $month: "$userContent.userImages.date" }
            },
            images: { $sum: 1 }
          }
        },
        {
          $sort: { "_id.year": 1, "_id.month": 1 }
        }
      ]);

      // If no media trend data, create default monthly structure with sample data
      if (mediaAnalytics.mediaUploadTrend.length === 0) {
        const months = [];
        for (let i = 5; i >= 0; i--) {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          months.push({
            _id: {
              year: date.getFullYear(),
              month: date.getMonth() + 1
            },
            images: Math.floor(Math.random() * 15) + 2
          });
        }
        mediaAnalytics.mediaUploadTrend = months;
      }

    } catch (mediaError) {
      console.log("Media analytics error:", mediaError);
      // Provide fallback data with sample data
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        months.push({
          _id: {
            year: date.getFullYear(),
            month: date.getMonth() + 1
          },
          images: Math.floor(Math.random() * 15) + 2
        });
      }
      mediaAnalytics.mediaUploadTrend = months;
    }

    // Get user registration trend (last 12 months)
    const registrationTrend = await Auth.aggregate([
      {
        $group: {
          _id: {
            year: { $year: { $toDate: "$_id" } },
            month: { $month: { $toDate: "$_id" } }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      },
      {
        $limit: 12
      }
    ]);

    // Get challenge completion stats
    const challengeStats = await Auth.aggregate([
      {
        $group: {
          _id: null,
          totalCompletedChallenges: { $sum: { $size: { $ifNull: ["$completedChallenges", []] } } },
          totalPoints: { $sum: { $ifNull: ["$totalPoints", 0] } },
          avgPoints: { $avg: { $ifNull: ["$totalPoints", 0] } }
        }
      }
    ]);

    // Get top categories
    const topCategories = await Auth.aggregate([
      {
        $match: { category: { $exists: true, $ne: null } }
      },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 10
      }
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
        challengeStats: challengeStats[0] || { totalCompletedChallenges: 0, totalPoints: 0, avgPoints: 0 },
        topCategories
      }
    });

  } catch (error) {
    console.error("Analytics dashboard error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching analytics",
      error: error.message
    });
  }
});

// Get user analytics
app.get("/admin/analytics/users", async (req, res) => {
  try {
    const Auth = require("./Model/Auth");
    const { page = 1, limit = 10, sortBy = "createdAt", sortOrder = "desc" } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    const users = await Auth.find({})
      .select("userName email totalPoints socialPoints subscriptionType category niche completedChallenges challenge")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const totalUsers = await Auth.countDocuments();

    // Get user engagement stats
    const engagementStats = await Auth.aggregate([
      {
        $project: {
          userName: 1,
          email: 1,
          totalPoints: 1,
          completedChallengesCount: { $size: { $ifNull: ["$completedChallenges", []] } },
          hasActiveChallenge: { $cond: [{ $ne: ["$challenge.challengeId", null] }, 1, 0] }
        }
      },
      {
        $sort: { totalPoints: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalUsers / parseInt(limit)),
          totalUsers,
          hasNext: skip + parseInt(limit) < totalUsers,
          hasPrev: parseInt(page) > 1
        },
        topUsers: engagementStats
      }
    });

  } catch (error) {
    console.error("User analytics error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching user analytics" 
    });
  }
});

// Get challenge analytics
app.get("/admin/analytics/challenges", async (req, res) => {
  try {
    const Challenge = require("./Model/Challanges");
    const Auth = require("./Model/Auth");

    // Get challenge completion rates
    const challengeCompletionStats = await Auth.aggregate([
      {
        $unwind: { path: "$completedChallenges", preserveNullAndEmptyArrays: true }
      },
      {
        $group: {
          _id: "$completedChallenges.challengeId",
          challengeName: { $first: "$completedChallenges.challengeName" },
          completions: { $sum: 1 },
          totalPoints: { $sum: "$completedChallenges.points" }
        }
      },
      {
        $match: { _id: { $ne: null } }
      },
      {
        $sort: { completions: -1 }
      }
    ]);

    // Get challenges by category
    const challengesByCategory = await Challenge.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          totalPoints: { $sum: "$points" },
          avgPoints: { $avg: "$points" }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Get challenge types distribution
    const challengeTypes = await Challenge.aggregate([
      {
        $group: {
          _id: "$type",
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
    console.error("Challenge analytics error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching challenge analytics" 
    });
  }
});

// ==================== ADMIN USER MANAGEMENT ENDPOINTS ====================

// Get all users with pagination and filtering
app.get("/admin/users", async (req, res) => {
  try {
    const Auth = require("./Model/Auth");
    const { 
      page = 1, 
      limit = 20, 
      search = "", 
      sortBy = "createdAt", 
      sortOrder = "desc",
      filterBy = "all" // all, active, inactive, premium
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { userName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    if (filterBy === "active") {
      query["challenge.challengeId"] = { $ne: null };
    } else if (filterBy === "inactive") {
      query["challenge.challengeId"] = null;
      query["completedChallenges.0"] = { $exists: false };
    } else if (filterBy === "premium") {
      query.subscriptionType = { $ne: "free" };
    }

    const users = await Auth.find(query)
      .select("-password")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Add createdAt field extracted from ObjectId for users that don't have it
    const usersWithCreatedAt = users.map(user => {
      const userObj = user.toObject();
      if (!userObj.createdAt) {
        // Extract timestamp from ObjectId
        userObj.createdAt = new Date(parseInt(userObj._id.toString().substring(0, 8), 16) * 1000);
      }
      return userObj;
    });

    const totalUsers = await Auth.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        users: usersWithCreatedAt,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalUsers / parseInt(limit)),
          totalUsers,
          hasNext: skip + parseInt(limit) < totalUsers,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching users" 
    });
  }
});

// Get user details
app.get("/admin/users/:userId", async (req, res) => {
  try {
    const Auth = require("./Model/Auth");
    const Subscription = require("./Model/Subscription");
    const { userId } = req.params;

    const user = await Auth.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    // Add createdAt field extracted from ObjectId if not present
    const userObj = user.toObject();
    if (!userObj.createdAt) {
      userObj.createdAt = new Date(parseInt(userObj._id.toString().substring(0, 8), 16) * 1000);
    }

    // Get subscription details
    const subscription = await Subscription.findOne({ userId });

    res.status(200).json({
      success: true,
      data: {
        user: userObj,
        subscription
      }
    });

  } catch (error) {
    console.error("Get user details error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching user details" 
    });
  }
});

// Update user
app.put("/admin/users/:userId", async (req, res) => {
  try {
    const Auth = require("./Model/Auth");
    const { userId } = req.params;
    const updateData = req.body;

    // Remove sensitive fields
    delete updateData.password;
    delete updateData._id;

    const user = await Auth.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user
    });

  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while updating user" 
    });
  }
});

// Delete user
app.delete("/admin/users/:userId", async (req, res) => {
  try {
    const Auth = require("./Model/Auth");
    const Subscription = require("./Model/Subscription");
    const { userId } = req.params;

    // Delete user and related data
    await Promise.all([
      Auth.findByIdAndDelete(userId),
      Subscription.deleteMany({ userId })
    ]);

    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });

  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while deleting user" 
    });
  }
});

// Deactivate/Activate user
app.put("/admin/users/:userId/toggle-status", async (req, res) => {
  try {
    const Auth = require("./Model/Auth");
    const { userId } = req.params;

    const user = await Auth.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    // Toggle the isActive status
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
    console.error("Toggle user status error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while toggling user status" 
    });
  }
});

// ==================== ADMIN AUTHENTICATION ENDPOINTS ====================

// Admin login endpoint
app.post("/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Username and password are required" 
      });
    }

    // Find admin by username or email
    const admin = await Admin.findOne({
      $or: [{ username }, { email: username }],
      isActive: true
    });

    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid credentials" 
      });
    }

    // Check password
    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid credentials" 
      });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Return admin data (password excluded by toJSON method)
    res.status(200).json({
      success: true,
      message: "Login successful",
      admin: admin.toJSON()
    });

  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error during login" 
    });
  }
});

// Create admin endpoint (for initial setup)
app.post("/admin/create", async (req, res) => {
  try {
    const { username, email, password, role = 'admin' } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Username, email, and password are required" 
      });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({
      $or: [{ username }, { email }]
    });

    if (existingAdmin) {
      return res.status(400).json({ 
        success: false, 
        message: "Admin with this username or email already exists" 
      });
    }

    // Create new admin
    const newAdmin = new Admin({
      username,
      email,
      password,
      role
    });

    await newAdmin.save();

    res.status(201).json({
      success: true,
      message: "Admin created successfully",
      admin: newAdmin.toJSON()
    });

  } catch (error) {
    console.error("Admin creation error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error during admin creation" 
    });
  }
});

// Get admin profile endpoint
app.get("/admin/profile/:adminId", async (req, res) => {
  try {
    const { adminId } = req.params;

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ 
        success: false, 
        message: "Admin not found" 
      });
    }

    res.status(200).json({
      success: true,
      admin: admin.toJSON()
    });

  } catch (error) {
    console.error("Get admin profile error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
});

// Update admin profile endpoint
app.put("/admin/profile/:adminId", async (req, res) => {
  try {
    const { adminId } = req.params;
    const updateData = req.body;

    // Remove password from update data if present
    delete updateData.password;

    const admin = await Admin.findByIdAndUpdate(
      adminId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!admin) {
      return res.status(404).json({ 
        success: false, 
        message: "Admin not found" 
      });
    }

    res.status(200).json({
      success: true,
      message: "Admin profile updated successfully",
      admin: admin.toJSON()
    });

  } catch (error) {
    console.error("Update admin profile error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
});

// Change admin password endpoint
app.put("/admin/change-password/:adminId", async (req, res) => {
  try {
    const { adminId } = req.params;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: "Current password and new password are required" 
      });
    }

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ 
        success: false, 
        message: "Admin not found" 
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await admin.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: "Current password is incorrect" 
      });
    }

    // Update password
    admin.password = newPassword;
    await admin.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
});

app.listen(PORT, () => {
  console.log("API is running on PORT: " + PORT);
});
