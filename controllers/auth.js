// controllers/auth.js
const User = require('../models/user');

// REGISTER_TIMEOUT in seconds (30 seconds as per requirements)
const REGISTER_TIMEOUT = 30;

/**
 * Display login page
 */
exports.showLoginPage = (req, res, next) => {
    // Check if there's a success message from registration
    const successMessage = req.cookies.registrationSuccess || null;

    // Clear the success message cookie after displaying it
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
exports.login = async (req, res, next) => {
    try {
        let { email, password } = req.body;

        // Convert email to lowercase for case-insensitive comparison
        email = email.toLowerCase();

        // Find user
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid email or password',
                successMessage: null
            });
        }

        // TODO: Add password comparison (use bcrypt in production)
        if (user.password !== password) {
            return res.status(401).render('login', {
                pageTitle: 'My ChatRoom',
                path: '/login',
                error: 'Invalid email or password',
                successMessage: null
            });
        }

        // TODO: Set up session/JWT token
        res.redirect('/chat');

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
exports.showRegistrationPage = (req, res, next) => {
    // Check if there's registration data in cookies
    const registrationData = req.cookies.registrationData;

    let firstName = '';
    let lastName = '';
    let email = '';
    let showStage2 = false;

    // If cookie exists and hasn't expired, pre-populate the form
    if (registrationData) {
        try {
            const data = JSON.parse(registrationData);
            const now = Date.now();
            const cookieAge = (now - data.timestamp) / 1000; // in seconds

            // If within REGISTER_TIMEOUT, use the data
            if (cookieAge <= REGISTER_TIMEOUT) {
                firstName = data.firstName || '';
                lastName = data.lastName || '';
                email = data.email || '';
                showStage2 = data.stage2 || false;
            } else {
                // Timeout expired, clear the cookie
                res.clearCookie('registrationData');
            }
        } catch (e) {
            // Invalid cookie data, clear it
            res.clearCookie('registrationData');
        }
    }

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
exports.validateEmail = async (req, res, next) => {
    let { email } = req.body;

    try {
        // Convert email to lowercase for case-insensitive comparison
        email = email.toLowerCase();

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
 * Store registration data in cookie (called from frontend after stage 1 validation)
 */
exports.storeRegistrationData = (req, res, next) => {
    try {
        let { firstName, lastName, email } = req.body;

        // Convert to lowercase for case-insensitive storage
        firstName = firstName.toLowerCase();
        lastName = lastName.toLowerCase();
        email = email.toLowerCase();

        // Create cookie data with timestamp
        const cookieData = {
            firstName,
            lastName,
            email,
            stage2: true, // Indicate user is on stage 2
            timestamp: Date.now()
        };

        // Set cookie with REGISTER_TIMEOUT expiry
        res.cookie('registrationData', JSON.stringify(cookieData), {
            maxAge: REGISTER_TIMEOUT * 1000, // Convert to milliseconds
            httpOnly: false // Allow client-side access
        });

        res.json({ success: true });

    } catch (err) {
        res.status(500).json({
            message: 'An error occurred storing registration data'
        });
    }
};

/**
 * Handle registration POST request (REST API - returns JSON)
 */
exports.register = async (req, res, next) => {
    try {
        let { email, password, firstName, lastName } = req.body;

        // Convert to lowercase for case-insensitive comparison
        email = email.toLowerCase();
        firstName = firstName.toLowerCase();
        lastName = lastName.toLowerCase();

        // Check if registration data exists in cookie and is still valid
        const registrationData = req.cookies.registrationData;

        if (registrationData) {
            try {
                const data = JSON.parse(registrationData);
                const now = Date.now();
                const cookieAge = (now - data.timestamp) / 1000;

                // If timeout expired, return error
                if (cookieAge > REGISTER_TIMEOUT) {
                    res.clearCookie('registrationData');
                    return res.status(400).json({
                        success: false,
                        message: 'Registration timeout expired. Please start again.',
                        timeout: true
                    });
                }
            } catch (e) {
                // Invalid cookie
                res.clearCookie('registrationData');
                return res.status(400).json({
                    success: false,
                    message: 'Invalid registration data. Please start again.',
                    timeout: true
                });
            }
        }

        // Check if email already exists (double-check for concurrent registrations)
        const userExists = await User.emailExists(email);
        if (userExists) {
            // Clear the cookie and return error
            res.clearCookie('registrationData');
            return res.status(400).json({
                success: false,
                message: 'This email is already in use, please choose another one',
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

        // Clear registration data cookie
        res.clearCookie('registrationData');

        // Set success message cookie for login page
        res.cookie('registrationSuccess', 'You are now registered', {
            maxAge: 60000, // 1 minute
            httpOnly: true
        });

        // Return success JSON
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