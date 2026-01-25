// middleware/auth.js
const Message = require('../models/message');

/**
 * Middleware to check if user is authenticated
 */
exports.isAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    res.redirect('/');
};

/**
 * Middleware to redirect already authenticated users (Login/Register)
 */
exports.redirectIfAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return res.redirect('/chatroom');
    }
    next();
};

/**
 * Middleware to check if the user is the one who wrote the message
 */
exports.isMessageAuthor = async (req, res, next) => {
    try {
        // IMPROVED: Checks params.id, body.id, OR body.messageId for maximum compatibility
        const messageId = req.params.id || req.body.id || req.body.messageId;

        const message = await Message.findByPk(messageId);

        if (!message) {
            // Respond with JSON for API calls, Redirect for Forms
            if (req.params.id) return res.status(404).json({ error: 'Message not found' });
            req.flash('error', 'Message not found');
            return res.redirect('/chatroom');
        }

        // Ownership check (loose != to handle String vs Number)
        if (message.userId != req.session.userId) {
            if (req.params.id) return res.status(403).json({ error: 'Unauthorized' });
            req.flash('error', 'You can only modify your own messages.');
            return res.redirect('/chatroom');
        }

        next();
    } catch (error) {
        console.error('Ownership check error:', error);
        res.status(500).send('Server error during ownership check');
    }
};

// ALIAS: This ensures your routes work whether you use 'Author' or 'Owner'
exports.isMessageOwner = exports.isMessageAuthor;