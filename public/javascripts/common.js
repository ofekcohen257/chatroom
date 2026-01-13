// common.js - Shared utility functions for login and register pages

// Helper function to show error message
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

// Helper function to show success message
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

// Helper function to hide all messages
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

// Convert string to lowercase
const toLowerCase = (str) => {
    return str ? str.trim().toLowerCase() : '';
};

// Make a POST request with JSON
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

// Redirect after delay
const redirectAfter = (url, delay = 1500) => {
    setTimeout(() => {
        location.href = url;
    }, delay);
};

// Setup password toggle functionality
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

// Common initialization for all pages
document.addEventListener('DOMContentLoaded', () => {
    // Setup password toggles if they exist on the page
    setupPasswordToggle('password', 'togglePassword', 'togglePasswordIcon');
    setupPasswordToggle('verifyPassword', 'toggleVerifyPassword', 'toggleVerifyPasswordIcon');
});