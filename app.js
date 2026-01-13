// app.js
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');

// Load routes
const loginRouter = require('./routes/auth/login');
const registerRouter = require('./routes/auth/register');
const authApiRouter = require('./routes/auth/api');
const chatroomRouter = require('./routes/chatroom');

// Load error controller
const errorController = require('./controllers/errors');

const app = express();

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Middleware
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
    // TODO: Move to environment variable in production
    // Example: process.env.SESSION_SECRET
    // Generate with: require('crypto').randomBytes(32).toString('hex')
    secret: 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24, // 24 hours
        httpOnly: true,
        secure: false // Set to true in production with HTTPS
    }
}));

console.log('Using in-memory array storage with session management - ready to go!');

// ===== WEB ROUTES (Views, Forms) =====
app.use('/', loginRouter);
app.use('/register', registerRouter);
app.use('/chatroom', chatroomRouter);

// ===== API ROUTES (REST - JSON Responses) =====
app.use('/register', authApiRouter);

// Catch 404 and forward to error handler
app.use(errorController.get404);

// General error handler
app.use(errorController.handleError);

module.exports = app;