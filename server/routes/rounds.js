const express = require('express');
const router = express.Router();
const Round = require('../models/Round');

// GET /api/rounds/:id — get a single round by ID
router.get('/:id', async (req, res) => {
    try {
        const round = await Round.findById(req.params.id);
        if (!round) {
            return res.status(404).json({ message: 'Round not found' });
        }
        res.json(round);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
