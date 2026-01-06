// Store form data
let formData = {
    firstName: '',
    lastName: '',
    email: '',
    password: ''
};

// Helper functions
const showError = (message) => {
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    successMessage.style.display = 'none';
};

const showSuccess = (message) => {
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    errorMessage.style.display = 'none';
};

const hideMessages = () => {
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';
};

// Validate name (letters only)
const isValidName = (name) => {
    const nameRegex = /^[a-zA-Z]+$/;
    return nameRegex.test(name);
};

// Handle Stage 1 submission
const handleStage1Submit = async (e) => {
    e.preventDefault();
    hideMessages();

    const firstName = document.getElementById('firstName').value.trim().toLowerCase();
    const lastName = document.getElementById('lastName').value.trim().toLowerCase();
    const email = document.getElementById('email').value.trim().toLowerCase();

    // Basic validation
    if (!firstName || !lastName || !email) {
        showError('All fields are required');
        return;
    }

    // Validate names contain only letters
    if (!isValidName(firstName)) {
        showError('First name must contain only letters');
        return;
    }
    if (!isValidName(lastName)) {
        showError('Last name must contain only letters');
        return;
    }

    try {
        // Validate email via API
        const response = await fetch('/register/validate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(data.message || 'Email validation failed');
            return;
        }

        // Store data in cookie via server
        const storeResponse = await fetch('/register/store', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ firstName, lastName, email })
        });

        if (!storeResponse.ok) {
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
const handleBackButton = () => {
    hideMessages();
    document.getElementById('stage2Form').style.display = 'none';
    document.getElementById('stage1Form').style.display = 'block';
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

    try {
        // Submit registration via API
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: formData.email,
                password: password,
                firstName: formData.firstName,
                lastName: formData.lastName
            })
        });

        const data = await response.json();

        if (!response.ok) {
            // Check if timeout occurred or email already exists
            if (data.timeout) {
                showError(data.message);
                // Redirect to stage 1 after a delay
                setTimeout(() => {
                    location.href = '/register';
                }, 2000);
                return;
            }

            if (data.emailExists) {
                showError(data.message);
                // Redirect to stage 1 after a delay
                setTimeout(() => {
                    location.href = '/register';
                }, 2000);
                return;
            }

            showError(data.message || 'Registration failed');
            return;
        }

        // Success! Redirect to login
        showSuccess('Registration successful. Redirecting to login...');
        setTimeout(() => {
            location.href = '/';
        }, 1500);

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
    if (stage2Form.style.display === 'block') {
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