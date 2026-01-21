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
        const messageId = req.params.id;
        const message = await Message.findByPk(messageId);
        if (!message) {
            return res.status(404).json({ error: 'Message not found' });// send or json need to talk with noam about implementation
        }
        if (message.userId !== req.session.userId) {
            return res.status(403).json({ error: 'Forbidden: Not the message author' });//as above
        }
        next();
    }
    catch (error) {
        res.status(500).send('Server error during ownership check');
    }
}