const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const auth = require('../middleware/auth');
const User = require('../models/User');

// ===== Configure Cloudinary =====
// Cloudinary is a cloud service that stores files (images, PDFs, etc.)
// We send the file TO Cloudinary → it gives us back a URL
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ===== Configure Multer =====
// Multer is middleware that handles file uploads in Express.
// storage: memoryStorage() means the file stays in RAM as a buffer
// (we DON'T save it to disk — we'll pipe it straight to Cloudinary)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },   // 5MB max
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed'), false);
        }
    },
});


// ===== POST /api/users/upload-resume =====
// Protected: user must be logged in
// upload.single('resume') tells Multer: "I expect ONE file, in a field called 'resume'"
router.post('/upload-resume', auth, upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Upload the file buffer to Cloudinary
        // We wrap it in a Promise because upload_stream uses callbacks
        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    resource_type: 'raw',        // 'raw' = non-image files (PDF, etc.)
                    folder: 'interv-resumes',     // organize uploads in a folder
                    public_id: `resume_${req.user}_${Date.now()}`,
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            // Pipe the file buffer into the Cloudinary upload stream
            stream.end(req.file.buffer);
        });

        // Save the Cloudinary URL to the user's document
        const updatedUser = await User.findByIdAndUpdate(
            req.user,
            { resume_url: result.secure_url },
            { new: true }
        ).select('-password');

        res.json({
            message: 'Resume uploaded successfully!',
            resume_url: result.secure_url,
            user: updatedUser,
        });

    } catch (error) {
        console.error('Resume upload error:', error);
        res.status(500).json({ message: error.message || 'Upload failed' });
    }
});


// ===== GET /api/users/me =====
// Returns the logged-in user's profile (same as auth/me but under /users)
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

// ===== POST /api/users/use-credit =====
// Called when user starts an AI interview — deduct 1 credit
router.post('/use-credit', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user);

        if (!user || user.credits <= 0) {
            return res.status(400).json({ message: 'No credits available' });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user,
            { $inc: { credits: -1 } },
            { new: true }
        ).select('-password');

        res.json({
            message: 'Credit used successfully',
            credits: updatedUser.credits,
        });
    } catch (error) {
        console.error('Use credit error:', error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
