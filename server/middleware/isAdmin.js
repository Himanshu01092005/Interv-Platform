// isAdmin middleware — runs AFTER the auth middleware
// Usage: router.get('/route', auth, isAdmin, handler)
module.exports = function isAdmin(req, res, next) {
    if (req.userRole !== 'admin') {
        return res.status(403).json({ message: '🚫 Access denied. Admins only.' });
    }
    next();
};
