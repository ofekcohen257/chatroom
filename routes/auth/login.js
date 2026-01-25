'use strict';

// routes/auth/login.js
const express = require('express');
const router = express.Router();

const authController = require('../../controllers/auth');
const { redirectIfAuth } = require('../../middleware/auth');

// ===== WEB ROUTES (Views, Form Submissions) =====

// GET login page - redirect if already authenticated
router.get('/', redirectIfAuth, authController.showLoginPage);

// POST login
router.post('/login', authController.login);

// POST logout - destroy session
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
