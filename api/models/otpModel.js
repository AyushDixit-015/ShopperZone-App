const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  otpHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 600 }, // 10 min mein auto-delete
});

module.exports = mongoose.model('Otp', otpSchema);
