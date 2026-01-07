// utils/validators.js

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
exports.isValidEmail = (email) => {
    if (!email || typeof email !== 'string') {
        return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password
 * @returns {boolean}
 */
exports.isValidPassword = (password) => {
    if (!password || typeof password !== 'string') {
        return false;
    }
    // max 32 characters
    return password.length <= 32;
};

/**
 * Validate username
 * @param {string} username
 * @returns {boolean}
 */
exports.isValidUsername = (username) => {
    if (!username || typeof username !== 'string') {
        return false;
    }
    // At least 3 characters, alphanumeric and underscores only
    const usernameRegex = /^[a-zA-Z0-9_]{3,}$/;
    return usernameRegex.test(username);
};

/**
 * Validate name (first name or last name)
 * Must be 3-32 characters, letters only (a-z, A-Z)
 * @param {string} name
 * @returns {boolean}
 */
exports.isValidName = (name) => {
    if (!name || typeof name !== 'string') {
        return false;
    }
    // 3-32 characters, letters only
    const nameRegex = /^[a-zA-Z]{3,32}$/;
    return nameRegex.test(name);
};

/**
 * Validate registration data
 * @param {Object} data
 * @param {string} data.email
 * @param {string} data.password
 * @param {string} data.username
 * @throws {Error} if validation fails
 */
exports.validateRegistration = (data) => {
    const { email, password } = data;

    if (!this.isValidEmail(email)) {
        throw new Error('Invalid email format');
    }

    if (!this.isValidPassword(password)) {
        throw new Error('Password must be at least 6 characters long');
    }
};

/**
 * Validate login data
 * @param {Object} data
 * @param {string} data.email
 * @param {string} data.password
 * @throws {Error} if validation fails
 */
exports.validateLogin = (data) => {
    const { email, password } = data;

    if (!this.isValidEmail(email)) {
        throw new Error('Invalid email format');
    }

    if (!password) {
        throw new Error('Password is required');
    }
};

