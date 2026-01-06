// controllers/auth.js
const User = require('../models/user');
const validators = require('../utils/validators');

/**
 * Display login page
 */
exports.showLoginPage = (req, res, next) => {
    res.render('login', {
        pageTitle: 'My ChatRoom',
        path: '/login'
    });
};

/**
 * Handle login POST request
 */
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid email or password'
            });
        }

        // TODO: Add password comparison (use bcrypt in production)
        if (user.password !== password) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid email or password'
            });
        }

        // TODO: Set up session/JWT token
        res.redirect('/chat');

    } catch (err) {
        res.status(400).render('login', {
            pageTitle: 'My ChatRoom',
            path: '/login',
            error: err.message || 'An error occurred during login'
        });
    }
};

/**
 * Display registration page
 */
exports.showRegistrationPage = (req, res, next) => {
    res.render('register', {
        pageTitle: 'Registration',
        path: '/register'
    });
};

/**
 * Validate email endpoint (for AJAX)
 */
exports.validateEmail = async (req, res, next) => {
    const { email } = req.body;
    try {
        console.log(req.body);
        const userExists = await User.emailExists(email);

        if (userExists) {
            return res.status(400).json({
                message: 'Email is already registered'
            });
        }

        res.json({ success: true });

    } catch (err) {
        console.error("DETAILED ERROR:", err);
        res.status(500).json({
            message: 'An error occurred during validation'
        });
    }
};

/**
 * Handle registration POST request (REST API - returns JSON)
 */
exports.register = async (req, res, next) => {
    try {
        const { email, password, firstName, lastName } = req.body;


        const userExists = await User.emailExists(email);
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        // Create user
        const user = await User.createUser({
            email,
            password,
            firstName,
            lastName
        });

        // Return success JSON
        res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: {
                id: user.id,
                email: user.email,
                username: user.username
            }
        });

    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message || 'An error occurred during registration'
        });
    }
};