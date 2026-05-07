const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  balance: {
    type: Number,
    default: 100000, // Dummy balance ₹1,00,000 as requested
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
