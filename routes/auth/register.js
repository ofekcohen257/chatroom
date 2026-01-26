/**
 * @fileoverview Registration page route.
 * Handles displaying the two-stage registration form.
 * @module routes/auth/register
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
 * GET /register
 * Displays the registration page with two-stage form.
 * Redirects to chatroom if user is already authenticated.
 * Restores form data from cookie if available and not expired.
 * @name GET /register
 * @function
 * @memberof module:routes/auth/register
 * @param {string} path - Express route path
 * @param {Middleware} redirectIfAuth - Middleware to redirect authenticated users
 * @param {Function} authController.showRegistrationPage - Controller to render registration page
 * @see {@link module:controllers/auth~showRegistrationPage}
 */
router.get('/', redirectIfAuth, authController.showRegistrationPage);

module.exports = router;
