// public/javascripts/register.js

const stage1Form = document.getElementById('stage1Form');
const stage2Form = document.getElementById('stage2Form');
const backBtn = document.getElementById('backBtn');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');

// Store form data
let formData = {
    firstName: '',
    lastName: '',
    email: '',
    password: ''
};

// Helper function to show error
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    successMessage.style.display = 'none';
}

// Helper function to show success
function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    errorMessage.style.display = 'none';
}

// Helper function to hide messages
function hideMessages() {
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';
}

// Stage 1: Validate email and move to stage 2
stage1Form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessages();

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();

    // Basic validation
    if (!firstName || !lastName || !email) {
        showError('All fields are required');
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

        // Store data and move to stage 2
        formData.firstName = firstName;
        formData.lastName = lastName;
        formData.email = email;

        stage1Form.style.display = 'none';
        stage2Form.style.display = 'block';

    } catch (error) {
        showError('An error occurred. Please try again.');
        console.error('Error:', error);
    }
});

// Back button: return to stage 1
backBtn.addEventListener('click', () => {
    hideMessages();
    stage2Form.style.display = 'none';
    stage1Form.style.display = 'block';
});

// Stage 2: Submit registration
stage2Form.addEventListener('submit', async (e) => {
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
    if (password.length < 6) {
        showError('Password must be at least 6 characters long');
        return;
    }

    // Create username from first and last name
    const username = `${formData.firstName}${formData.lastName}`.replace(/\s+/g, '');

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
                username: username,
                firstName: formData.firstName,
                lastName: formData.lastName
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(data.message || 'Registration failed');
            return;
        }

        // Success! Redirect to login
        showSuccess('Registration successful! Redirecting to login...');
        setTimeout(() => {
            window.location.href = '/';
        }, 2000);

    } catch (error) {
        showError('An error occurred. Please try again.');
        console.error('Error:', error);
    }
});