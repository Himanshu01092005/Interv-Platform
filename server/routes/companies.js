const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const Round = require('../models/Round'); // needed so Mongoose can populate rounds
const Experience = require('../models/Experience');

// GET /api/companies — get all companies (with their rounds populated)
router.get('/', async (req, res) => {
    try {
        const companies = await Company.find().populate('rounds');
        res.json(companies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/companies/:id — get a single company by ID
router.get('/:id', async (req, res) => {
    try {
        const company = await Company.findById(req.params.id).populate('rounds');
        if (!company) {
            return res.status(404).json({ message: 'Company not found' });
        }

        // Fetch all student experiences for this company
        const experiences = await Experience.find({ company_id: req.params.id }).sort({ created_at: -1 });

        // Return both company details and experiences
        res.json({ company, experiences });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
