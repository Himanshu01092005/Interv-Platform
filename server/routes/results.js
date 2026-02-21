const express = require('express');
const router = express.Router();
const InterviewResult = require('../models/InterviewResult');

// POST /api/results/save — save an interview evaluation result
router.post('/save', async (req, res) => {
    try {
        const { round_id, session_id, evaluation, chat_history } = req.body;

        if (!evaluation || !session_id) {
            return res.status(400).json({ message: 'Missing evaluation or session_id' });
        }

        const result = await InterviewResult.create({
            round_id: round_id || null,
            session_id,
            scores: evaluation.scores,
            strengths: evaluation.strengths,
            weaknesses: evaluation.weaknesses,
            verdict: evaluation.verdict,
            summary: evaluation.summary,
            chat_history: chat_history || [],
        });

        res.status(201).json({
            message: 'Result saved successfully',
            result_id: result._id,
        });
    } catch (error) {
        console.error('Error saving result:', error.message);
        res.status(500).json({ message: error.message });
    }
});

// GET /api/results/:id — get a single result by ID
router.get('/:id', async (req, res) => {
    try {
        const result = await InterviewResult.findById(req.params.id).populate('round_id');
        if (!result) {
            return res.status(404).json({ message: 'Result not found' });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/results — get all results (most recent first)
router.get('/', async (req, res) => {
    try {
        const results = await InterviewResult.find()
            .sort({ created_at: -1 })
            .populate('round_id');
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
