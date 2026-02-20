const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Middleware to check if user is authenticated
const authMiddleware = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ success: false, message: 'Please login first' });
  }
  next();
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Register Route
router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Please provide all required fields'
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Passwords do not match'
    });
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'Email already registered'
    });
  }

  // Create new user
  const user = new User({ name, email, password });
  await user.save();

  // Store user ID in session
  req.session.userId = user._id;
  req.session.userName = user.name;

  return res.status(201).json({
    success: true,
    message: 'Registration successful',
    user: {
      id: user._id,
      name: user.name,
      email: user.email
    }
  });
}));

// Login Route
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password'
    });
  }

  // Find user and select password field explicitly
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  // Check if user exists and password matches
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  // Store user ID in session
  req.session.userId = user._id;
  req.session.userName = user.name;

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    user: {
      id: user._id,
      name: user.name,
      email: user.email
    }
  });
}));

// Logout Route
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Logout failed'
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  });
});

// Get current user
router.get('/me', authMiddleware, asyncHandler(async (req, res) => {
  const user = await User.findById(req.session.userId);
  return res.status(200).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email
    }
  });
}));

// Check authentication status
router.get('/check-auth', (req, res) => {
  if (req.session.userId) {
    return res.status(200).json({
      success: true,
      isAuthenticated: true,
      userId: req.session.userId,
      userName: req.session.userName
    });
  }
  return res.status(200).json({
    success: true,
    isAuthenticated: false
  });
});

module.exports = router;
