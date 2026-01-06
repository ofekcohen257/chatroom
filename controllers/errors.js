// controllers/errors.js
const createError = require('http-errors');

/**
 * Render 404 page
 */
exports.get404 = (req, res, next) => {
    // Create 404 error and pass to error handler
    next(createError(404));
};

/**
 * Handle general errors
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
        path: ''
    });
};

/**
 * Create a custom error with status code
 * @param {string} message
 * @param {number} statusCode
 * @returns {Error}
 */
exports.createError = (message, statusCode = 500) => {
    return createError(statusCode, message);
};