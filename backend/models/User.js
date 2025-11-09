const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profile: {
    firstName: String,
    lastName: String,
    preferences: {
      notifications: {
        type: Boolean,
        default: true
      },
      autoScan: {
        type: Boolean,
        default: true
      },
      dataRetention: {
        type: Number,
        default: 30 // days
      },
      encryption: {
        type: Boolean,
        default: true
      }
    }
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'premium', 'enterprise'],
      default: 'free'
    },
    expiresAt: Date,
    features: [String]
  },
  statistics: {
    totalScans: {
      type: Number,
      default: 0
    },
    averagePrivacyScore: {
      type: Number,
      default: 100
    },
    lastScanDate: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate JWT token
userSchema.methods.generateAuthToken = function() {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { 
      userId: this._id, 
      email: this.email,
      subscription: this.subscription.plan
    },
    process.env.JWT_SECRET || 'guardly-secret-key',
    { expiresIn: '7d' }
  );
};

// Update statistics
userSchema.methods.updateStatistics = function(scanData) {
  this.statistics.totalScans += 1;
  this.statistics.lastScanDate = new Date();
  
  // Update average privacy score
  const currentAvg = this.statistics.averagePrivacyScore;
  const totalScans = this.statistics.totalScans;
  this.statistics.averagePrivacyScore = 
    ((currentAvg * (totalScans - 1)) + scanData.privacyScore) / totalScans;
};

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ 'subscription.plan': 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);
