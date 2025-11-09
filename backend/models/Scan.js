const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  url: {
    type: String,
    required: true
  },
  domain: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  detectedData: {
    fullName: [String],
    initials: [String],
    email: [String],
    phone: [String],
    internationalPhone: [String],
    address: [String],
    city: [String],
    state: [String],
    country: [String],
    zipCode: [String],
    ssn: [String],
    creditCard: [String],
    dateOfBirth: [String]
  },
  privacyScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  nlpConfidence: {
    type: Number,
    min: 0,
    max: 1
  },
  scanMetadata: {
    textLength: Number,
    processingTime: Number,
    falsePositiveRate: Number
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  isEncrypted: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
scanSchema.index({ userId: 1, timestamp: -1 });
scanSchema.index({ domain: 1, timestamp: -1 });
scanSchema.index({ privacyScore: 1 });

// Virtual for total detected items
scanSchema.virtual('totalDetected').get(function() {
  return Object.values(this.detectedData).reduce((total, items) => total + items.length, 0);
});

// Method to get privacy insights
scanSchema.methods.getPrivacyInsights = function() {
  const insights = [];
  
  if (this.detectedData.fullName?.length > 0) {
    insights.push({
      type: 'name_exposure',
      severity: 'high',
      message: 'Full names detected on public page'
    });
  }
  
  if (this.detectedData.email?.length > 0) {
    insights.push({
      type: 'email_exposure',
      severity: 'high',
      message: 'Email addresses found'
    });
  }
  
  if (this.detectedData.ssn?.length > 0) {
    insights.push({
      type: 'ssn_exposure',
      severity: 'critical',
      message: 'Social Security Numbers detected - immediate action required'
    });
  }
  
  return insights;
};

module.exports = mongoose.model('Scan', scanSchema);
