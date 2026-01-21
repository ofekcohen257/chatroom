/**
 * @fileoverview Chatroom routes for displaying the chatroom page.
 * @module routes/chatroom
 * @requires express
 * @requires middleware/auth
 */

'use strict';

const express = require('express');
const router = express.Router();
const { isAuth } = require('../../middleware/auth');

/**
 * GET /chatroom
 * Displays the chatroom page. Requires authentication.
 * @function
 * @param {Object} req - Express request object
 * @param {Object} req.session - Express session object
 * @param {number} req.session.userId - User ID
 * @param {string} req.session.userFirstName - User's first name
 * @param {string} req.session.userLastName - User's last name
 * @param {string} req.session.userEmail - User's email
 * @param {Object} res - Express response object
 * @returns {void}
 */
router.get('/', isAuth, (req, res) => {
    res.render('chatroom', {
        pageTitle: 'Chatroom',
        pageStyle: 'chatroom',
        path: '/chatroom',
        user: {
            id: req.session.userId,
            firstName: req.session.userFirstName,
            lastName: req.session.userLastName,
            email: req.session.userEmail
        }
    });
});

module.exports = router;