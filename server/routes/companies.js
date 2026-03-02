const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const Round = require('../models/Round'); // needed so Mongoose can populate rounds
const Experience = require('../models/Experience');

// GET /api/companies/advice/senior — fetch all companies that have senior tips
router.get('/advice/senior', async (req, res) => {
    try {
        const companiesWithTips = await Company.find({
            senior_tips: { $exists: true, $not: { $size: 0 } },
            is_visible: { $ne: false }
        }).select('name logo icon is_off_campus senior_tips');
        res.json(companiesWithTips);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/companies — get paginated, filtered, and sorted companies
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 6,
            search = '',
            tab = 'all',
            sortBy = 'popular'
        } = req.query;

        // Build the query object
        const query = {};

        // Hide invisible companies unless in admin view (admin route handles this separately)
        query.is_visible = { $ne: false };

        // Apply Tab Filter
        if (tab === 'ymca') {
            query.is_off_campus = false;
        } else if (tab === 'off') {
            query.is_off_campus = true;
        }

        // Apply Search Filter
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        // Apply Sorting
        let sortObj = {};
        if (sortBy === 'az') {
            sortObj = { name: 1 };
        } else if (sortBy === 'newest') {
            sortObj = { createdAt: -1 };
        } else {
            // Default "popular" sorting (could be based on metrics, but defaulting to newest for now)
            sortObj = { createdAt: -1 };
        }

        // Calculate pagination parameters
        const pageNumber = parseInt(page, 10);
        const limitNumber = parseInt(limit, 10);
        const skip = (pageNumber - 1) * limitNumber;

        // Execute queries in parallel
        const [companies, totalCount] = await Promise.all([
            Company.find(query)
                .sort(sortObj)
                .skip(skip)
                .limit(limitNumber)
                .populate('rounds'),
            Company.countDocuments(query)
        ]);

        const totalPages = Math.ceil(totalCount / limitNumber);

        res.json({
            companies,
            totalCount,
            currentPage: pageNumber,
            totalPages,
            hasMore: pageNumber < totalPages
        });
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
