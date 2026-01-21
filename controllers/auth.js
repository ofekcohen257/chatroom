/**
 * @fileoverview Authentication controller handling login, registration, and email validation.
 * @module controllers/auth
 * @requires models/user
 * @requires bcrypt
 */

'use strict';

const User = require('../models/user');
const bcrypt = require('bcrypt');

/**
 * Registration timeout in seconds (30 seconds as per requirements).
 * @constant {number}
 */
const REGISTER_TIMEOUT = 30;

/**
 * Displays the login page.
 * Clears registration success cookie if present.
 * @function showLoginPage
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.showLoginPage = (req, res) => {
    const successMessage = req.cookies.registrationSuccess || null;

    if (successMessage) {
        res.clearCookie('registrationSuccess');
    }

    res.render('login', {
        pageTitle: 'My ChatRoom',
        path: '/login',
        successMessage: successMessage,
        error: null
    });
};

/**
 * Handles user login POST request.
 * Validates credentials, verifies password with bcrypt, and creates session.
 * @async
 * @function login
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User email address
 * @param {string} req.body.password - User password
 * @param {Object} res - Express response object
 * @returns {Promise<void>}
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Note: Model handles email sanitization (trim, lowercase) via beforeValidate hook
        // We keep basic validation here for better UX (avoid database query for obvious errors)
        
        if (!email || !password) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Email and password are required',
                successMessage: null
            });
        }

        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid email or password',
                successMessage: null
            });
        }

        // Verify password using bcrypt
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid email or password',
                successMessage: null
            });
        }

        // Set session - User is now logged in
        req.session.userId = user.id;
        req.session.userEmail = user.email;
        req.session.userFirstName = user.firstName;
        req.session.userLastName = user.lastName;

        // Save session and redirect
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
                return res.status(500).render('login', {
                    pageTitle: 'My ChatRoom',
                    path: '/login',
                    error: 'Login failed. Please try again.',
                    successMessage: null
                });
            }
            res.redirect('/chatroom');
        });

    } catch (err) {
        res.status(400).render('login', {
            pageTitle: 'My ChatRoom',
            path: '/login',
            error: err.message || 'An error occurred during login',
            successMessage: null
        });
    }
};

/**
 * Displays the registration page.
 * Restores form data from cookie if available and not expired.
 * @function showRegistrationPage
 * @param {Object} req - Express request object
 * @param {Object} req.cookies - Request cookies
 * @param {string} [req.cookies.registrationData] - Registration data cookie
 * @param {Object} res - Express response object
 */
exports.showRegistrationPage = (req, res) => {
    const registrationDataCookie = req.cookies.registrationData;
    let registrationDataValid = null;
    let timeoutError = null; // Track if timeout occurred during reload

    if (registrationDataCookie) {
        try {
            const data = JSON.parse(registrationDataCookie);
            const now = Date.now();
            const cookieAge = (now - data.timestamp) / 1000;

            if (cookieAge < REGISTER_TIMEOUT && data.firstName && data.lastName && data.email) {
                registrationDataValid = data;
            } else {
                // Cookie expired - show timeout message to user
                if (cookieAge >= REGISTER_TIMEOUT && data.firstName && data.lastName && data.email) {
                    timeoutError = 'Registration timeout expired. Please start again.';
                }
                res.clearCookie('registrationData');
            }
        } catch {
            res.clearCookie('registrationData');
        }
    }

    const firstName = registrationDataValid?.firstName || '';
    const lastName = registrationDataValid?.lastName || '';
    const email = registrationDataValid?.email || '';
    const showStage2 = registrationDataValid?.stage2 || false;

    res.render('register', {
        pageTitle: 'Registration',
        path: '/register',
        firstName: firstName,
        lastName: lastName,
        email: email,
        showStage2: showStage2,
        error: timeoutError // Pass error to view
    });
};

/**
 * Validates email availability via AJAX endpoint.
 * Checks if email already exists in the database.
 * @async
 * @function validateEmail
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - Email address to validate
 * @param {Object} res - Express response object
 * @returns {Promise<void>}
 */
exports.validateEmail = async (req, res) => {
    const { email } = req.body;

    try {
        // Note: Model handles email sanitization (trim, lowercase) via beforeValidate hook
        
        const userExists = await User.emailExists(email);

        if (userExists) {
            return res.status(400).json({
                message: 'this email is already in use, please choose another one'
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
 * Stores registration data in a cookie after Stage 1 validation.
 * Preserves original timestamp to enforce 30-second timeout from initial submission.
 * @function storeRegistrationData
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.firstName - User's first name
 * @param {string} req.body.lastName - User's last name
 * @param {string} req.body.email - User's email address
 * @param {boolean} [req.body.stage2] - Whether user is on stage 2
 * @param {Object} req.cookies - Request cookies
 * @param {string} [req.cookies.registrationData] - Existing registration data cookie
 * @param {Object} res - Express response object
 * @returns {void}
 */
exports.storeRegistrationData = (req, res) => {
    try {
        const { firstName = '', lastName = '', email = '', stage2 } = req.body;

        // Check if existing cookie has expired (when updating, e.g., going back)
        const existingCookie = req.cookies.registrationData;
        let originalTimestamp = Date.now(); // Default to now for new registrations

        if (existingCookie) {
            try {
                const data = JSON.parse(existingCookie);
                const now = Date.now();
                const cookieAge = (now - data.timestamp) / 1000;

                // If timeout expired, DON'T preserve timestamp - start fresh!
                if (cookieAge >= REGISTER_TIMEOUT) {
                    res.clearCookie('registrationData');
                    // Don't return error - just clear cookie and use fresh timestamp
                    // originalTimestamp stays as Date.now() (initialized above)
                } else {
                    // IMPORTANT: Preserve original timestamp ONLY if not expired (e.g., going back from step 2 to step 1)
                    // This ensures the 30-second timeout starts from the INITIAL step 1 submission,
                    // not from when the user clicks "Back" button or makes any updates
                    // Without this, users could extend the timeout indefinitely by going back and forth
                    originalTimestamp = data.timestamp;
                }
            } catch {
                // Invalid cookie format, clear it
                res.clearCookie('registrationData');
            }
        } else {
            // Edge case: If user is trying to go back (stage2 = false) but there's no cookie,
            // it means the timeout already expired and the cookie was deleted
            if (stage2 === false) {
                return res.status(400).json({
                    success: false,
                    message: 'Registration timeout expired. Please start again.',
                    timeout: true
                });
            }
        }

        // Note: Model handles all validation and sanitization via beforeValidate hook

        // Build cookie data - preserve original timestamp
        const cookieData = {
            firstName,
            lastName,
            email,
            stage2: stage2 !== undefined ? !!stage2 : true, // default to true for step 1 submission
            timestamp: originalTimestamp // Keep original timestamp, don't reset!
        };

        // Store/update cookie
        // Note: Cookie maxAge is extended beyond the 30-second registration timeout.
        // This allows the server to detect expired registrations and display appropriate
        // error messages when users reload the page. The actual registration timeout
        // remains 30 seconds (server-enforced via cookieAge check). The requirement
        // specifies that user information is valid for 30 seconds, which is correctly
        // enforced - the extended cookie lifetime is purely for UX error detection.
        res.cookie('registrationData', JSON.stringify(cookieData), {
            maxAge: (REGISTER_TIMEOUT + 60) * 1000, // 90 seconds total (30 sec timeout + 60 sec detection window)
            httpOnly: true
        });

        return res.json({ success: true });

    } catch (err) {
        console.error('storeRegistrationData error', err);
        res.status(500).json({ success: false, message: 'Failed to store registration data' });
    }
};

/**
 * Handles final registration POST request (REST API endpoint).
 * Validates timeout, checks email uniqueness, creates user, and clears registration cookie.
 * @async
 * @function register
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User email address
 * @param {string} req.body.password - User password
 * @param {string} req.body.firstName - User's first name
 * @param {string} req.body.lastName - User's last name
 * @param {Object} req.cookies - Request cookies
 * @param {string} [req.cookies.registrationData] - Registration data cookie
 * @param {Object} res - Express response object
 * @returns {Promise<void>}
 */
exports.register = async (req, res) => {
    try {
        const { email, password, firstName, lastName } = req.body;

        // Note: Model handles all validation and sanitization via beforeValidate hook

        const registrationData = req.cookies.registrationData;

        // Check if registration cookie exists
        if (!registrationData) {
            return res.status(400).json({
                success: false,
                message: 'Registration timeout expired. Please start again.',
                timeout: true
            });
        }

        // Validate cookie data and check timeout
        try {
            const data = JSON.parse(registrationData);
            const now = Date.now();
            const cookieAge = (now - data.timestamp) / 1000;

            // If timeout expired, return error
            if (cookieAge >= REGISTER_TIMEOUT) {
                res.clearCookie('registrationData');
                return res.status(400).json({
                    success: false,
                    message: 'Registration timeout expired. Please start again.',
                    timeout: true
                });
            }
        } catch (e) {
            res.clearCookie('registrationData');
            return res.status(400).json({
                success: false,
                message: 'Invalid registration data. Please start again.',
                timeout: true
            });
        }

        // IMPORTANT: Check if email already exists (double-check for concurrent registrations)
        // This second check is crucial because multiple users might register simultaneously.
        // Scenario: User A starts registration with email@test.com, passes first check,
        // then User B registers with same email and completes first. When User A submits
        // their password, we need to catch this conflict here before creating duplicate entry.
        const userExists = await User.emailExists(email);
        if (userExists) {
            res.clearCookie('registrationData');
            return res.status(400).json({
                success: false,
                message: 'this email is already in use, please choose another one',
                emailExists: true
            });
        }

        // Create user
        const user = await User.createUser({
            email,
            password,
            firstName,
            lastName
        });

        res.clearCookie('registrationData');

        res.cookie('registrationSuccess', 'you are now registered', {
            maxAge: 60000,
            httpOnly: true
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: {
                id: user.id,
                email: user.email
            }
        });

    } catch (err) {
        // Handle Sequelize validation errors
        if (err.name === 'SequelizeValidationError') {
            return res.status(400).json({
                success: false,
                message: err.errors[0].message
            });
        }

        // Handle Sequelize unique constraint errors
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                success: false,
                message: 'This email is already in use, please choose another one',
                emailExists: true
            });
        }

        res.status(400).json({
            success: false,
            message: err.message || 'An error occurred during registration'
        });
    }
};