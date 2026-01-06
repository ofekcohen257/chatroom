const express = require('express');

// Load the controller
const authController = require('../controllers/auth');

const router = express.Router();

// GET registration page
router.get('/', authController.showRegistrationPage);

// POST validate email (AJAX endpoint)
router.post('/validate', authController.validateEmail);

// POST registration
router.post('/', authController.register);

module.exports = router;
