const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');
const auth = require('../middleware/auth');
const admin = require('../middleware/isAdmin');

// @route   GET /api/settings/public
// @desc    Get public settings (like AI feature toggle)
// @access  Public
router.get('/public', async (req, res) => {
    try {
        const settings = await Setting.find({ key: { $in: ['ai_enabled', 'senior_advice_enabled'] } });

        const settingsMap = {};
        settings.forEach(s => settingsMap[s.key] = s.value);

        // Default to true if not found in db
        if (settingsMap['ai_enabled'] === undefined) {
            settingsMap['ai_enabled'] = true;
        }
        if (settingsMap['senior_advice_enabled'] === undefined) {
            settingsMap['senior_advice_enabled'] = true;
        }

        res.json(settingsMap);
    } catch (err) {
        console.error('Error fetching public settings:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   PUT /api/settings/admin
// @desc    Update a global setting
// @access  Admin only
router.put('/admin', auth, admin, async (req, res) => {
    const { key, value, description } = req.body;
    try {
        let setting = await Setting.findOne({ key });
        if (setting) {
            setting.value = value;
            if (description) setting.description = description;
            await setting.save();
        } else {
            setting = new Setting({ key, value, description });
            await setting.save();
        }
        res.json(setting);
    } catch (err) {
        console.error('Error updating setting:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   GET /api/settings/admin
// @desc    Get all settings
// @access  Admin only
router.get('/admin', auth, admin, async (req, res) => {
    try {
        const settings = await Setting.find({});
        res.json(settings);
    } catch (err) {
        console.error('Error fetching admin settings:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
