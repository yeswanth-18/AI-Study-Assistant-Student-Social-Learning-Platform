const mongoose = require('mongoose');

const studentProgressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topicsLearned: [{
    topic: { type: String },
    dateLearned: { type: Date, default: Date.now }
  }],
  totalStudyTimeDocsFiles: { type: Number, default: 0 }, // optional tracking
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('StudentProgress', studentProgressSchema);
