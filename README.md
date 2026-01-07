[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/4Rg9eMR5)

# My ChatRoom - Login & Registration System

A secure web-based authentication system built with Node.js, Express, and EJS templating. Features a two-step registration process with cookie-based session management and comprehensive validation.

## Authors
- **Ofek Cohen** - ofekcoh@edu.jmc.ac.il
- **Noam Mazouz** - noammaz@edu.jmc.ac.il

---

## 📋 Features

### Authentication System
- **User Registration** - Two-step registration process with email validation
- **User Login** - Secure authentication with session management
- **Session Management** - 24-hour persistent sessions using express-session
- **Protected Routes** - Chatroom accessible only to authenticated users

### Two-Step Registration Process

#### Step 1: Basic Information
- First Name (3-32 letters, a-z only)
- Last Name (3-32 letters, a-z only)
- Email (validated format, case-insensitive)
- Real-time email availability check

#### Step 2: Password Setup
- Password entry with confirmation
- Maximum 32 characters
- Back button to return to Step 1

### Security Features
- **30-Second Registration Timeout** - Cookie-based temporary data storage with enforcement on all actions
- **Input Sanitization** - All inputs trimmed; spaces-only input treated as empty
- **Server-Side Validation** - Comprehensive validation for all fields (format, empty, length)
- **Client-Side Validation** - HTML5 form validation with pattern matching
- **httpOnly Cookies** - Secure cookie handling prevents XSS attacks
- **Case-Insensitive Email** - Automatic lowercase conversion and validation
- **Double Email Check** - Validated at Step 1 and final submission
- **Empty Input Protection** - Multi-layer defense against empty/spaces-only submissions

### Cookie & Session Management
- **Registration Cookie** - Stores form data for 30 seconds during registration
- **Session Cookie** - Maintains user authentication for 24 hours
- **Form Persistence** - Data preserved on refresh within timeout window
- **Automatic Cleanup** - Expired cookies and sessions handled automatically

---

## 🛠️ Technologies Used

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **express-session** - Session management middleware
- **cookie-parser** - Cookie parsing middleware
- **EJS** - Embedded JavaScript templating

### Frontend
- **Vanilla JavaScript** - Client-side interactivity
- **Bootstrap 5** - UI framework
- **Fetch API** - AJAX requests for seamless UX

### Data Storage
- **In-Memory Array** - User data storage (development)
- **Session Store** - Server-side session management

---

## 📁 Project Structure

```
.
├── app.js                      # Application entry point
├── bin/
│   └── www                     # Server startup script
├── controllers/
│   ├── auth.js                 # Authentication logic
│   └── errors.js               # Error handling
├── middleware/
│   └── auth.js                 # Authentication middleware
├── models/
│   ├── index.js                # Database connection
│   └── user.js                 # User model
├── routes/
│   ├── chatroom.js             # Chatroom routes
│   ├── login.js                # Login routes
│   └── register.js             # Registration routes
├── public/
│   ├── javascripts/
│   │   ├── common.js           # Shared utilities
│   │   └── register.js         # Registration logic
│   ├── stylesheets/
│   │   └── style.css           # Custom styles
│   └── images/
│       └── welcome.png         # Welcome banner
├── utils/
│   └── validators.js           # Validation & sanitization functions
└── views/
    ├── chatroom.ejs            # Chatroom page
    ├── login.ejs               # Login page
    ├── register.ejs            # Registration page
    ├── error.ejs               # Error page
    └── includes/
        ├── head.ejs            # HTML head template
        └── end.ejs             # HTML closing template
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ex5-express-noam_mazouz_ofeck_choen
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

---

## 📖 Usage

### Registration Flow

1. **Navigate to Registration**
   - From login page, click "Register"
   - Or visit: `http://localhost:3000/register`

2. **Complete Step 1**
   - Enter first name (3-32 letters only)
   - Enter last name (3-32 letters only)
   - Enter valid email address
   - Click "Next"

3. **Complete Step 2**
   - Enter password (max 32 characters)
   - Confirm password
   - Click "Register"
   - Or click "Back" to modify Step 1 information

4. **Login**
   - Redirected to login page with success message
   - Enter registered email and password
   - Access chatroom

### Login Flow

1. **Navigate to Login**
   - Visit: `http://localhost:3000/`

2. **Enter Credentials**
   - Email address
   - Password
   - Click "Login"

3. **Access Chatroom**
   - Automatically redirected to `/chatroom`
   - Session valid for 24 hours

---

## ⚙️ Configuration

### Session Configuration (app.js)
```javascript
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
```

### Registration Timeout (controllers/auth.js)
```javascript
const REGISTER_TIMEOUT = 30; // seconds
```

---

## 🔒 Security Features

### Input Sanitization & Validation

#### Multi-Layer Defense System

**Layer 1: Client-Side (HTML5)**
- `required` attributes prevent empty submission
- `pattern="[a-zA-Z]+"` for names (letters only)
- `type="email"` for email validation
- `minlength` and `maxlength` constraints

**Layer 2: Server-Side Sanitization**
- **All inputs trimmed** - Leading/trailing whitespace removed
- **Spaces-only treated as empty** - Per professor's requirements
- **Email normalized** - Converted to lowercase
- **Names preserved** - Case validated before storage

**Layer 3: Server-Side Validation**
- **First Name**: Empty check, letters only (a-z), 3-32 characters
- **Last Name**: Empty check, letters only (a-z), 3-32 characters
- **Email**: Empty check, valid format validation, uniqueness check
- **Password**: Empty check, maximum 32 characters

**Layer 4: Business Logic**
- Email existence checked twice (Step 1 and final submission)
- Cookie timeout validation on all actions (Register and Back buttons)
- Session-based authentication for protected routes

### Cookie Security
- **httpOnly**: Prevents XSS attacks by restricting JavaScript access
- **maxAge**: Automatic expiration after 30 seconds for registration data
- **Timestamp Preservation**: Timer never resets once registration starts
- **Secure Storage**: Session cookies signed for integrity

### Session Security
- Session data stored server-side only
- Session ID in httpOnly cookie
- 24-hour session expiration
- Automatic cleanup of expired sessions

### Attack Prevention
- ✅ Empty input attacks blocked
- ✅ Spaces-only input rejected
- ✅ Direct API calls validated
- ✅ Bypassed HTML5 validation caught server-side
- ✅ Malformed data sanitized and validated
- ✅ Concurrent registration attempts handled

## 📦 Dependencies

```json
{
  "express": "~4.16.1",
  "express-session": "^1.17.1",
  "cookie-parser": "~1.4.4",
  "ejs": "~2.6.1",
  "morgan": "~1.9.1",
  "http-errors": "~1.6.3"
}
```

---

## 🐛 Known Limitations

- User data stored in memory (resets on server restart)
- Passwords stored in plain text (use bcrypt in production)
- No email verification
- No password strength requirements
- Single-server deployment only (no session sharing)

---

## ✅ Key Implementation Details

### Sanitization Functions (`utils/validators.js`)

```javascript
// Sanitizes email - trim and lowercase
exports.sanitizeString = (str) => {
    return str ? str.trim().toLowerCase() : '';
};

// Sanitizes names - trim only (preserve case for validation)
exports.sanitizeName = (name) => {
    return name ? name.trim() : '';
};
```

### Validation Functions

- `isValidName()` - Validates 3-32 letters, rejects empty/spaces-only
- `isValidEmail()` - Validates email format, rejects empty/spaces-only
- `isValidPassword()` - Validates password constraints

### Cookie Timeout Logic

The 30-second timer:
- Starts when Step 1 is submitted
- **Never resets** (timestamp preserved through updates)
- Enforced on both "Register" and "Back" buttons
- Validated on page refresh
- Browser automatically deletes cookie after 30 seconds

---

## 🔮 Future Enhancements

- [ ] Database integration (SQLite/PostgreSQL)
- [ ] Password hashing with bcrypt
- [ ] Email verification system
- [ ] Minimum password length requirement
- [ ] Password strength meter
- [ ] Remember me functionality
- [ ] Rate limiting for login attempts
- [ ] CSRF protection
- [ ] Two-factor authentication

---

## 📄 License

This project is created for educational purposes.

---

## 🙏 Acknowledgments

- Express.js documentation
- Bootstrap documentation
- JMC Computer Science Department