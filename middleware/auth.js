/**
 * @fileoverview Authentication and authorization middleware.
 * @module middleware/auth
 * @requires models/message
 */

'use strict';

const Message = require('../models/message');

/**
 * Middleware to check if user is authenticated.
 * Protects routes that require login. Redirects to login page if not authenticated.
 * @function isAuth
 * @param {Object} req - Express request object
 * @param {Object} req.session - Express session object
 * @param {number} [req.session.userId] - User ID from session
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
exports.isAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }
    res.redirect('/');
};

/**
 * Middleware to redirect already authenticated users.
 * Use on login/register pages to prevent logged-in users from accessing them.
 * @function redirectIfAuth
 * @param {Object} req - Express request object
 * @param {Object} req.session - Express session object
 * @param {number} [req.session.userId] - User ID from session
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
exports.redirectIfAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return res.redirect('/chatroom');
    }
    next();
};

/**
 * Middleware to verify that the current user is the author of a message.
 * Used to protect edit/delete operations. Returns 403 if user is not the author.
 * @async
 * @function isMessageAuthor
 * @param {Object} req - Express request object
 * @param {Object} req.params - Route parameters
 * @param {string} req.params.id - Message ID
 * @param {Object} req.session - Express session object
 * @param {number} req.session.userId - Current user's ID
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {Promise<void>}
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