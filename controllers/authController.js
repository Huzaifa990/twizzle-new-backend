const Auth = require('../models/Auth');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'autoemail1234321@gmail.com',
    pass: 'lleyvkvmwiyrpury'
  }
});

class AuthController {
  // Register a new user
  static async register(req, res) {
    try {
      const { userName, email, password, bio, image, category, niche } = req.body;

      // Check if user already exists
      const existingUser = await Auth.findOne({
        $or: [{ userName }, { email }]
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this username or email'
        });
      }

      // Create new user
      const newUser = new Auth({
        userName,
        email,
        password,
        bio,
        image,
        category,
        niche,
        socialPoints: 0,
        subscriptionType: 'free'
      });

      await newUser.save();

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          _id: newUser._id,
          userName: newUser.userName,
          email: newUser.email,
          category: newUser.category,
          niche: newUser.niche
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during registration'
      });
    }
  }

  // Login user
  static async login(req, res) {
    try {
      const { userName, password } = req.body;

      // Find user
      const findUser = await Auth.findOne({ userName });
      if (!findUser) {
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password'
        });
      }

      // Check if user is active
      if (findUser.isActive === false) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been deactivated. Please contact support.'
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, findUser.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password'
        });
      }

      // Return user data (excluding password)
      const userData = {
        _id: findUser._id,
        userName: findUser.userName,
        email: findUser.email,
        bio: findUser.bio,
        image: findUser.image,
        category: findUser.category,
        niche: findUser.niche,
        socialPoints: findUser.socialPoints,
        totalPoints: findUser.totalPoints,
        subscriptionType: findUser.subscriptionType,
        challenge: findUser.challenge,
        completedChallenges: findUser.completedChallenges,
        userContent: findUser.userContent,
        isActive: findUser.isActive,
        createdAt: findUser.createdAt,
        updatedAt: findUser.updatedAt
      };

      res.status(200).json({
        success: true,
        message: 'Login successful',
        user: userData
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during login'
      });
    }
  }

  // Get user by ID
  static async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await Auth.findById(id).select('-password');

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Update user
  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const updatedUser = await Auth.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).select('-password');

      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: updatedUser
      });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Reset password request
  static async resetPasswordRequest(req, res) {
    try {
      const { userName } = req.body;
      const user = await Auth.findOne({ userName });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Create the reset password URL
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
            }
            .message {
              font-size: 16px;
              margin-bottom: 30px;
              line-height: 1.8;
            }
            .button {
              display: inline-block;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: #ffffff;
              padding: 15px 30px;
              text-decoration: none;
              border-radius: 8px;
              font-weight: 600;
              font-size: 16px;
              margin: 20px 0;
              transition: transform 0.2s ease;
            }
            .button:hover {
              transform: translateY(-2px);
            }
            .footer {
              background-color: #f8f9fa;
              padding: 30px;
              text-align: center;
              color: #666666;
              font-size: 14px;
            }
            .warning {
              background-color: #fff3cd;
              border: 1px solid #ffeaa7;
              border-radius: 8px;
              padding: 15px;
              margin: 20px 0;
              color: #856404;
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <div class="lock-icon">
                🔒
              </div>
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <div class="greeting">Hello ${user.userName},</div>
              <div class="message">
                We received a request to reset your password for your account. If you made this request, click the button below to reset your password:
              </div>
              <div style="text-align: center;">
                <a href="${resetPasswordUrl}" class="button">Reset My Password</a>
              </div>
              <div class="warning">
                <strong>Security Notice:</strong> This link will expire in 24 hours for your security. If you didn't request this password reset, please ignore this email.
              </div>
              <div class="message">
                If the button doesn't work, you can copy and paste this link into your browser:
                <br>
                <a href="${resetPasswordUrl}" style="color: #667eea; word-break: break-all;">${resetPasswordUrl}</a>
              </div>
            </div>
            <div class="footer">
              <p>This email was sent from Twizzle. If you have any questions, please contact our support team.</p>
              <p>&copy; 2024 Twizzle. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      // Send email
      await transporter.sendMail({
        from: 'autoemail1234321@gmail.com',
        to: user.email,
        subject: 'Password Reset Request - Twizzle',
        html: htmlTemplate
      });

      res.status(200).json({
        success: true,
        message: 'Password reset email sent successfully'
      });
    } catch (error) {
      console.error('Reset password request error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Update password
  static async updatePassword(req, res) {
    try {
      const { id } = req.params;
      const { password } = req.body;

      const user = await Auth.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Update password (the pre-save hook will hash it)
      user.password = password;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Password updated successfully'
      });
    } catch (error) {
      console.error('Update password error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Get all users (for testing)
  static async getAllUsers(req, res) {
    try {
      const users = await Auth.find({}).select('-password');
      res.status(200).json({
        success: true,
        data: users
      });
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }

  // Count user points
  static async countPoints(req, res) {
    try {
      const { id } = req.params;
      const user = await Auth.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Calculate total points from social points and completed challenges
      let totalPoints = user.socialPoints || 0;
      
      if (user.completedChallenges && user.completedChallenges.length > 0) {
        const challengePoints = user.completedChallenges.reduce((total, challenge) => {
          return total + (challenge.points || 0);
        }, 0);
        totalPoints += challengePoints;
      }

      // Update user's total points
      user.totalPoints = totalPoints;
      await user.save();

      res.status(200).json({
        success: true,
        message: 'Points counted successfully',
        data: {
          totalPoints: user.totalPoints,
          socialPoints: user.socialPoints
        }
      });
    } catch (error) {
      console.error('Count points error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  }
}

module.exports = AuthController;
