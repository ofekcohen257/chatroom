/**
 * @fileoverview Registration page specific logic.
 * Handles two-stage registration flow, form validation, and cookie management.
 * @module register
 * @requires common
 */

'use strict';

/**
 * Stores form data during the registration process.
 * @type {Object}
 * @property {string} firstName - User's first name
 * @property {string} lastName - User's last name
 * @property {string} email - User's email address
 * @property {string} password - User's password
 */
let formData = {
    firstName: '',
    lastName: '',
    email: '',
    password: ''
};

/**
 * Sets up auto-hide functionality for server timeout error message.
 * Automatically dismisses the error alert after 5 seconds if not manually dismissed.
 * @function setupAutoHideTimeoutError
 */
const setupAutoHideTimeoutError = () => {
    const timeoutError = document.getElementById('serverTimeoutError');
    if (timeoutError) {
        setTimeout(() => {
            // Use Bootstrap's Alert API to properly close the alert
            const bsAlert = bootstrap.Alert.getInstance(timeoutError) || new bootstrap.Alert(timeoutError);
            bsAlert.close();
        }, 5000); // 5 seconds
    }
};


/**
 * Validates email format in real-time.
 * Checks for @word.word pattern.
 * @function validateEmailFormat
 * @param {string} email - Email address to validate
 * @returns {boolean} True if valid, false otherwise
 */
const validateEmailFormat = (email) => {
    // Regex: must have @ followed by domain with at least one dot
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
};

/**
 * Shows visual feedback for email validation.
 * @function showEmailValidationFeedback
 * @param {HTMLElement} emailInput - Email input element
 * @param {boolean} isValid - Whether email is valid
 */
const showEmailValidationFeedback = (emailInput, isValid) => {
    if (!emailInput) return;

    if (isValid) {
        emailInput.style.borderColor = '#28a745'; // Green
        emailInput.style.boxShadow = '0 0 0 0.2rem rgba(40, 167, 69, 0.25)';
    } else {
        emailInput.style.borderColor = '#dc3545'; // Red
        emailInput.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)';
    }
};

/**
 * Clears email validation feedback.
 * @function clearEmailValidationFeedback
 * @param {HTMLElement} emailInput - Email input element
 */
const clearEmailValidationFeedback = (emailInput) => {
    if (!emailInput) return;
    emailInput.style.borderColor = '';
    emailInput.style.boxShadow = '';
};

/**
 * Sets up real-time email validation.
 * @function setupEmailValidation
 */
const setupEmailValidation = () => {
    const emailInput = document.getElementById('email');

    if (!emailInput) return;

    emailInput.addEventListener('input', () => {
        const email = emailInput.value.trim();

        // Only validate if user has typed something
        if (email.length === 0) {
            clearEmailValidationFeedback(emailInput);
            return;
        }

        // Check if email has basic format
        const isValid = validateEmailFormat(email);
        showEmailValidationFeedback(emailInput, isValid);
    });

    // Clear feedback on focus
    emailInput.addEventListener('focus', () => {
        if (emailInput.value.trim().length === 0) {
            clearEmailValidationFeedback(emailInput);
        }
    });
};

/**
 * Handles Stage 1 form submission (basic information).
 * Validates email availability and stores data in cookie.
 * @async
 * @function handleStage1Submit
 * @param {Event} e - The submit event
 */
const handleStage1Submit = async (e) => {
    e.preventDefault();
    hideMessages();

    // Get submit button for loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Validating...';

    const firstName = toLowerCase(document.getElementById('firstName').value);
    const lastName = toLowerCase(document.getElementById('lastName').value);
    const email = toLowerCase(document.getElementById('email').value);

    // Basic validation
    if (!firstName || !lastName || !email) {
        showError('All fields are required');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }

    // EMAIL FORMAT VALIDATION
    if (!validateEmailFormat(email)) {
        showError('Please enter a valid email address (e.g., user@example.com)');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;

        // Show visual feedback
        const emailInput = document.getElementById('email');
        showEmailValidationFeedback(emailInput, false);
        return;
    }

    try {
        // Validate email via API
        const result = await postJSON('/register/validate', { email });

        if (!result.ok) {
            showError(result.data.message || 'Email validation failed');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            return;
        }

        // Store data in cookie via server
        const storeResult = await postJSON('/register/store', { firstName, lastName, email });

        if (!storeResult.ok) {
            showError('Failed to store registration data');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            return;
        }

        // Store data locally for form display
        formData = { firstName, lastName, email, password: '' };

        // Move to stage 2
        document.getElementById('stage1Form').style.display = 'none';
        document.getElementById('stage2Form').style.display = 'block';

    } catch (error) {
        showError('An error occurred. Please try again.');
        console.error('Error:', error);
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
};

/**
 * Handles back button click from Stage 2 to Stage 1.
 * Updates server cookie to mark stage2 as false.
 * @async
 * @function handleBackButton
 */
const handleBackButton = async () => {
    hideMessages();

    // Use stored formData values (don't read from hidden form fields)
    const firstName = formData.firstName || '';
    const lastName  = formData.lastName || '';
    const email     = formData.email || '';

    // Send update to server to mark stage2: false in the cookie
    try {
        const result = await postJSON('/register/store', {
            firstName,
            lastName,
            email,
            stage2: false
        });

        // Check if timeout occurred
        if (!result.ok && result.data?.timeout) {
            showError(result.data.message);
            redirectAfter('/register', 1000);
            return;
        }

        if (!result.ok) {
            // Don't proceed if there was an error
            return;
        }

        // Only update UI if server response was successful
        document.getElementById('stage2Form').style.display = 'none';
        document.getElementById('stage1Form').style.display = 'block';

        // Update local formData too
        formData = { firstName, lastName, email, password: '' };

    } catch (err) {
        console.error('Failed to update registration cookie:', err);
        showError('An error occurred. Please try again.');
    }
};

/**
 * Handles Stage 2 form submission (password setup).
 * Validates passwords match and submits final registration.
 * @async
 * @function handleStage2Submit
 * @param {Event} e - The submit event
 */
const handleStage2Submit = async (e) => {
    e.preventDefault();
    hideMessages();

    // Get submit button for loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Registering...';

    const password = document.getElementById('password').value;
    const verifyPassword = document.getElementById('verifyPassword').value;

    // Validate passwords match
    if (password !== verifyPassword) {
        showError('Passwords do not match');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }

    // Validate password length
    if (password.length > 32) {
        showError('Password must be at most 32 characters');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }

    if (password.length === 0) {
        showError('Password is required');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        return;
    }

    try {
        // Submit registration via API
        const result = await postJSON('/register', {
            email: formData.email,
            password: password,
            firstName: formData.firstName,
            lastName: formData.lastName
        });

        if (!result.ok) {
            // Check if timeout occurred or email already exists
            if (result.data.timeout) {
                showError(result.data.message);
                redirectAfter('/register', 1000);
                return;
            }

            if (result.data.emailExists) {
                showError(result.data.message);
                redirectAfter('/register', 1000);
                return;
            }

            showError(result.data.message || 'Registration failed');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            return;
        }

        // Success! Redirect to login
        showSuccess('Registration successful. Redirecting to login...');
        redirectAfter('/', 1500);

    } catch (error) {
        showError('An error occurred. Please try again.');
        console.error('Error:', error);
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
};

/**
 * Sets up real-time password match validation.
 * Provides visual feedback (green/red border) when passwords match or don't match.
 * @function setupPasswordMatchValidation
 */
const setupPasswordMatchValidation = () => {
    const password = document.getElementById('password');
    const verifyPassword = document.getElementById('verifyPassword');

    if (!password || !verifyPassword) return;

    // Show visual feedback when typing in verify password field
    verifyPassword.addEventListener('input', () => {
        if (password.value && verifyPassword.value) {
            if (password.value === verifyPassword.value) {
                verifyPassword.style.borderColor = '#28a745'; // Green
                verifyPassword.style.boxShadow = '0 0 0 0.2rem rgba(40, 167, 69, 0.25)';
            } else {
                verifyPassword.style.borderColor = '#dc3545'; // Red
                verifyPassword.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)';
            }
        } else {
            // Reset to default
            verifyPassword.style.borderColor = '';
            verifyPassword.style.boxShadow = '';
        }
    });

    // Also check when password field changes
    password.addEventListener('input', () => {
        if (verifyPassword.value) {
            // Trigger validation if verify password already has value
            verifyPassword.dispatchEvent(new Event('input'));
        }
    });
};

/**
 * Initializes all event listeners when DOM is ready.
 * Sets up form handlers, password validation, and auto-hide functionality.
 * @listens DOMContentLoaded
 */
document.addEventListener('DOMContentLoaded', () => {
    // Get DOM elements
    const stage1Form = document.getElementById('stage1Form');
    const stage2Form = document.getElementById('stage2Form');
    const backBtn = document.getElementById('backBtn');

    // Attach event listeners
    if (stage1Form) {
        stage1Form.addEventListener('submit', handleStage1Submit);
    }

    if (stage2Form) {
        stage2Form.addEventListener('submit', handleStage2Submit);
    }

    if (backBtn) {
        backBtn.addEventListener('click', handleBackButton);
    }

    // Setup password match visual feedback
    setupPasswordMatchValidation();

    //Setup email validation
    setupEmailValidation();

    // Setup auto-hide for timeout error message
    setupAutoHideTimeoutError();

    // Load form data from cookie if available (already pre-populated by server in EJS)
    // Check if we're on stage 2 and need to restore formData
    if (stage2Form && stage2Form.style.display === 'block') {
        const firstNameInput = document.getElementById('firstName');
        const lastNameInput = document.getElementById('lastName');
        const emailInput = document.getElementById('email');

        if (firstNameInput && lastNameInput && emailInput) {
            formData = {
                firstName: firstNameInput.value,
                lastName: lastNameInput.value,
                email: emailInput.value,
                password: ''
            };
        }
    }
});
