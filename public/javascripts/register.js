// register.js - Registration page specific logic
// Note: This file depends on common.js being loaded first

// Store form data
let formData = {
    firstName: '',
    lastName: '',
    email: '',
    password: ''
};

// Handle Stage 1 submission
const handleStage1Submit = async (e) => {
    e.preventDefault();
    hideMessages();

    const firstName = toLowerCase(document.getElementById('firstName').value);
    const lastName = toLowerCase(document.getElementById('lastName').value);
    const email = toLowerCase(document.getElementById('email').value);

    // Basic validation
    if (!firstName || !lastName || !email) {
        showError('All fields are required');
        return;
    }

    try {
        // Validate email via API
        const result = await postJSON('/register/validate', { email });

        if (!result.ok) {
            showError(result.data.message || 'Email validation failed');
            return;
        }

        // Store data in cookie via server
        const storeResult = await postJSON('/register/store', { firstName, lastName, email });

        if (!storeResult.ok) {
            showError('Failed to store registration data');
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
    }
};

// Handle back button
const handleBackButton = async () => {
    hideMessages();

    // Update UI immediately
    document.getElementById('stage2Form').style.display = 'none';
    document.getElementById('stage1Form').style.display = 'block';

    // Grab current Stage 1 input values
    const firstName = document.getElementById('firstName')?.value || '';
    const lastName  = document.getElementById('lastName')?.value || '';
    const email     = document.getElementById('email')?.value || '';

    // Update local formData too
    formData = { firstName, lastName, email, password: '' };

    // Send update to server to mark stage2: false in the cookie
    try {
        const result = await postJSON('/register/store', {
            firstName,
            lastName,
            email,
            stage2: false
        });

        if (!result.ok) {
            console.warn('Could not update registration cookie on server:', result.data?.message);
        }
    } catch (err) {
        console.error('Failed to update registration cookie:', err);
    }
};

// Handle Stage 2 submission
const handleStage2Submit = async (e) => {
    e.preventDefault();
    hideMessages();

    const password = document.getElementById('password').value;
    const verifyPassword = document.getElementById('verifyPassword').value;

    // Validate passwords match
    if (password !== verifyPassword) {
        showError('Passwords do not match');
        return;
    }

    // Validate password length
    if (password.length > 32) {
        showError('Password must be at most 32 characters');
        return;
    }

    if (password.length === 0) {
        showError('Password is required');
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
                redirectAfter('/register', 2000);
                return;
            }

            if (result.data.emailExists) {
                showError(result.data.message);
                redirectAfter('/register', 2000);
                return;
            }

            showError(result.data.message || 'Registration failed');
            return;
        }

        // Success! Redirect to login
        showSuccess('Registration successful. Redirecting to login...');
        redirectAfter('/', 1500);

    } catch (error) {
        showError('An error occurred. Please try again.');
        console.error('Error:', error);
    }
};

// Initialize all event listeners when DOM is ready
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