/**
 * @fileoverview Authentication controller handling login, registration, and email validation.
 * Implements POST-Redirect-GET pattern for form submissions with flash messages.
 * Registration uses a two-stage process with cookie-based state management and 30-second timeout.
 * @module controllers/auth
 * @requires models/user
 * @requires bcrypt
 */


'use strict';

const User = require('../models/user');
const bcrypt = require('bcrypt');

/**
 * Registration timeout in seconds (30 seconds as per requirements).
 * Enforced from initial Stage 1 submission, not reset on navigation.
 * @constant {number}
 */
const REGISTER_TIMEOUT = 30;

/**
 * Displays the login page.
 * Retrieves and displays flash messages for errors and success notifications.
 * Flash messages are automatically cleared after being read.
 *
 * @function showLoginPage
 * @param {Object} req - Express request object
 * @param {Function} req.flash - Flash message function (provided by connect-flash middleware)
 * @param {Object} res - Express response object
 * @returns {void} Renders the login view
 *
 * @example
 * // Success message after registration
 * GET /login
 * // Displays: "You are now registered"
 *
 * @example
 * // Error message after failed login
 * POST /login (invalid credentials) -> redirects to GET /login
 * // Displays: "Invalid email or password"
 */
exports.showLoginPage = (req, res) => {
    res.render('login', {
        pageTitle: 'My ChatRoom',
        path: '/login',
        successMessage: req.flash('success')[0] || null,
        error: req.flash('error')[0] || null
    });
};

/**
 * Handles user login POST request.
 * Validates credentials, verifies password with bcrypt, and creates session.
 * Uses POST-Redirect-GET pattern: all errors result in flash message + redirect.
 *
 * @async
 * @function login
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User email address (will be sanitized by model)
 * @param {string} req.body.password - User password (plain text, will be compared with bcrypt)
 * @param {Object} req.session - Express session object
 * @param {Function} req.flash - Flash message function
 * @param {Object} res - Express response object
 * @returns {Promise<void>} Redirects to /chatroom on success, / on failure
 *
 * @throws {Error} Logs error to console but does not throw (handles gracefully with redirect)
 *
 * @example
 * // Successful login
 * POST /login
 * Body: { email: "user@example.com", password: "secret123" }
 * Response: 302 redirect to /chatroom
 *
 * @example
 * // Failed login - invalid credentials
 * POST /login
 * Body: { email: "wrong@example.com", password: "wrong" }
 * Response: 302 redirect to / with flash error "Invalid email or password"
 *
 * @example
 * // Failed login - missing fields
 * POST /login
 * Body: { email: "", password: "" }
 * Response: 302 redirect to / with flash error "Email and password are required"
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Note: Model handles email sanitization (trim, lowercase) via beforeValidate hook
        // We keep basic validation here for better UX (avoid database query for obvious errors)
        
        if (!email || !password) {
            req.flash('error', 'Email and password are required');
            return res.redirect('/');
        }

        const user = await User.findOne({ where: { email } });

        if (!user) {
            req.flash('error', 'Invalid email or password');
            return res.redirect('/');
        }

        // Verify password using bcrypt
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            req.flash('error', 'Invalid email or password');
            return res.redirect('/');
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
                req.flash('error', 'Login failed. Please try again.');
                return res.redirect('/');
            }
            res.redirect('/chatroom');
        });

    } catch (err) {
        console.error('Login error:', err);
        req.flash('error', 'An error occurred during login');
        res.redirect('/');
    }
};

/**
 * Displays the registration page.
 * Restores form data from cookie if available and not expired.
 * Shows timeout error message if user reloads page after registration timeout expires.
 * Supports two-stage registration process (Stage 1: personal info, Stage 2: password).
 *
 * @function showRegistrationPage
 * @param {Object} req - Express request object
 * @param {Object} req.cookies - Request cookies
 * @param {string} [req.cookies.registrationData] - JSON string containing registration data
 * @param {Object} res - Express response object
 * @returns {void} Renders the registration view
 *
 * @example
 * // Fresh registration (no cookie)
 * GET /register
 * // Renders: Stage 1 form (empty fields)
 *
 * @example
 * // Mid-registration with valid cookie
 * GET /register (with valid registrationData cookie)
 * // Renders: Stage 2 form (password fields) with pre-filled data
 *
 * @example
 * // Expired registration cookie
 * GET /register (with expired registrationData cookie)
 * // Renders: Stage 1 form with error "Registration timeout expired. Please start again."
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
 * Checks if email already exists in the database (Stage 1 validation).
 * Returns JSON response for client-side handling.
 *
 * @async
 * @function validateEmail
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - Email address to validate (will be sanitized by model)
 * @param {Object} res - Express response object
 * @returns {Promise<void>} JSON response indicating availability
 *
 * @example
 * // Email available
 * POST /register/validate
 * Body: { email: "new@example.com" }
 * Response: 200 { success: true }
 *
 * @example
 * // Email already in use
 * POST /register/validate
 * Body: { email: "existing@example.com" }
 * Response: 400 { message: "this email is already in use, please choose another one" }
 *
 * @example
 * // Server error
 * POST /register/validate
 * Response: 500 { message: "An error occurred during validation" }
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
 * Prevents timeout extension by preserving timestamp when user navigates back/forth.
 *
 * Cookie lifetime (90 seconds) exceeds registration timeout (30 seconds) to allow
 * server to detect expired registrations and show appropriate error messages.
 *
 * @function storeRegistrationData
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.firstName - User's first name (will be sanitized by model)
 * @param {string} req.body.lastName - User's last name (will be sanitized by model)
 * @param {string} req.body.email - User's email address (will be sanitized by model)
 * @param {boolean} [req.body.stage2] - Whether user is on stage 2 (true) or going back to stage 1 (false)
 * @param {Object} req.cookies - Request cookies
 * @param {string} [req.cookies.registrationData] - Existing registration data cookie
 * @param {Object} res - Express response object
 * @returns {void} JSON response indicating success or failure
 *
 * @example
 * // Stage 1 submission (new registration)
 * POST /register/store
 * Body: { firstName: "John", lastName: "Doe", email: "john@example.com" }
 * Response: 200 { success: true }
 * Cookie: registrationData={ firstName, lastName, email, stage2: true, timestamp: 1234567890 }
 *
 * @example
 * // Going back from Stage 2 to Stage 1 (preserves timestamp)
 * POST /register/store
 * Body: { firstName: "John", lastName: "Doe", email: "john@example.com", stage2: false }
 * Response: 200 { success: true }
 * Cookie: registrationData={ ..., timestamp: <original_timestamp> } // NOT reset
 *
 * @example
 * // Attempting to go back after timeout
 * POST /register/store
 * Body: { stage2: false } (no existing cookie)
 * Response: 400 { success: false, message: "Registration timeout expired...", timeout: true }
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
 * Handles final registration POST request (REST API endpoint - Stage 2).
 * Validates timeout, checks email uniqueness (race condition protection),
 * creates user with hashed password, and sets success cookie for login page.
 *
 * Includes double-check for email existence to prevent concurrent registration conflicts.
 *
 * @async
 * @function register
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User email address
 * @param {string} req.body.password - User password (plain text, will be hashed by model)
 * @param {string} req.body.firstName - User's first name
 * @param {string} req.body.lastName - User's last name
 * @param {Object} req.cookies - Request cookies
 * @param {string} [req.cookies.registrationData] - Registration data cookie with timestamp
 * @param {Object} res - Express response object
 * @returns {Promise<void>} JSON response with success or error details
 *
 * @example
 * // Successful registration
 * POST /register
 * Body: { email: "new@example.com", password: "secret", firstName: "John", lastName: "Doe" }
 * Cookies: registrationData (valid, not expired)
 * Response: 201 { success: true, message: "Registration successful", user: { id, email } }
 *
 * @example
 * // Timeout expired
 * POST /register
 * Body: { ... }
 * Cookies: registrationData (expired or missing)
 * Response: 400 { success: false, message: "Registration timeout expired...", timeout: true }
 *
 * @example
 * // Email taken by concurrent registration
 * POST /register
 * Body: { email: "taken@example.com", ... }
 * Response: 400 { success: false, message: "this email is already in use...", emailExists: true }
 *
 * @example
 * // Validation error (e.g., password too long)
 * POST /register
 * Body: { password: "x".repeat(100), ... }
 * Response: 400 { success: false, message: "Password must be between 1 and 72 characters" }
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