const express = require('express');
const router = express.Router();
const { getAIResponse } = require('./geminiService');
const { generateChatResponse } = require('./fallbackAI');
const { protect } = require('../auth/authMiddleware');
const AIConversation = require('../models/AIConversation');

// @desc    Chat with AI Assistant
// @route   POST /api/ai/chat
// @access  Private
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, conversationId } = req.body;
    let conversation;

    if (conversationId) {
      conversation = await AIConversation.findById(conversationId);
      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found' });
      }
    } else {
      conversation = new AIConversation({ user: req.user._id, messages: [] });
    }

    conversation.messages.push({ role: 'user', content: message });

    let aiResponseText;

    // Try Gemini first, fall back to local AI
    try {
      let promptContext = "Previous conversation context:\n";
      conversation.messages.slice(-5).forEach(msg => {
        promptContext += `${msg.role}: ${msg.content}\n`;
      });
      promptContext += `\nNew user message: ${message}`;
      aiResponseText = await getAIResponse(promptContext);
    } catch (geminiError) {
      console.log('Gemini unavailable, using fallback AI:', geminiError.message);
      aiResponseText = generateChatResponse(message);
    }

    conversation.messages.push({ role: 'ai', content: aiResponseText });
    await conversation.save();

    res.json({
      conversationId: conversation._id,
      reply: aiResponseText
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'AI processing failed', error: error.message });
  }
});

module.exports = router;
