[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/4Rg9eMR5)

# My ChatRoom - Real-Time Chat Application

A secure, real-time web-based chat application built with Node.js, Express, MariaDB, and EJS templating. Features comprehensive authentication, two-step registration, real-time message updates via polling, and advanced search capabilities.

## Authors
- **Ofek Cohen** - ofekcoh@edu.jmc.ac.il
- **Noam Mazouz** - noammaz@edu.jmc.ac.il

---

## 📋 Features

### Authentication System
- **User Registration** - Two-step registration process with email validation
- **User Login** - Secure authentication with bcrypt password hashing
- **Session Management** - 24-hour persistent sessions using express-session
- **Protected Routes** - Chatroom accessible only to authenticated users
- **Cross-Tab Logout Detection** - Automatic logout across all browser tabs

### Two-Step Registration Process

#### Step 1: Basic Information
- First Name (3-32 letters, a-z only)
- Last Name (3-32 letters, a-z only)
- Email (validated format, case-insensitive, real-time availability check)
- Visual feedback for email validation (green/red borders)

#### Step 2: Password Setup
- Password entry with confirmation (max 72 characters for bcrypt)
- Real-time password match validation (visual feedback)
- Password visibility toggle (show/hide)
- Back button to return to Step 1

### Real-Time Chatroom Features

#### Message Management
- **Create Messages** - Post messages to the chatroom (max 1000 characters)
- **Edit Messages** - Update your own messages with real-time updates
- **Delete Messages** - Remove your own messages with confirmation dialog
- **Soft Delete** - Paranoid mode enabled for data recovery
- **Authorization** - Users can only edit/delete their own messages

#### Real-Time Updates
- **10-Second Polling** - Automatic message updates every 10 seconds
- **Optimized Polling** - Only fetches messages updated since last check
- **Immediate Updates** - Chat refreshes instantly after add/edit/delete operations
- **Visibility-Based Polling** - Pauses when tab is hidden, resumes when visible
- **Connection Status** - Visual indicator showing online/offline/loading states

#### Search Functionality
- **Real-Time Search** - Debounced search as you type (500ms delay)
- **Content Filtering** - Search messages by content using SQL LIKE queries
- **Search Results Count** - Display number of matching messages
- **Clear Search** - One-click return to full chat view
- **Keyboard Shortcuts** - Press Escape to clear search

#### User Experience
- **Message Timestamps** - Human-readable relative time (e.g., "5 minutes ago")
- **Message Ownership** - Visual distinction for own messages (highlighted background)
- **Edit Indicators** - Shows "(edited)" tag on modified messages
- **Sender Information** - Display first and last name with each message
- **Scroll Management** - Auto-scroll to bottom for latest messages
- **Loading States** - Button loading indicators during operations

### Security Features

#### Authentication & Authorization
- **bcrypt Password Hashing** - Passwords hashed with salt rounds of 10
- **Session-Based Auth** - Server-side session storage
- **Route Protection** - Middleware guards all protected endpoints
- **Ownership Verification** - Server-side checks for edit/delete operations
- **Session Expiration Handling** - Auto-redirect to login on 401/403 responses
- **Cross-Tab Security** - Logout propagates across all open tabs

#### Input Validation & Sanitization
- **30-Second Registration Timeout** - Cookie-based temporary data storage
- **Multi-Layer Validation** - Client-side HTML5 + server-side Sequelize validation
- **Input Sanitization** - Automatic trim and lowercase via Sequelize hooks
- **Empty Input Protection** - Spaces-only input treated as empty
- **XSS Prevention** - HTML escaping for all user-generated content
- **SQL Injection Prevention** - Sequelize parameterized queries

#### Database Security
- **Unique Constraints** - Email uniqueness enforced at database level
- **Field Validation** - Length, format, and type validation via Sequelize
- **Paranoid Mode** - Soft delete for messages (adds deletedAt timestamp)
- **Foreign Key Constraints** - Referential integrity between users and messages

### Cookie & Session Management
- **Registration Cookie** - 30-second timeout, httpOnly, timestamp preservation
- **Session Cookie** - 24-hour duration, httpOnly, secure in production
- **Form Persistence** - Registration data preserved within timeout window
- **Automatic Cleanup** - Expired cookies handled automatically
- **Cross-Tab Sync** - localStorage for logout coordination

---

## 🛠️ Technologies Used

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Sequelize** - ORM for database management
- **MariaDB** - Relational database
- **bcrypt** - Password hashing
- **express-session** - Session management middleware
- **cookie-parser** - Cookie parsing middleware
- **connect-flash** - Flash messages for user feedback

### Frontend
- **Vanilla JavaScript** - Client-side interactivity
- **Bootstrap 5** - UI framework and modal components
- **Fetch API** - AJAX requests for real-time updates
- **LocalStorage API** - Cross-tab logout detection

### Database
- **MariaDB** - Primary database
- **Sequelize ORM** - Database abstraction layer
- **Paranoid Mode** - Soft delete functionality
- **Hooks** - Automatic data sanitization and password hashing

---

## 📁 Project Structure

```
.
├── app.js                      # Application entry point
├── bin/
│   └── www                     # Server startup script
├── controllers/
│   ├── auth.js                 # Authentication logic (login, register, validation)
│   ├── messages.js             # Message CRUD operations
│   └── errors.js               # Error handling (404, 500)
├── middleware/
│   └── auth.js                 # Authentication & authorization middleware
├── models/
│   ├── index.js                # Sequelize database connection
│   ├── user.js                 # User model with bcrypt hooks
│   ├── message.js              # Message model with paranoid mode
│   ├── contact.js              # Contact model (example)
│   └── order.js                # Order model (example)
├── routes/
│   ├── auth/
│   │   ├── login.js            # Login routes (GET, POST)
│   │   ├── register.js         # Registration routes (GET)
│   │   └── api.js              # Registration API (validate, store, register)
│   ├── chatroom/
│   │   └── chatroom.js         # Chatroom page route
│   └── messages/
│       └── index.js            # Message routes (create, delete, update, fetch)
├── public/
│   ├── javascripts/
│   │   ├── common.js           # Shared utilities (error handling, fetch wrapper)
│   │   ├── register.js         # Two-step registration logic
│   │   └── chatroom.js         # Real-time chat functionality
│   ├── stylesheets/
│   │   └── style.css           # Custom styles
│   └── images/
│       └── welcome.png         # Welcome banner
└── views/
    ├── chatroom.ejs            # Chatroom page with messages list
    ├── login.ejs               # Login page
    ├── register.ejs            # Two-step registration page
    ├── error.ejs               # Error page (404, 500)
    └── includes/
        ├── head.ejs            # HTML head template
        └── end.ejs             # HTML closing template
```

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** (Node Package Manager)
- **MariaDB** (v10.5 or higher)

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

3. **Set up MariaDB**

   Start MariaDB service:
   ```bash
   # Windows
   net start MariaDB
   
   # Linux/Mac
   sudo systemctl start mariadb
   ```

   Create database and user:
   ```bash
   mysql -u root -p
   ```

   ```sql
   CREATE DATABASE IF NOT EXISTS mydb;
   CREATE USER IF NOT EXISTS 'internet'@'localhost' IDENTIFIED BY 'internet';
   GRANT ALL PRIVILEGES ON mydb.* TO 'internet'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

4. **Configure environment variables (optional)**

   Create a `.env` file:
   ```env
   DB_NAME=mydb
   DB_USER=internet
   DB_PASS=internet
   DB_HOST=localhost
   DB_PORT=3306
   SESSION_SECRET=your-secret-key-change-in-production
   ```

5. **Start the server**
   ```bash
   npm start
   ```

6. **Open in browser**
   ```
   http://localhost:3000
   ```

---

## 📖 Usage

### Registration Flow

1. **Navigate to Registration**
   - From login page, click "Register"
   - Or visit: `http://localhost:3000/register`

2. **Complete Step 1 - Basic Information**
   - Enter first name (3-32 letters only)
   - Enter last name (3-32 letters only)
   - Enter valid email address
   - Email validation happens in real-time (green/red border feedback)
   - Click "Next"
   - **30-second timer starts here**

3. **Complete Step 2 - Password Setup**
   - Enter password (max 72 characters)
   - Confirm password (visual feedback for match/mismatch)
   - Use eye icon to show/hide password
   - Click "Register" to complete
   - Or click "Back" to modify Step 1 information
   - **Must complete within 30 seconds of Step 1 submission**

4. **Login**
   - Redirected to login page with success message
   - Enter registered email and password
   - Access chatroom

### Chatroom Usage

1. **Sending Messages**
   - Type message in input field (max 1000 characters)
   - Press "Send" or hit Enter
   - Message appears immediately

2. **Editing Messages**
   - Click "Edit" button on your own message
   - Modify content in modal dialog
   - Click "Save Changes"
   - Message updates instantly for all users

3. **Deleting Messages**
   - Click "Delete" button on your own message
   - Confirm deletion in modal dialog
   - Message removed immediately (soft deleted)

4. **Searching Messages**
   - Type search query in search box
   - Results appear automatically after 500ms
   - Or click search button 🔍
   - Press "Clear Search" or hit Escape to return to full chat
   - Search result count displayed

5. **Logging Out**
   - Click "Logout" button
   - All open tabs automatically log out
   - Redirected to login page

---

## ⚙️ Configuration

### Database Configuration (models/index.js)
```javascript
const DB_NAME = process.env.DB_NAME || 'mydb';
const DB_USER = process.env.DB_USER || 'internet';
const DB_PASS = process.env.DB_PASS || 'internet';
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306;
```

### Session Configuration (app.js)
```javascript
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 24 hours
        httpOnly: true,
        secure: false // Set to true in production with HTTPS
    }
}));
```

### Polling Configuration (public/javascripts/chatroom.js)
```javascript
const POLLING = 10000; // 10 seconds - easily configurable
```

### Registration Timeout (controllers/auth.js)
```javascript
const REGISTER_TIMEOUT = 30; // seconds
```

---

## 🔒 Security Features

### Password Security
- **bcrypt Hashing** - Industry-standard password hashing
- **Salt Rounds** - 10 rounds for optimal security/performance balance
- **Automatic Hashing** - Sequelize hooks hash passwords on create/update
- **Max Length** - 72 characters (bcrypt limit)

### Session Security
- **httpOnly Cookies** - Prevents XSS attacks
- **Server-Side Storage** - Session data never exposed to client
- **24-Hour Expiration** - Automatic session cleanup
- **Secure Flag** - Enabled in production (HTTPS only)

### Input Validation

#### Client-Side (HTML5)
- `required` attributes
- `pattern` for name validation (letters only)
- `type="email"` for email format
- `minlength` and `maxlength` constraints
- `maxlength` prevents oversized inputs

#### Server-Side (Sequelize + Custom)
- **Automatic Sanitization** - beforeValidate hooks trim and lowercase
- **Field Validation** - isEmail, isAlpha, len validators
- **Unique Constraints** - Database-level email uniqueness
- **Empty Check** - Reject spaces-only input
- **Double Validation** - Email checked at Step 1 and final submission

### Authorization
- **Ownership Checks** - `isMessageOwner` middleware verifies user owns message
- **Session Validation** - All protected routes require valid session
- **API Authentication** - REST endpoints verify user identity
- **Concurrent Safety** - Race condition handling for email registration

### XSS Prevention
- **HTML Escaping** - `escapeHtml()` function sanitizes all message content
- **Content Security** - User input never executed as HTML
- **Template Escaping** - EJS automatically escapes output

---

## 📦 Dependencies

```json
{
  "bcrypt": "^5.1.1",
  "connect-flash": "^0.1.1",
  "cookie-parser": "~1.4.4",
  "dotenv": "^17.2.3",
  "ejs": "~2.6.1",
  "express": "~4.16.1",
  "express-session": "^1.17.1",
  "http-errors": "~1.6.3",
  "mariadb": "^3.4.0",
  "morgan": "~1.9.1",
  "sequelize": "^6.37.5"
}
```

---

## 🎯 Key Implementation Details

### Real-Time Updates with Optimized Polling

**Client Side (chatroom.js):**
```javascript
// Only fetch messages updated since last check
if (lastUpdate) {
    params.append('lastUpdate', lastUpdate);
}

// Update timestamp from server response
if (data.timestamp && !searchQuery) {
    lastUpdate = data.timestamp;
}

// Only render if there are actual updates
if (data.hasUpdates !== false || lastUpdate === null || searchQuery) {
    renderMessages(data.messages || data || []);
}
```

**Server Side (controllers/messages.js):**
```javascript
// Only return messages updated after lastUpdate timestamp
if (lastUpdate) {
    whereClause.updatedAt = {
        [Op.gt]: new Date(lastUpdate)
    };
}

// Tell client if there are no updates
if (lastUpdate && messages.length === 0) {
    return res.json({ hasUpdates: false, timestamp });
}
```

**Benefits:**
- Reduces bandwidth usage
- Minimizes database queries
- Prevents unnecessary DOM re-renders
- Improves performance with many users

### Cross-Tab Logout Detection

**Implementation:**
```javascript
// Set flag in localStorage when logging out
localStorage.setItem('chatroom_logout', Date.now().toString());

// Listen for storage events in other tabs
window.addEventListener('storage', (e) => {
    if (e.key === 'chatroom_logout' && e.newValue) {
        handleSessionExpired();
    }
});

// Periodic backup check (every second)
setInterval(() => {
    const logoutFlag = localStorage.getItem('chatroom_logout');
    if (logoutFlag) {
        const logoutTime = parseInt(logoutFlag, 10);
        if (Date.now() - logoutTime < 2000) {
            handleSessionExpired();
        }
    }
}, 1000);
```

### Two-Step Registration with Timeout

**Cookie Management:**
```javascript
// Preserve original timestamp throughout process
const originalTimestamp = data.timestamp;

// Cookie stores: firstName, lastName, email, stage2, timestamp
res.cookie('registrationData', JSON.stringify({
    firstName,
    lastName,
    email,
    stage2: true,
    timestamp: originalTimestamp  // Never resets!
}), {
    maxAge: (REGISTER_TIMEOUT + 60) * 1000,  // 90s for detection window
    httpOnly: true
});

// Validation checks cookie age
const cookieAge = (Date.now() - data.timestamp) / 1000;
if (cookieAge >= REGISTER_TIMEOUT) {
    return res.status(400).json({
        success: false,
        message: 'Registration timeout expired. Please start again.',
        timeout: true
    });
}
```

### Sequelize Hooks for Automatic Processing

**User Model (models/user.js):**
```javascript
hooks: {
    beforeValidate: (user) => {
        // Automatic sanitization before validation
        if (user.email) user.email = user.email.trim().toLowerCase();
        if (user.firstName) user.firstName = user.firstName.trim().toLowerCase();
        if (user.lastName) user.lastName = user.lastName.trim().toLowerCase();
        if (user.password) user.password = user.password.trim();
    },
    beforeCreate: async (user) => {
        // Automatic password hashing on user creation
        if (user.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
        }
    },
    beforeUpdate: async (user) => {
        // Rehash password if changed
        if (user.changed('password')) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
        }
    }
}
```

---

## 🐛 Error Handling

### Network Errors
- **Connection Timeout** - 10-second timeout with retry logic
- **Offline Detection** - Checks `navigator.onLine` status
- **Session Expiration** - Auto-redirect to login on 401/403
- **Server Errors** - User-friendly error messages
- **Auto-Dismiss Alerts** - Alerts close after 5 seconds

### Form Validation Errors
- **Empty Input** - "All fields are required"
- **Invalid Email** - "Please enter a valid email address"
- **Email Exists** - "This email is already in use"
- **Password Mismatch** - "Passwords do not match"
- **Timeout Expired** - "Registration timeout expired. Please start again."

### Database Errors
- **Connection Refused** - Clear error message with troubleshooting steps
- **Validation Errors** - Sequelize validation messages displayed to user
- **Unique Constraint Violations** - Handled gracefully with user-friendly messages
---

## 📄 License

This project is created for educational purposes as part of the JMC Computer Science program.

---

## 🙏 Acknowledgments

- **JMC Computer Science Department** - Course instruction and guidance
- **Express.js Documentation** - Web framework reference
- **Sequelize Documentation** - ORM implementation guide
- **Bootstrap Documentation** - UI component library
- **MDN Web Docs** - JavaScript and Web API references
- **Stack Overflow Community** - Problem-solving assistance

---

## 📞 Support

For questions or issues, contact:
- **Ofek Cohen** - ofekcoh@edu.jmc.ac.il
- **Noam Mazouz** - noammaz@edu.jmc.ac.il

---

## 🎓 Academic Integrity

This project was developed as part of coursework. All code is original work by the authors listed above, with references to external resources documented in comments where applicable.