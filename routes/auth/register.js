'use strict';

// routes/auth/register.js
const express = require('express');
const router = express.Router();

const authController = require('../../controllers/auth');
const { redirectIfAuth } = require('../../middleware/auth');

// ===== WEB ROUTES (Views, Form Submissions) =====

// GET registration page - redirect if already authenticated
router.get('/', redirectIfAuth, authController.showRegistrationPage);

module.exports = router;
