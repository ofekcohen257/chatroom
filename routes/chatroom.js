// routes/chatroom.js
const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');

/**
 * Display chatroom page - requires authentication
 */
router.get('/', isAuth, (req, res) => {
    res.render('chatroom', {
        pageTitle: 'Chatroom',
        path: '/chatroom',
        user: {
            firstName: req.session.userFirstName,
            lastName: req.session.userLastName,
            email: req.session.userEmail
        }
    });
});

module.exports = router;