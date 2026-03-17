const express = require('express');
const router = express.Router();
const { protect } = require('../auth/authMiddleware');
const { getAIResponse } = require('./geminiService');
const { generateDynamicQuiz, generateDynamicFlashcards } = require('./fallbackAI');
const QuizResult = require('../models/QuizResult');
const Flashcard = require('../models/Flashcard');
const StudentProgress = require('../models/StudentProgress');

// @desc    Generate quiz on a topic
// @route   POST /api/ai/quiz/generate
// @access  Private
router.post('/quiz/generate', protect, async (req, res) => {
  try {
    const { topic, numQuestions = 5 } = req.body;
    let questions;

    try {
      const prompt = `Generate a quiz with ${numQuestions} multiple-choice questions on the topic: "${topic}". 
      Return ONLY valid JSON array. Each question object must have: 
      { "question": "...", "options": ["A", "B", "C", "D"], "answer": "correct option text" }
      No extra text, just the JSON array.`;

      const aiResponse = await getAIResponse(prompt);
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      questions = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponse);
      
    } catch (apiError) {
      console.log('Gemini failed for quiz, using local fallback:', apiError.message);
      // Fallback to local AI generator
      questions = generateDynamicQuiz(topic, numQuestions);
    }

    res.json({ topic, questions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Submit quiz results
// @route   POST /api/ai/quiz/submit
// @access  Private
router.post('/quiz/submit', protect, async (req, res) => {
  try {
    const { topic, score, totalQuestions } = req.body;

    const result = await QuizResult.create({
      user: req.user._id,
      topic,
      score,
      totalQuestions,
    });

    // Update student progress
    await StudentProgress.findOneAndUpdate(
      { user: req.user._id },
      { $push: { topicsLearned: { topic, dateLearned: new Date() } } },
      { upsert: true, new: true }
    );

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Generate flashcards
// @route   POST /api/ai/flashcards/generate
// @access  Private
router.post('/flashcards/generate', protect, async (req, res) => {
  try {
    const { topic, numCards = 10 } = req.body;
    let deck;

    try {
      const prompt = `Generate ${numCards} flashcards for studying the topic: "${topic}". 
      Return ONLY valid JSON array. Each flashcard object must have:
      { "question": "front of card", "answer": "back of card" }
      No extra text, just the JSON array.`;

      const aiResponse = await getAIResponse(prompt);
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      deck = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponse);
      
    } catch (apiError) {
      console.log('Gemini failed for flashcards, using local fallback:', apiError.message);
      // Fallback to local AI generator
      deck = generateDynamicFlashcards(topic, numCards);
    }

    // Save to DB
    const flashcard = await Flashcard.create({
      user: req.user._id,
      topic,
      deck,
    });

    res.json(flashcard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user's flashcard decks
// @route   GET /api/ai/flashcards
// @access  Private
router.get('/flashcards', protect, async (req, res) => {
  try {
    const flashcards = await Flashcard.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(flashcards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get quiz history
// @route   GET /api/ai/quiz/history
// @access  Private
router.get('/quiz/history', protect, async (req, res) => {
  try {
    const results = await QuizResult.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get student progress
// @route   GET /api/ai/progress
// @access  Private
router.get('/progress', protect, async (req, res) => {
  try {
    const progress = await StudentProgress.findOne({ user: req.user._id });
    const quizResults = await QuizResult.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(10);

    res.json({
      progress: progress || { topicsLearned: [] },
      recentQuizzes: quizResults,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
