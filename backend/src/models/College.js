const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  universityRegNo: { type: String, required: true, unique: true },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  walletAddress: { type: String, required: true },
  adminUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isVerified: { type: Boolean, default: false },
  logoIpfsHash: { type: String },
  createdAt: { type: Date, default: Date.now }
}, {
  toJSON: {
    transform: function(doc, ret) {
      delete ret.__v;
      return ret;
    }
  }
});

module.exports = mongoose.model('College', collegeSchema);
