const jwt = require('jsonwebtoken');

// Middleware: protect routes that need a logged-in user
module.exports = function (req, res, next) {
    // Step 1: Read the token from the "Authorization" header
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ message: 'No token, access denied' });
    }

    try {
        // Step 2: Verify the token using the same secret we signed with
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
        const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET);

        // Step 3: Attach the user's ID and role to the request object
        req.user = decoded.id;
        req.userRole = decoded.role;   // 'student' or 'admin'
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};
