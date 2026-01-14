// middleware/auth.js
const Message = require('../models/message');//to connect to DB and check the author of message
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