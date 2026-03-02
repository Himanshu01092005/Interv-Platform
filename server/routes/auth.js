const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const InviteCode = require('../models/InviteCode');
const auth = require('../middleware/auth');
const passport = require('../config/passport');


// ===== POST /api/auth/register =====
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, college, invite_code, phone } = req.body;

        // Step 0: Validate invite code (required for beta access)
        if (!invite_code) {
            return res.status(403).json({ message: 'An invite code is required to register. Ask Himanshu for access.' });
        }
        const code = await InviteCode.findOne({ code: invite_code.toUpperCase().trim() });
        if (!code || !code.isValid()) {
            return res.status(403).json({ message: 'Invalid or expired invite code. Ask Himanshu for a valid code.' });
        }

        // Step 0.5: Basic Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Invalid email address format' });
        }

        // Step 1: Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Step 2: Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Step 3: Save the user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            college: college || 'YMCA',
            phone: phone || '',
        });

        // Step 4: Mark invite code as used
        code.used_count += 1;
        code.used_by.push(user._id);
        await code.save();

        // Step 5: Generate JWT
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                college: user.college,
                credits: user.credits,
                role: user.role,
            },
        });
    } catch (error) {
        console.error('Register error:', error.message);
        res.status(500).json({ message: error.message });
    }
});


// ===== POST /api/auth/login =====
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Step 1: Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Step 2: Compare password with the hashed version
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        // Step 3: Generate JWT (includes role)
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                college: user.college,
                credits: user.credits,
                role: user.role,
            },
        });
    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({ message: error.message });
    }
});


// ===== GET /api/auth/me — get current user (protected route) =====
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user)
            .select('-password')
            .populate('interview_history')
            .populate('followed_companies', 'name icon logo is_off_campus roles_offered');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ===== GET /api/auth/google — start OAuth flow =====
// This redirects the user to Google's login page
router.get('/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);


// ===== GET /api/auth/google/callback — Google redirects here after login =====
router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth_failed`, session: false }),
    (req, res) => {
        const user = req.user;

        // New Google user — needs invite code before account creation
        if (user.isNewUser) {
            const { name, email, googleId } = user.tempProfile;
            const params = new URLSearchParams({ needs_invite: 'true', name, email, google_id: googleId });
            return res.redirect(`${process.env.CLIENT_URL}/auth/callback?${params.toString()}`);
        }

        // Existing user — issue JWT and let them in
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        res.redirect(`${process.env.CLIENT_URL}/auth/callback?token=${token}`);
    }
);


// ===== POST /api/auth/follow/:companyId =====
router.post('/follow/:companyId', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (!user.followed_companies.includes(req.params.companyId)) {
            user.followed_companies.push(req.params.companyId);
            await user.save();
        }

        const updatedUser = await User.findById(req.user)
            .select('-password')
            .populate('interview_history')
            .populate('followed_companies', 'name icon logo is_off_campus roles_offered');

        res.json(updatedUser.followed_companies);
    } catch (error) {
        console.error('Follow error:', error);
        res.status(500).json({ message: error.message });
    }
});

// ===== DELETE /api/auth/follow/:companyId =====
router.delete('/follow/:companyId', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.followed_companies = user.followed_companies.filter(
            id => id.toString() !== req.params.companyId
        );
        await user.save();

        const updatedUser = await User.findById(req.user)
            .select('-password')
            .populate('interview_history')
            .populate('followed_companies', 'name icon logo is_off_campus roles_offered');

        res.json(updatedUser.followed_companies);
    } catch (error) {
        console.error('Unfollow error:', error);
        res.status(500).json({ message: error.message });
    }
});


// ===== POST /api/auth/google/complete — new Google user submits invite code =====
router.post('/google/complete', async (req, res) => {
    try {
        const { name, email, google_id, invite_code } = req.body;

        if (!invite_code) return res.status(403).json({ message: 'Invite code is required.' });
        const code = await InviteCode.findOne({ code: invite_code.toUpperCase().trim() });
        if (!code || !code.isValid()) {
            return res.status(403).json({ message: 'Invalid or expired invite code.' });
        }

        // Make sure they haven't already registered while being redirected
        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({
                name,
                email,
                password: `google_oauth_${google_id}`,
                college: 'YMCA',
                role: 'student',
            });
            code.used_count += 1;
            code.used_by.push(user._id);
            await code.save();
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: { id: user._id, name: user.name, email: user.email, college: user.college, role: user.role },
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


module.exports = router;
