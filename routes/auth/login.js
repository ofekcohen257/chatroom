/**
 * @fileoverview Login and logout routes for user authentication.
 * Handles login page display, authentication submission, and session management.
 * @module routes/auth/login
 * @requires express
 * @requires controllers/auth
 * @requires middleware/auth
 */

'use strict';

const express = require('express');
const router = express.Router();

const authController = require('../../controllers/auth');
const { redirectIfAuth } = require('../../middleware/auth');

// ===== WEB ROUTES (Views, Form Submissions) =====

/**
 * GET /
 * Displays the login page.
 * Redirects to chatroom if user is already authenticated.
 * @name GET /
 * @function
 * @memberof module:routes/auth/login
 * @param {string} path - Express route path
 * @param {Middleware} redirectIfAuth - Middleware to redirect authenticated users
 * @param {Function} authController.showLoginPage - Controller to render login page
 */
router.get('/', redirectIfAuth, authController.showLoginPage);

/**
 * POST /login
 * Handles user login form submission.
 * Validates credentials and creates session on success.
 * @name POST /login
 * @function
 * @memberof module:routes/auth/login
 * @param {string} path - Express route path
 * @param {Function} authController.login - Controller to handle login logic
 */
router.post('/login', authController.login);

/**
 * POST /logout
 * Handles user logout.
 * Destroys session and clears session cookie, then redirects to login page.
 * @name POST /logout
 * @function
 * @memberof module:routes/auth/login
 * @param {string} path - Express route path
 * @param {Function} handler - Logout handler function
 * @param {Object} req - Express request object
 * @param {Object} req.session - Express session object
 * @param {Object} res - Express response object
 * @returns {void} Redirects to home page after logout
 */
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destruction error:', err);
        }
        res.clearCookie('connect.sid'); // Clear session cookie
        res.redirect('/');
    });
});

module.exports = router;
