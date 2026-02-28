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
        const {
            name, icon, logo, description, visiting_ymca, is_off_campus,
            company_type, badge, badge_color, color, border,
            location, salary, difficulty, apply_link,
            process, skills, tips, quick_interview,
        } = req.body;
        const company = await Company.create({
            name, icon: icon || '🏢', logo, description,
            visiting_ymca: visiting_ymca !== undefined ? visiting_ymca : !is_off_campus,
            is_off_campus: is_off_campus || false,
            company_type: company_type || 'Product',
            badge: badge || '', badge_color: badge_color || '', color: color || '', border: border || '',
            location: location || '', salary: salary || '',
            difficulty: difficulty || '', apply_link: apply_link || '',
            process: process || [], skills: skills || [], tips: tips || [],
            quick_interview: quick_interview || {},
        });
        res.status(201).json(company);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/admin/companies/:id — update a company (full update)
router.put('/companies/:id', auth, isAdmin, async (req, res) => {
    try {
        const update = req.body; // accept all fields
        const company = await Company.findByIdAndUpdate(req.params.id, update, { new: true });
        if (!company) return res.status(404).json({ message: 'Company not found' });
        res.json(company);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PATCH /api/admin/companies/:id/visibility — toggle is_visible
router.patch('/companies/:id/visibility', auth, isAdmin, async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) return res.status(404).json({ message: 'Not found' });
        company.is_visible = !company.is_visible;
        await company.save();
        res.json({ is_visible: company.is_visible, message: company.is_visible ? 'Company is now visible' : 'Company hidden' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUBLIC: GET /api/admin/companies/public?type=off_campus|on_campus|all
// Used by student-facing pages — only returns visible companies
router.get('/companies/public', async (req, res) => {
    try {
        const { type } = req.query;
        let filter = { is_visible: true };
        if (type === 'off_campus') filter.is_off_campus = true;
        if (type === 'on_campus') filter.is_off_campus = false;
        const companies = await Company.find(filter).populate('rounds').sort({ name: 1 });
        res.json(companies);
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

// PUBLIC: GET /api/admin/companies/:id/public — get a single visible company by _id
// Used by CompanyDetail page (no auth needed for students)
router.get('/companies/:id/public', async (req, res) => {
    try {
        const company = await Company.findById(req.params.id).populate('rounds');
        if (!company || company.is_visible === false) {
            return res.status(404).json({ message: 'Company not found' });
        }
        res.json(company);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUBLIC: GET /api/admin/rounds/:roundId/public — get questions for a round
// Used by QuestionSheet component (no auth needed for students)
router.get('/rounds/:roundId/public', async (req, res) => {
    try {
        const round = await Round.findById(req.params.roundId);
        if (!round) return res.status(404).json({ message: 'Round not found' });
        res.json({ questions: round.questions || [], quiz_questions: round.quiz_questions || [] });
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

// GET /api/admin/resources/round/:roundId — list resources for a specific round (admin)
router.get('/resources/round/:roundId', auth, isAdmin, async (req, res) => {
    try {
        const resources = await Resource.find({ round_id: req.params.roundId }).sort({ section: 1, order: 1, created_at: 1 });
        res.json(resources);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUBLIC: GET /api/admin/resources/public?company=id — student-facing resources for a company
router.get('/resources/public', async (req, res) => {
    try {
        const { company } = req.query;
        if (!company) return res.json([]);
        const resources = await Resource.find({ company, round_id: null }).sort({ section: 1, order: 1, created_at: 1 });
        res.json(resources);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/admin/resources?company=googleId — list resources for a company (admin view)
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


// ===========================
// QUESTIONS PER ROUND (admin)
// ===========================
const Note = require('../models/Note');
const InviteCode = require('../models/InviteCode');
const crypto = require('crypto');

// POST /api/admin/rounds/:roundId/questions — add question to a round
router.post('/rounds/:roundId/questions', auth, isAdmin, async (req, res) => {
    try {
        const { title, difficulty, topic, url, notes, platform } = req.body;
        if (!title) return res.status(400).json({ message: 'title is required' });
        const round = await Round.findByIdAndUpdate(
            req.params.roundId,
            { $push: { questions: { title, difficulty: difficulty || 'Medium', topic: topic || '', url: url || '', notes: notes || '', platform: platform || 'LeetCode' } } },
            { new: true }
        );
        if (!round) return res.status(404).json({ message: 'Round not found' });
        res.status(201).json(round.questions[round.questions.length - 1]);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/admin/rounds/:roundId/questions/:questionId — edit a question
router.put('/rounds/:roundId/questions/:questionId', auth, isAdmin, async (req, res) => {
    try {
        const { title, difficulty, topic, url, notes, platform } = req.body;
        const round = await Round.findOneAndUpdate(
            { _id: req.params.roundId, 'questions._id': req.params.questionId },
            {
                $set: {
                    'questions.$.title': title,
                    'questions.$.difficulty': difficulty,
                    'questions.$.topic': topic,
                    'questions.$.url': url,
                    'questions.$.notes': notes,
                    'questions.$.platform': platform,
                }
            },
            { new: true }
        );
        if (!round) return res.status(404).json({ message: 'Not found' });
        res.json(round.questions.id(req.params.questionId));
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/admin/rounds/:roundId/questions/:questionId
router.delete('/rounds/:roundId/questions/:questionId', auth, isAdmin, async (req, res) => {
    try {
        await Round.findByIdAndUpdate(req.params.roundId, { $pull: { questions: { _id: req.params.questionId } } });
        res.json({ message: 'Question deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/admin/rounds/:roundId — get full round with all questions
router.get('/rounds/:roundId', auth, isAdmin, async (req, res) => {
    try {
        const round = await Round.findById(req.params.roundId);
        if (!round) return res.status(404).json({ message: 'Round not found' });
        res.json(round);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUBLIC: GET /api/admin/rounds/:roundId/public — students read round questions
router.get('/rounds/:roundId/public', async (req, res) => {
    try {
        const round = await Round.findById(req.params.roundId).select('title round_type questions quiz_questions resources');
        if (!round) return res.status(404).json({ message: 'Round not found' });
        res.json(round);
    } catch (err) { res.status(500).json({ message: err.message }); }
});


// ===========================
// QUIZ QUESTIONS (aptitude) PER ROUND
// ===========================

// POST /api/admin/rounds/:roundId/quiz — add a quiz question
router.post('/rounds/:roundId/quiz', auth, isAdmin, async (req, res) => {
    try {
        const { question, options, correct_answer, explanation } = req.body;
        if (!question || !options || correct_answer === undefined) {
            return res.status(400).json({ message: 'question, options, correct_answer required' });
        }
        const round = await Round.findByIdAndUpdate(
            req.params.roundId,
            { $push: { quiz_questions: { question, options, correct_answer, explanation: explanation || '' } } },
            { new: true }
        );
        res.status(201).json(round.quiz_questions[round.quiz_questions.length - 1]);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/admin/rounds/:roundId/quiz/:qId — edit quiz question
router.put('/rounds/:roundId/quiz/:qId', auth, isAdmin, async (req, res) => {
    try {
        const { question, options, correct_answer, explanation } = req.body;
        const round = await Round.findOneAndUpdate(
            { _id: req.params.roundId, 'quiz_questions._id': req.params.qId },
            {
                $set: {
                    'quiz_questions.$.question': question,
                    'quiz_questions.$.options': options,
                    'quiz_questions.$.correct_answer': correct_answer,
                    'quiz_questions.$.explanation': explanation,
                }
            },
            { new: true }
        );
        if (!round) return res.status(404).json({ message: 'Not found' });
        res.json(round.quiz_questions.id(req.params.qId));
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/admin/rounds/:roundId/quiz/:qId
router.delete('/rounds/:roundId/quiz/:qId', auth, isAdmin, async (req, res) => {
    try {
        await Round.findByIdAndUpdate(req.params.roundId, { $pull: { quiz_questions: { _id: req.params.qId } } });
        res.json({ message: 'Quiz question deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});


// ===========================
// COMPANY NOTES (admin)
// ===========================

// GET /api/admin/notes?company=google
router.get('/notes', auth, isAdmin, async (req, res) => {
    try {
        const { company } = req.query;
        const filter = company ? { company } : {};
        const notes = await Note.find(filter).sort({ is_pinned: -1, created_at: -1 });
        res.json(notes);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/admin/notes
router.post('/notes', auth, isAdmin, async (req, res) => {
    try {
        const { company, level, title, content, source, is_pinned } = req.body;
        if (!company || !title || !content) return res.status(400).json({ message: 'company, title, and content are required' });
        const note = await Note.create({ company, level: level || 'General', title, content, source: source || '', is_pinned: is_pinned || false, added_by: req.user });
        res.status(201).json(note);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/admin/notes/:id
router.put('/notes/:id', auth, isAdmin, async (req, res) => {
    try {
        const { company, level, title, content, source, is_pinned } = req.body;
        const note = await Note.findByIdAndUpdate(req.params.id, { company, level, title, content, source, is_pinned }, { new: true });
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.json(note);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/admin/notes/:id
router.delete('/notes/:id', auth, isAdmin, async (req, res) => {
    try {
        await Note.findByIdAndDelete(req.params.id);
        res.json({ message: 'Note deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUBLIC: GET /api/admin/notes/public?company=google
router.get('/notes/public', async (req, res) => {
    try {
        const { company } = req.query;
        if (!company) return res.status(400).json({ message: 'company param required' });
        const notes = await Note.find({ company }).sort({ is_pinned: -1, created_at: -1 });
        res.json(notes);
    } catch (err) { res.status(500).json({ message: err.message }); }
});


// ===========================
// INVITE CODES (admin full control)
// ===========================

// GET /api/admin/invite-codes — list all codes
router.get('/invite-codes', auth, isAdmin, async (req, res) => {
    try {
        const codes = await InviteCode.find().sort({ created_at: -1 }).populate('used_by', 'name email');
        res.json(codes);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/admin/invite-codes — generate a new code
router.post('/invite-codes', auth, isAdmin, async (req, res) => {
    try {
        const { label, max_uses, expires_at, custom_code } = req.body;
        // Use custom code or generate random 8-char code
        const rawCode = custom_code
            ? custom_code.toUpperCase().trim()
            : crypto.randomBytes(4).toString('hex').toUpperCase();
        const code = await InviteCode.create({
            code: rawCode,
            label: label || '',
            max_uses: max_uses ?? 1,
            expires_at: expires_at || null,
            created_by: req.user,
        });
        res.status(201).json(code);
    } catch (err) {
        if (err.code === 11000) return res.status(400).json({ message: 'Code already exists. Choose a different one.' });
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/admin/invite-codes/:id — edit a code (label, max_uses, active status)
router.put('/invite-codes/:id', auth, isAdmin, async (req, res) => {
    try {
        const { label, max_uses, is_active, expires_at } = req.body;
        const code = await InviteCode.findByIdAndUpdate(req.params.id, { label, max_uses, is_active, expires_at }, { new: true });
        if (!code) return res.status(404).json({ message: 'Code not found' });
        res.json(code);
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/admin/invite-codes/:id — permanently delete a code
router.delete('/invite-codes/:id', auth, isAdmin, async (req, res) => {
    try {
        await InviteCode.findByIdAndDelete(req.params.id);
        res.json({ message: 'Code deleted' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
