// routes/register.js
const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth');
const { redirectIfAuth } = require('../middleware/auth');

// GET registration page - redirect if already authenticated
router.get('/', redirectIfAuth, authController.showRegistrationPage);

// POST validate email (AJAX endpoint)
router.post('/validate', authController.validateEmail);

// POST store registration data in cookie (AJAX endpoint)
router.post('/store', authController.storeRegistrationData);

// POST registration
router.post('/', authController.register);

module.exports = router;