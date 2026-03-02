const express = require('express');
const router = express.Router();
const InterviewResult = require('../models/InterviewResult');
const auth = require('../middleware/auth');

// POST /api/results/save — save an interview evaluation result
router.post('/save', auth, async (req, res) => {
    try {
        const { round_id, session_id, evaluation, chat_history, label } = req.body;

        if (!evaluation || !session_id) {
            return res.status(400).json({ message: 'Missing evaluation or session_id' });
        }

        console.log('💾 Saving result for user:', req.user, '| session:', session_id, '| label:', label);
        console.log('📊 Scores received:', JSON.stringify(evaluation.scores));

        const result = await InterviewResult.create({
            user_id: req.user,
            round_id: round_id || undefined,   // undefined = not set (avoids ObjectId null cast error)
            session_id,
            label: label || 'Practice Interview',
            scores: evaluation.scores,
            strengths: evaluation.strengths || [],
            weaknesses: evaluation.weaknesses || [],
            verdict: evaluation.verdict || 'Pending',
            summary: evaluation.summary || '',
            chat_history: chat_history || [],
        });

        // Deduct 1 credit if this was a Quick Interview (no round_id)
        if (!round_id) {
            const User = require('../models/User');
            await User.findByIdAndUpdate(req.user, { $inc: { credits: -1 } });
        }

        console.log('✅ Saved result ID:', result._id);
        res.status(201).json({ message: 'Result saved successfully', result_id: result._id });
    } catch (error) {
        console.error('❌ Error saving result:', error.message);
        console.error('Validation errors:', JSON.stringify(error.errors || {}));
        res.status(500).json({ message: error.message });
    }
});

// GET /api/results/my — get only the current logged-in user's history
router.get('/my', auth, async (req, res) => {
    try {
        const results = await InterviewResult.find({ user_id: req.user })
            .sort({ created_at: -1 })
            .select('-chat_history')   // exclude heavy field for list view
            .populate('round_id', 'name');
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/results/:id — get a single result by ID (with full chat history)
router.get('/:id', auth, async (req, res) => {
    try {
        const result = await InterviewResult.findOne({ _id: req.params.id, user_id: req.user })
            .populate('round_id');
        if (!result) return res.status(404).json({ message: 'Result not found' });
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
