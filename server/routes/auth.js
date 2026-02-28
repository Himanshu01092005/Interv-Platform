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
        const { name, email, password, college, invite_code } = req.body;

        // Step 0: Validate invite code (required for beta access)
        if (!invite_code) {
            return res.status(403).json({ message: 'An invite code is required to register. Ask Himanshu for access.' });
        }
        const code = await InviteCode.findOne({ code: invite_code.toUpperCase().trim() });
        if (!code || !code.isValid()) {
            return res.status(403).json({ message: 'Invalid or expired invite code. Ask Himanshu for a valid code.' });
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
            .populate('interview_history');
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
        // At this point, req.user is populated by passport with our MongoDB user
        const user = req.user;

        // Create JWT with role (same as normal login)
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Redirect to frontend with token in URL
        // React will pick this up and store it in localStorage
        res.redirect(`${process.env.CLIENT_URL}/auth/callback?token=${token}`);
    }
);


module.exports = router;
