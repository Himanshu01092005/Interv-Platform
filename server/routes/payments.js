const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const auth = require('../middleware/auth');
const User = require('../models/User');

// Initialize Razorpay instance with keys from .env
const razorpay = new Razorpay({
    key_id: process.env.key_id,
    key_secret: process.env.key_secret,
});

// POST /api/payments/create-order — create a new Razorpay order
router.post('/create-order', auth, async (req, res) => {
    try {
        const { amount } = req.body;   // amount in ₹ (e.g. 9 for ₹9)

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        const options = {
            amount: Math.round(amount * 100),   // convert ₹ to paise (₹9 → 900 paise)
            currency: 'INR',
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        res.json({
            order_id: order.id,
            amount: order.amount,
            currency: order.currency,
        });
    } catch (error) {
        console.error('Razorpay create-order error:', error);
        res.status(500).json({ message: error.message });
    }
});


// POST /api/payments/verify — verify payment signature & save credit
router.post('/verify', auth, async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        // Step 1: Create the expected signature using HMAC SHA256
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.key_secret)
            .update(body)
            .digest('hex');

        // Step 2: Compare your hash with Razorpay's signature
        const isValid = expectedSignature === razorpay_signature;

        if (isValid) {
            // ✅ Payment is legit — increment user's credits in MongoDB
            const updatedUser = await User.findByIdAndUpdate(
                req.user,
                { $inc: { credits: 1 } },
                { new: true }
            ).select('-password');

            res.json({
                verified: true,
                message: 'Payment verified successfully!',
                payment_id: razorpay_payment_id,
                credits: updatedUser.credits,
            });
        } else {
            // ❌ Signature mismatch — possible tampering
            res.status(400).json({
                verified: false,
                message: 'Payment verification failed. Signature mismatch.',
            });
        }
    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;


