// routes/auth/api.js
const express = require('express');
const router = express.Router();

const authController = require('../../controllers/auth');

// ===== API ROUTES (REST - JSON Responses) =====

// POST validate email (AJAX endpoint)
router.post('/validate', authController.validateEmail);

// POST store registration data in cookie (AJAX endpoint)
router.post('/store', authController.storeRegistrationData);

// POST registration (Final submission via AJAX)
router.post('/', authController.register);

module.exports = router;
