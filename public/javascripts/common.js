/**
 * @fileoverview Shared utility functions for login and register pages.
 * Provides common functionality like error handling, AJAX requests, and password toggles.
 * @module common
 */

'use strict';

/**
 * Shows an error message and hides any success message.
 * @function showError
 * @param {string} message - The error message to display
 */
const showError = (message) => {
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }

    if (successMessage) {
        successMessage.style.display = 'none';
    }
};

/**
 * Shows a success message and hides any error message.
 * @function showSuccess
 * @param {string} message - The success message to display
 */
const showSuccess = (message) => {
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    if (successMessage) {
        successMessage.textContent = message;
        successMessage.style.display = 'block';
    }

    if (errorMessage) {
        errorMessage.style.display = 'none';
    }
};

/**
 * Hides both error and success messages.
 * @function hideMessages
 */
const hideMessages = () => {
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    if (errorMessage) {
        errorMessage.style.display = 'none';
    }

    if (successMessage) {
        successMessage.style.display = 'none';
    }
};

/**
 * Converts a string to lowercase and trims whitespace.
 * @function toLowerCase
 * @param {string} str - The string to convert
 * @returns {string} Lowercased and trimmed string, or empty string if input is falsy
 */
const toLowerCase = (str) => {
    return str ? str.trim().toLowerCase() : '';
};

/**
 * Makes a POST request with JSON data.
 * @async
 * @function postJSON
 * @param {string} url - The URL to send the request to
 * @param {Object} data - The data object to send as JSON
 * @returns {Promise<Object>} Promise resolving to response object with ok, status, and data properties
 * @throws {Error} If the fetch request fails
 * @example
 * const result = await postJSON('/api/endpoint', { key: 'value' });
 * if (result.ok) {
 *   console.log(result.data);
 * }
 */
const postJSON = async (url, data) => {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const jsonData = await response.json();

        return {
            ok: response.ok,
            status: response.status,
            data: jsonData
        };
    } catch (error) {
        console.error('Fetch error:', error);
        throw error;
    }
};

/**
 * Redirects to a URL after a specified delay.
 * @function redirectAfter
 * @param {string} url - The URL to redirect to
 * @param {number} [delay=1500] - Delay in milliseconds before redirecting
 */
const redirectAfter = (url, delay = 1500) => {
    setTimeout(() => {
        location.href = url;
    }, delay);
};

/**
 * Sets up password visibility toggle functionality.
 * Toggles between password and text input types and updates the icon accordingly.
 * @function setupPasswordToggle
 * @param {string} passwordId - ID of the password input element
 * @param {string} toggleBtnId - ID of the toggle button element
 * @param {string} toggleIconId - ID of the icon element to update
 */
const setupPasswordToggle = (passwordId, toggleBtnId, toggleIconId) => {
    const toggleBtn = document.getElementById(toggleBtnId);
    const passwordField = document.getElementById(passwordId);
    const toggleIcon = document.getElementById(toggleIconId);

    if (toggleBtn && passwordField && toggleIcon) {
        toggleBtn.addEventListener('click', () => {
            // Toggle the type attribute
            const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordField.setAttribute('type', type);
            
            // Toggle the icon (eye open/closed)
            toggleIcon.textContent = type === 'password' ? '👁️' : '🙈';
        });
    }
};

/**
 * Common initialization for all pages.
 * Sets up password toggles if they exist on the page.
 * @listens DOMContentLoaded
 */
document.addEventListener('DOMContentLoaded', () => {
    // Setup password toggles if they exist on the page
    setupPasswordToggle('password', 'togglePassword', 'togglePasswordIcon');
    setupPasswordToggle('verifyPassword', 'toggleVerifyPassword', 'toggleVerifyPasswordIcon');
});
