/**
 * @fileoverview Error handling controller for 404 and general errors.
 * @module controllers/errors
 * @requires http-errors
 */

'use strict';

const createError = require('http-errors');

/**
 * Handles 404 Not Found errors.
 * Creates a 404 error and passes it to the error handler middleware.
 * @function get404
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
exports.get404 = (req, res, next) => {
    // Create 404 error and pass to error handler
    next(createError(404));
};

/**
 * General error handler middleware.
 * Renders error page with appropriate status code. Shows full error details in development.
 * @function handleError
 * @param {Error} err - Error object
 * @param {number} [err.status] - HTTP status code
 * @param {string} err.message - Error message
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
exports.handleError = (err, req, res, next) => {
    console.error('Error occurred:', err);

    // Set locals, only providing error in development
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    // Render the error page
    res.status(err.status || 500);
    res.render('error', {
        pageTitle: 'Error',
        pageStyle: 'error',
        path: ''
    });
};

/**
 * Creates a custom HTTP error with a specific status code.
 * @function createError
 * @param {string} message - Error message
 * @param {number} [statusCode=500] - HTTP status code
 * @returns {Error} HTTP error object
 */
exports.createError = (message, statusCode = 500) => {
    return createError(statusCode, message);
};