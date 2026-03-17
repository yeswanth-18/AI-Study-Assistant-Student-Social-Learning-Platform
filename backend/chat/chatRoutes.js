const express = require('express');
const router = express.Router();
const { protect } = require('../auth/authMiddleware');
const FriendRequest = require('../models/FriendRequest');
const User = require('../models/User');
const Message = require('../models/Message');

// @desc    Send friend request
// @route   POST /api/friend-request
// @access  Private
router.post('/friend-request', protect, async (req, res) => {
  try {
    const { receiverId } = req.body;

    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot send a friend request to yourself' });
    }

    const existing = await FriendRequest.findOne({
      $or: [
        { sender: req.user._id, receiver: receiverId, status: 'pending' },
        { sender: receiverId, receiver: req.user._id, status: 'pending' }
      ]
    });

    if (existing) {
      return res.status(400).json({ message: 'Friend request already exists' });
    }

    // Check if already friends
    const user = await User.findById(req.user._id);
    if (user.friends.includes(receiverId)) {
      return res.status(400).json({ message: 'Already friends' });
    }

    const friendRequest = await FriendRequest.create({
      sender: req.user._id,
      receiver: receiverId,
    });

    res.status(201).json(friendRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Accept/Reject friend request
// @route   PUT /api/friend-request/:id
// @access  Private
router.put('/friend-request/:id', protect, async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'rejected'
    const friendRequest = await FriendRequest.findById(req.params.id);

    if (!friendRequest) {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    if (friendRequest.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    friendRequest.status = status;
    await friendRequest.save();

    // If accepted, add each other to friends lists
    if (status === 'accepted') {
      await User.findByIdAndUpdate(friendRequest.sender, { $addToSet: { friends: friendRequest.receiver } });
      await User.findByIdAndUpdate(friendRequest.receiver, { $addToSet: { friends: friendRequest.sender } });
    }

    res.json(friendRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get friend requests for current user
// @route   GET /api/friend-requests
// @access  Private
router.get('/friend-requests', protect, async (req, res) => {
  try {
    const requests = await FriendRequest.find({ receiver: req.user._id, status: 'pending' })
      .populate('sender', 'username email avatar');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get friends list
// @route   GET /api/friends
// @access  Private
router.get('/friends', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('friends', 'username email avatar');
    res.json(user.friends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Search users
// @route   GET /api/users/search?q=name
// @access  Private
router.get('/users/search', protect, async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) return res.json([]);

    const users = await User.find({
      _id: { $ne: req.user._id },
      username: { $regex: query, $options: 'i' }
    }).select('username email avatar').limit(10);

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Send a message
// @route   POST /api/message
// @access  Private
router.post('/message', protect, async (req, res) => {
  try {
    const { receiverId, content, roomId } = req.body;

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId || null,
      room: roomId || null,
      content,
    });

    const populated = await message.populate('sender', 'username avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get messages between two users
// @route   GET /api/messages/:userId
// @access  Private
router.get('/messages/:userId', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id }
      ]
    })
      .populate('sender', 'username avatar')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
