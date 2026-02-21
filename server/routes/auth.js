const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

// ===== POST /api/auth/register =====
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, college } = req.body;

        // Step 1: Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Step 2: Hash the password (never save plain text!)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Step 3: Save the user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            college: college || 'YMCA',
        });

        // Step 4: Generate a JWT token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        res.status(201).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                college: user.college,
                credits: user.credits,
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

        // Step 3: Generate JWT
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: '7d',
        });

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                college: user.college,
                credits: user.credits,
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

module.exports = router;
