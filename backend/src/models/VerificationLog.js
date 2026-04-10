const mongoose = require('mongoose');

const verificationLogSchema = new mongoose.Schema({
  certId: { type: mongoose.Schema.Types.ObjectId, ref: 'Certificate', required: true },
  verifierIp: { type: String }, // Anonymized IP string
  verifierRole: { type: String },
  timestamp: { type: Date, default: Date.now },
  result: { type: String, enum: ['VERIFIED', 'TAMPERED', 'REVOKED', 'NOT_FOUND'], required: true },
  userAgent: { type: String }
}, {
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

module.exports = mongoose.model('VerificationLog', verificationLogSchema);
