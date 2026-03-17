const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Or room
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'StudyRoom' },
  content: { type: String },
  fileUrl: { type: String }, // For uploaded PDFs/Images
  isAI: { type: Boolean, default: false }, // True if response is from AI
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Message', messageSchema);
