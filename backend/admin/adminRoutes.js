const express = require('express');
const router = express.Router();
const { protect } = require('../auth/authMiddleware');
const User = require('../models/User');
const Message = require('../models/Message');
const AIConversation = require('../models/AIConversation');
const QuizResult = require('../models/QuizResult');

// @desc    Get all users (admin only)
// @route   GET /api/admin/users
// @access  Private
router.get('/users', protect, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get platform analytics
// @route   GET /api/admin/analytics
// @access  Private
router.get('/analytics', protect, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalMessages = await Message.countDocuments();
    const totalAIConversations = await AIConversation.countDocuments();
    const totalQuizzes = await QuizResult.countDocuments();

    // Recent users (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentUsers = await User.countDocuments({ createdAt: { $gte: weekAgo } });

    res.json({
      totalUsers,
      totalMessages,
      totalAIConversations,
      totalQuizzes,
      recentUsers
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private
router.delete('/users/:id', protect, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
