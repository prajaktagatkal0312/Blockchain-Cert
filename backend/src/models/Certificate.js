const mongoose = require('mongoose');
const crypto = require('crypto');

const certificateSchema = new mongoose.Schema({
  certId: { type: String, unique: true, index: true },
  txHash: { type: String, index: true },
  blockNumber: { type: Number },
  blockTimestamp: { type: Number },
  studentName: { type: String, required: true },
  rollNo: { type: String, required: true },
  degree: { type: String, required: true },
  cgpa: { type: String, required: true },
  issueDate: { type: Date, required: true },
  ipfsHash: { type: String },
  certHash: { type: String, index: true }, // SHA-256 hash
  issuerCollege: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
  studentUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  isRevoked: { type: Boolean, default: false },
  revocationReason: { type: String },
  revokedAt: { type: Date },
  qrCodeData: { type: String },
  status: { type: String, enum: ['active', 'revoked', 'pending'], default: 'pending' }
}, {
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true },
  timestamps: true // Automatically adds updatedAt and createdAt if not present
});

// Virtual field: Certificate.isValid
certificateSchema.virtual('isValid').get(function() {
  return !this.isRevoked && this.status === 'active';
});

// Pre-save hook: Generate certId if it doesn't exist
certificateSchema.pre('save', function(next) {
  if (!this.certId) {
    // Generate a secure bytes32 compatible random hex string for the smart contract certId
    this.certId = '0x' + crypto.randomBytes(32).toString('hex');
  }
  next();
});

module.exports = mongoose.model('Certificate', certificateSchema);
