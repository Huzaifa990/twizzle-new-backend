// Validation middleware for common request validations

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // Password should be at least 6 characters
  return password && password.length >= 6;
};

const validateUsername = (username) => {
  // Username should be at least 3 characters and alphanumeric
  const usernameRegex = /^[a-zA-Z0-9_]{3,}$/;
  return usernameRegex.test(username);
};

// Middleware to validate user registration data
const validateRegistration = (req, res, next) => {
  const { userName, email, password } = req.body;
  const errors = [];

  if (!userName || !validateUsername(userName)) {
    errors.push('Username must be at least 3 characters and contain only letters, numbers, and underscores');
  }

  if (!email || !validateEmail(email)) {
    errors.push('Please provide a valid email address');
  }

  if (!password || !validatePassword(password)) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Middleware to validate login data
const validateLogin = (req, res, next) => {
  const { userName, password } = req.body;
  const errors = [];

  if (!userName) {
    errors.push('Username is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Middleware to validate challenge creation data
const validateChallengeCreation = (req, res, next) => {
  const { challenge, total, points, type, category } = req.body;
  const errors = [];

  if (!challenge || challenge.trim().length === 0) {
    errors.push('Challenge description is required');
  }

  if (!total || total < 1) {
    errors.push('Total must be at least 1');
  }

  if (!points || points < 1) {
    errors.push('Points must be at least 1');
  }

  if (!type || !['count', 'date', 'hashtag', 'followers'].includes(type)) {
    errors.push('Valid challenge type is required');
  }

  if (!category || category.trim().length === 0) {
    errors.push('Category is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateChallengeCreation,
  validateEmail,
  validatePassword,
  validateUsername
};


