// controllers/auth.js
const User = require('../models/user');
const validators = require('../utils/validators');

// REGISTER_TIMEOUT in seconds (30 seconds as per requirements)
const REGISTER_TIMEOUT = 30;

/**
 * Display login page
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
 * Handle login POST request
 */
exports.login = async (req, res) => {
    try {
        let { email, password } = req.body;

        // Sanitize input - trim and lowercase
        email = validators.sanitizeString(email);
        password = password ? password.trim() : '';

        // Validate email
        if (!validators.isValidEmail(email)) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid email',
                successMessage: null
            });
        }

        // Validate password
        if (!password) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid password',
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

        // TODO: Use bcrypt.compare() in production
        if (user.password !== password) {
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
 * Display registration page
 */
exports.showRegistrationPage = (req, res) => {
    const registrationDataCookie = req.cookies.registrationData;
    let registrationDataValid = null;

    if (registrationDataCookie) {
        try {
            const data = JSON.parse(registrationDataCookie);
            const now = Date.now();
            const cookieAge = (now - data.timestamp) / 1000;

            if (cookieAge < REGISTER_TIMEOUT && data.firstName && data.lastName && data.email) {
                registrationDataValid = data;
            } else {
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
        showStage2: showStage2
    });
};

/**
 * Validate email endpoint (for AJAX)
 */
exports.validateEmail = async (req, res) => {
    let { email } = req.body;

    try {
        // Sanitize input - trim and lowercase
        email = validators.sanitizeString(email);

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
 * Store registration data in cookie (called from frontend after stage 1 validation)
 */
exports.storeRegistrationData = (req, res) => {
    try {
        let { firstName = '', lastName = '', email = '', stage2 } = req.body;

        // Check if existing cookie has expired (when updating, e.g., going back)
        const existingCookie = req.cookies.registrationData;
        let originalTimestamp = Date.now(); // Default to now for new registrations

        if (existingCookie) {
            try {
                const data = JSON.parse(existingCookie);
                const now = Date.now();
                const cookieAge = (now - data.timestamp) / 1000;

                // If timeout expired, clear cookie and return error
                if (cookieAge >= REGISTER_TIMEOUT) {
                    res.clearCookie('registrationData');
                    return res.status(400).json({
                        success: false,
                        message: 'Registration timeout expired. Please start again.',
                        timeout: true
                    });
                }

                // Preserve original timestamp when updating (e.g., going back)
                originalTimestamp = data.timestamp;
            } catch (e) {
                // Invalid cookie format, clear it
                res.clearCookie('registrationData');
            }
        } else {
            // If stage2 is false (going back) but there's no cookie, it means timeout expired
            if (stage2 === false) {
                return res.status(400).json({
                    success: false,
                    message: 'Registration timeout expired. Please start again.',
                    timeout: true
                });
            }
        }

        // Sanitize inputs - trim whitespace
        firstName = validators.sanitizeName(firstName);
        lastName = validators.sanitizeName(lastName);
        email = validators.sanitizeString(email);

        // Validate first name if provided
        if (firstName && !validators.isValidName(firstName)) {
            return res.status(400).json({
                success: false,
                message: 'First name must be 3-32 letters only'
            });
        }

        // Validate last name if provided
        if (lastName && !validators.isValidName(lastName)) {
            return res.status(400).json({
                success: false,
                message: 'Last name must be 3-32 letters only'
            });
        }

        // Validate email if provided
        if (email && !validators.isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Valid email is required'
            });
        }

        // Convert to lowercase after validation (names were validated in original case)
        firstName = firstName.toLowerCase();
        lastName = lastName.toLowerCase();

        // Build cookie data - preserve original timestamp
        const cookieData = {
            firstName,
            lastName,
            email,
            stage2: stage2 !== undefined ? !!stage2 : true, // default to true for step 1 submission
            timestamp: originalTimestamp // Keep original timestamp, don't reset!
        };

        // Store/update cookie
        res.cookie('registrationData', JSON.stringify(cookieData), {
            maxAge: REGISTER_TIMEOUT * 1000,
            httpOnly: true
        });

        return res.json({ success: true });

    } catch (err) {
        console.error('storeRegistrationData error', err);
        res.status(500).json({ success: false, message: 'Failed to store registration data' });
    }
};

/**
 * Handle registration POST request (REST API - returns JSON)
 */
exports.register = async (req, res) => {
    try {
        let { email, password, firstName, lastName } = req.body;

        // Sanitize inputs - trim whitespace
        firstName = validators.sanitizeName(firstName);
        lastName = validators.sanitizeName(lastName);
        email = validators.sanitizeString(email);
        password = password ? password.trim() : '';

        // Validate first name
        if (!validators.isValidName(firstName)) {
            return res.status(400).json({
                success: false,
                message: 'First name must be 3-32 letters only'
            });
        }

        // Validate last name
        if (!validators.isValidName(lastName)) {
            return res.status(400).json({
                success: false,
                message: 'Last name must be 3-32 letters only'
            });
        }

        // Validate email
        if (!validators.isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Valid email is required'
            });
        }

        // Validate password
        if (!password || password.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Password is required'
            });
        }

        if (password.length > 32) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at most 32 characters'
            });
        }

        // Convert to lowercase after validation
        firstName = firstName.toLowerCase();
        lastName = lastName.toLowerCase();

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

        // Check if email already exists (double-check for concurrent registrations)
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
        res.status(400).json({
            success: false,
            message: err.message || 'An error occurred during registration'
        });
    }
};