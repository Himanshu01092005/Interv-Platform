const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.use(new GoogleStrategy(
    {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
    },
    async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails[0].value;
            const name = profile.displayName;
            const googleId = profile.id;

            // Check if user already exists
            let user = await User.findOne({ email });

            if (user) {
                // Existing user — log them in normally, no invite needed
                return done(null, { ...user.toObject(), isNewUser: false });
            }

            // New user — don't create yet. Signal to the callback handler
            // that this person needs an invite code first.
            return done(null, {
                isNewUser: true,
                tempProfile: { name, email, googleId },
            });
        } catch (error) {
            return done(error, null);
        }
    }
));

// Passport needs these for session support (even though we use JWT)
passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
    const user = await User.findById(id).select('-password');
    done(null, user);
});

module.exports = passport;
