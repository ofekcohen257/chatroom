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
- **30-Second Registration Timeout** - Cookie-based temporary data storage
- **Server-Side Validation** - Name format, email uniqueness checks
- **Client-Side Validation** - HTML5 form validation with pattern matching
- **httpOnly Cookies** - Secure cookie handling
- **Case-Insensitive Email** - Automatic lowercase conversion
- **Double Email Check** - Validated at Step 1 and final submission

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
│   └── validators.js           # Validation functions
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

### Input Validation
- **Client-Side**: HTML5 pattern matching, required fields, length limits
- **Server-Side**: Name format validation, email format validation

### Cookie Security
- **httpOnly**: Prevents XSS attacks by restricting JavaScript access
- **maxAge**: Automatic expiration after 30 seconds for registration data
- **Signed Cookies**: Session cookies are signed for integrity

### Session Security
- Session data stored server-side
- Session ID in cookie only
- Automatic session expiration

---

## 🧪 Testing

### Test Registration Timeout

1. Fill Step 1 and click "Next"
2. Wait 31 seconds
3. Click "Register" or "Back"
4. **Expected**: Error message "Registration timeout expired. Please start again."
5. Redirect to Step 1 with cleared form

### Test Form Persistence

1. Fill Step 1 and click "Next"
2. Within 30 seconds, refresh the page
3. **Expected**: Step 2 shows with data preserved

### Test Email Validation

1. Attempt to register with existing email
2. **Expected**: Error message "this email is already in use, please choose another one"

---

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

## 🔮 Future Enhancements

- [ ] Database integration (SQLite/PostgreSQL)
- [ ] Password hashing with bcrypt
- [ ] Email verification system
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