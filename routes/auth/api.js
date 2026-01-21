/**
 * @fileoverview API routes for authentication endpoints (JSON responses).
 * @module routes/auth/api
 * @requires express
 * @requires controllers/auth
 */

'use strict';

const express = require('express');
const router = express.Router();

const authController = require('../../controllers/auth');

/**
 * POST /register/validate
 * Validates email availability (AJAX endpoint).
 * @function
 */
router.post('/validate', authController.validateEmail);

/**
 * POST /register/store
 * Stores registration data in cookie (AJAX endpoint).
 * @function
 */
router.post('/store', authController.storeRegistrationData);

/**
 * POST /register
 * Final registration submission (AJAX endpoint).
 * @function
 */
router.post('/', authController.register);

module.exports = router;
