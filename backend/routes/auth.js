const express = require('express');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ===== Rate Limiters =====

// Strict limiter for authentication endpoints (register & login)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts, please try again in 15 minutes ⏳' },
});

// Looser limiter for read/verify endpoints
const readLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please slow down ⏳' },
});

// Helper to generate a JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

// Helper to ensure a value is a plain non-empty string (NoSQL injection guard)
const toSafeString = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user with an emoji sequence
 * @access  Public
 */
router.post('/register', authLimiter, async (req, res) => {
  try {
    const usernameRaw = toSafeString(req.body.username);
    const emailRaw = toSafeString(req.body.email);
    const { emojiSequence, displayName, avatarColor } = req.body;

    // Validate required fields
    if (!usernameRaw || !emailRaw || !emojiSequence) {
      return res.status(400).json({ message: 'Username, email, and emoji sequence are required' });
    }

    // Validate emojiSequence is an array of exactly 4 strings
    if (
      !Array.isArray(emojiSequence) ||
      emojiSequence.length !== 4 ||
      !emojiSequence.every((e) => typeof e === 'string')
    ) {
      return res.status(400).json({ message: 'Emoji sequence must contain exactly 4 emojis' });
    }

    // Check if username or email already exists
    const existingUser = await User.findOne({
      $or: [{ username: usernameRaw }, { email: emailRaw }],
    });

    if (existingUser) {
      const field = existingUser.username === usernameRaw ? 'Username' : 'Email';
      return res.status(409).json({ message: `${field} is already taken` });
    }

    // Stringify the array for consistent hashing
    const sequenceString = JSON.stringify(emojiSequence);

    const displayNameSafe = typeof displayName === 'string' ? displayName.trim() : usernameRaw;
    const avatarColorTrimmed = typeof avatarColor === 'string' ? avatarColor.trim() : '';
    const isValidHex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(avatarColorTrimmed);
    const avatarColorSafe = isValidHex ? avatarColorTrimmed : '#6c63ff';

    const user = await User.create({
      username: usernameRaw,
      email: emailRaw,
      emojiSequence: sequenceString,
      displayName: displayNameSafe || usernameRaw,
      avatarColor: avatarColorSafe,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'Account created successfully! 🎉',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatarColor: user.avatarColor,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(409).json({ message: `${field} is already taken` });
    }
    if (err.name === 'ValidationError') {
      const validationMessage = err.errors
        ? Object.values(err.errors)
            .map((validationError) => validationError.message)
            .filter(Boolean)
            .join(', ')
        : err.message;

      return res.status(400).json({
        message: validationMessage || 'Invalid registration data',
      });
    }
    res.status(500).json({ message: 'Server error, please try again' });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login with username + emoji sequence
 * @access  Public
 */
router.post('/login', authLimiter, async (req, res) => {
  try {
    const usernameRaw = toSafeString(req.body.username);
    const { emojiSequence } = req.body;

    if (!usernameRaw || !emojiSequence) {
      return res.status(400).json({ message: 'Username and emoji sequence are required' });
    }

    if (
      !Array.isArray(emojiSequence) ||
      emojiSequence.length !== 4 ||
      !emojiSequence.every((e) => typeof e === 'string')
    ) {
      return res.status(400).json({ message: 'Emoji sequence must contain exactly 4 emojis' });
    }

    // Find user by username (usernameRaw is guaranteed to be a plain string)
    const user = await User.findOne({ username: usernameRaw });

    if (!user) {
      // Use a generic message to prevent user enumeration
      return res.status(401).json({ message: 'Invalid username or emoji sequence 🚫' });
    }

    // Compare emoji sequence
    const sequenceString = JSON.stringify(emojiSequence);
    const isMatch = await user.compareEmojiSequence(sequenceString);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or emoji sequence 🚫' });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Welcome back! 🌟',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatarColor: user.avatarColor,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error, please try again' });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user profile
 * @access  Private
 */
router.get('/me', readLimiter, protect, async (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      displayName: req.user.displayName,
      avatarColor: req.user.avatarColor,
      createdAt: req.user.createdAt,
    },
  });
});

/**
 * @route   POST /api/auth/verify-token
 * @desc    Verify if a JWT token is still valid
 * @access  Private
 */
router.post('/verify-token', readLimiter, protect, (req, res) => {
  res.json({ valid: true, userId: req.user._id });
});

module.exports = router;
