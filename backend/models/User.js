const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username must not exceed 30 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    // The emoji sequence is stored as a JSON string of emoji characters
    // e.g. '["🦊","🌈","🎸","🍕"]'
    emojiSequence: {
      type: String,
      required: [true, 'Emoji sequence is required'],
    },
    // Optional display name
    displayName: {
      type: String,
      trim: true,
      maxlength: [50, 'Display name must not exceed 50 characters'],
    },
    // Avatar color chosen during registration (used on dashboard)
    avatarColor: {
      type: String,
      default: '#6c63ff',
    },
  },
  {
    timestamps: true,
  }
);

// Hash the emoji sequence before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('emojiSequence')) return next();
  const salt = await bcrypt.genSalt(12);
  this.emojiSequence = await bcrypt.hash(this.emojiSequence, salt);
  next();
});

// Method to compare emoji sequences
userSchema.methods.compareEmojiSequence = async function (candidateSequence) {
  return bcrypt.compare(candidateSequence, this.emojiSequence);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
