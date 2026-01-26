/**
 * @fileoverview Main Express application configuration and initialization.
 * Sets up middleware, routes, database connection, and error handling.
 * @module app
 * @requires dotenv
 * @requires http-errors
 * @requires express
 * @requires path
 * @requires cookie-parser
 * @requires morgan
 * @requires express-session
 * @requires connect-flash
 * @requires models/index
 * @requires models/user
 * @requires models/message
 */
'use strict';

require('dotenv').config(); // This line reads the .env file and puts it into process.env

const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');
const flash = require('connect-flash');

// Database connection
const sequelize = require('./models/index');
require('./models/user');    // Register User model with Sequelize
require('./models/message'); // Register Message model with Sequelize

// Load routes
const loginRouter = require('./routes/auth/login');
const registerRouter = require('./routes/auth/register');
const authApiRouter = require('./routes/auth/api');
const chatroomRouter = require('./routes/chatroom/chatroom');

const messageActionRouter = require('./routes/messages/index');
const messageApiRouter = require('./routes/messages/api');

// Load error controller
const errorController = require('./controllers/errors');

/**
 * Express application instance.
 * @type {express.Application}
 */
const app = express();

/**
 * Initialize database connection and sync models.
 * Uses IIFE (Immediately Invoked Function Expression) for async/await at top level.
 * @async
 * @function initializeDatabase
 */
(async () => {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        // Sync all models with database
        await sequelize.sync();
        console.log('All models were synchronized successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
})();

/**
 * Configure view engine.
 * @property {string} views - Path to view templates directory
 * @property {string} view engine - Template engine (EJS)
 */
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// ===== MIDDLEWARE CONFIGURATION =====

/**
 * HTTP request logger middleware (Morgan).
 * Logs requests in 'dev' format to console.
 */
app.use(logger('dev'));

/**
 * Body parser middleware for JSON payloads.
 * Parses incoming JSON requests and makes data available in req.body.
 */
app.use(express.json());

/**
 * Body parser middleware for URL-encoded form data.
 * Parses incoming form submissions and makes data available in req.body.
 */
app.use(express.urlencoded({ extended: false }));

/**
 * Cookie parser middleware.
 * Parses Cookie header and makes cookies available in req.cookies.
 */
app.use(cookieParser());

/**
 * Static file serving middleware.
 * Serves static assets (CSS, JS, images) from the 'public' directory.
 */
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Session middleware configuration.
 * Manages user sessions with server-side storage.
 * @property {string} secret - Secret key for signing session ID cookie
 * @property {boolean} resave - Don't save session if unmodified
 * @property {boolean} saveUninitialized - Don't create session until something stored
 * @property {Object} cookie - Cookie settings
 * @property {number} cookie.maxAge - Session duration (24 hours)
 * @property {boolean} cookie.httpOnly - Prevent client-side JS access
 * @property {boolean} cookie.secure - Use HTTPS only (false for development)
 */
app.use(session({

    secret: 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 24 hours
        httpOnly: true,
        secure: false // Set to true in production with HTTPS
    }
}));

/**
 * Flash message middleware.
 * Provides flash messages functionality for one-time notifications.
 */
app.use(flash());

/**
 * Global variables middleware.
 * Makes flash messages and user session data available to all views.
 * @function globalVariablesMiddleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
app.use((req, res, next) => {
    // Make flash messages available to all views
    res.locals.errorMessage = req.flash('error');
    res.locals.successMessage = req.flash('success');

    // Make user session data available to all views
    res.locals.user = req.session.userId ? {
        id: req.session.userId,
        firstName: req.session.userFirstName,
        lastName: req.session.userLastName
    } : null;
    next();
});

console.log('Server started with MariaDB persistence!');

// ===== WEB ROUTES (Views, Forms) =====
/**
 * Web routes - HTML views and form submissions
 */
app.use('/', loginRouter);
app.use('/register', registerRouter);
app.use('/chatroom', chatroomRouter);
app.use('/chatroom', messageActionRouter);

// ===== API ROUTES (REST - JSON Responses) =====
/**
 * API routes - REST endpoints with JSON responses
 */
app.use('/register', authApiRouter);
app.use('/chatroom/api/messages', messageApiRouter);

// ===== ERROR HANDLING =====

/**
 * 404 error handler.
 * Catches all unmatched routes and forwards to error handler.
 */
app.use(errorController.get404);

/**
 * General error handler.
 * Renders error page with appropriate status code.
 * Shows full error details in development environment.
 */
app.use(errorController.handleError);

module.exports = app;