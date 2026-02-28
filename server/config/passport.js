const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

/**
 * Passport Google OAuth Strategy
 * 
 * How OAuth works:
 * 1. User clicks "Sign in with Google"
 * 2. Browser → Google's login page
 * 3. User approves → Google sends us a "code"
 * 4. We exchange that code for the user's profile (name, email, photo)
 * 5. We find/create the user in our DB
 * 6. We return a JWT (just like normal login)
 */
passport.use(new GoogleStrategy(
    {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        // Must exactly match what you set in Google Cloud Console
        callbackURL: 'http://localhost:5000/api/auth/google/callback',
    },
    async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails[0].value;
            const name = profile.displayName;

            // Check if user already exists (by email)
            let user = await User.findOne({ email });

            if (user) {
                // User exists — just log them in
                return done(null, user);
            }

            // New user — create an account automatically (no password needed for OAuth)
            user = await User.create({
                name,
                email,
                password: `google_oauth_${profile.id}`,  // placeholder, never used for login
                college: 'YMCA',
                role: 'student',
            });

            return done(null, user);
        } catch (error) {
            return done(error, null);
        }
    }
));

// Passport needs these for session support (even though we use JWT, passport needs them internally)
passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
    const user = await User.findById(id).select('-password');
    done(null, user);
});

module.exports = passport;
