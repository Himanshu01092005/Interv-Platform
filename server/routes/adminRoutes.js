const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');
const Company = require('../models/Company');
const Round = require('../models/Round');
const Resource = require('../models/Resource');

// All routes in this file require: auth (logged in) + isAdmin (admin role)

// ===========================
// COMPANY CRUD
// ===========================

// GET /api/admin/companies — list all companies
router.get('/companies', auth, isAdmin, async (req, res) => {
    try {
        const companies = await Company.find().populate('rounds').sort({ name: 1 });
        res.json(companies);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/admin/companies — create a new company
router.post('/companies', auth, isAdmin, async (req, res) => {
    try {
        const { name, logo, description, visiting_ymca } = req.body;
        const company = await Company.create({ name, logo, description, visiting_ymca });
        res.status(201).json(company);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/admin/companies/:id — update a company
router.put('/companies/:id', auth, isAdmin, async (req, res) => {
    try {
        const { name, logo, description, visiting_ymca } = req.body;
        const company = await Company.findByIdAndUpdate(
            req.params.id,
            { name, logo, description, visiting_ymca },
            { new: true }
        );
        if (!company) return res.status(404).json({ message: 'Company not found' });
        res.json(company);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/admin/companies/:id — delete a company
router.delete('/companies/:id', auth, isAdmin, async (req, res) => {
    try {
        const company = await Company.findByIdAndDelete(req.params.id);
        if (!company) return res.status(404).json({ message: 'Company not found' });
        await Round.deleteMany({ _id: { $in: company.rounds } });
        res.json({ message: `Deleted company: ${company.name}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// ===========================
// ROUND CRUD
// ===========================

// POST /api/admin/rounds — add a round to a company
router.post('/rounds', auth, isAdmin, async (req, res) => {
    try {
        const { company_id, title, round_type, description, questions } = req.body;
        const round = await Round.create({ title, round_type, description, questions: questions || [] });
        await Company.findByIdAndUpdate(company_id, { $push: { rounds: round._id } });
        res.status(201).json(round);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/admin/rounds/:id — delete a round
router.delete('/rounds/:id', auth, isAdmin, async (req, res) => {
    try {
        const round = await Round.findByIdAndDelete(req.params.id);
        if (!round) return res.status(404).json({ message: 'Round not found' });
        await Company.updateMany({}, { $pull: { rounds: round._id } });
        res.json({ message: `Deleted round: ${round.title}` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// ===========================
// RESOURCE CRUD (admin)
// ===========================

// GET /api/admin/resources?company=google — list resources for a company (admin view)
router.get('/resources', auth, isAdmin, async (req, res) => {
    try {
        const { company } = req.query;
        const filter = company ? { company } : {};
        const resources = await Resource.find(filter).sort({ section: 1, order: 1, created_at: 1 });
        res.json(resources);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/admin/resources — add a new resource link
router.post('/resources', auth, isAdmin, async (req, res) => {
    try {
        const { company, section, title, url, platform, difficulty, topic, order } = req.body;
        if (!company || !title || !url) {
            return res.status(400).json({ message: 'company, title, and url are required' });
        }
        const resource = await Resource.create({
            company, section: section || 'General',
            title, url, platform: platform || 'LeetCode',
            difficulty: difficulty || 'Medium',
            topic: topic || '',
            order: order || 0,
            added_by: req.user,
        });
        res.status(201).json(resource);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/admin/resources/:id — update a resource
router.put('/resources/:id', auth, isAdmin, async (req, res) => {
    try {
        const { company, section, title, url, platform, difficulty, topic, order } = req.body;
        const resource = await Resource.findByIdAndUpdate(
            req.params.id,
            { company, section, title, url, platform, difficulty, topic, order },
            { new: true }
        );
        if (!resource) return res.status(404).json({ message: 'Resource not found' });
        res.json(resource);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/admin/resources/:id
router.delete('/resources/:id', auth, isAdmin, async (req, res) => {
    try {
        const resource = await Resource.findByIdAndDelete(req.params.id);
        if (!resource) return res.status(404).json({ message: 'Resource not found' });
        res.json({ message: 'Resource deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


// ===========================
// PUBLIC: students read resources
// ===========================

// GET /api/admin/resources/public?company=google — public, no auth needed
router.get('/resources/public', async (req, res) => {
    try {
        const { company } = req.query;
        if (!company) return res.status(400).json({ message: 'company param required' });
        const resources = await Resource.find({ company }).sort({ section: 1, order: 1, created_at: 1 });
        res.json(resources);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

