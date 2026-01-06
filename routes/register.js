const express = require('express');

// Load the controller
const authController = require('../controllers/auth');

const router = express.Router();

// GET registration page
router.get('/', authController.showRegistrationPage);

// POST validate email (AJAX endpoint)
router.post('/validate', authController.validateEmail);

// POST store registration data in cookie (AJAX endpoint)
router.post('/store', authController.storeRegistrationData);

// POST registration
router.post('/', authController.register);

module.exports = router;
