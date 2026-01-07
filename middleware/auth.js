// middleware/auth.js

/**
 * Middleware to check if user is authenticated
 * Protects routes that require login
 */
exports.isAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    res.redirect('/');
};

/**
 * Middleware to redirect already authenticated users
 * Use on login/register pages
 */
exports.redirectIfAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return res.redirect('/chatroom');
    }
    next();
};