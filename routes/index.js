// routes/index.js
const express = require('express');
const router = express.Router();

// Load the controller
const authController = require('../controllers/auth');

// GET login page
router.get('/', authController.showLoginPage);

// POST login (form submits to /login)
router.post('/login', authController.login);

module.exports = router;