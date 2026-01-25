// app.js
'use strict';
require('dotenv').config(); // This line reads the .env file and puts it into process.env
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');
const flash = require('connect-flash');

const sequelize = require('./models/index');
require('./models/user');    // Just importing them registers them with sequelize
require('./models/message');

// Load routes
const loginRouter = require('./routes/auth/login');
const registerRouter = require('./routes/auth/register');
const authApiRouter = require('./routes/auth/api');
const chatroomRouter = require('./routes/chatroom');
const messageActionRouter = require('./routes/messages/index');

// Load error controller
const errorController = require('./controllers/errors');

const app = express();

(async () => {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');
        //await sequelize.sync({ force: true }); // Use force: true only in development to reset DB
        await sequelize.sync();
        console.log('All models were synchronized successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
})();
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
app.use(flash());

// This "Global Variables" middleware makes these variables
// available to Person B in the EJS without you passing them every time.
app.use((req, res, next) => {
    res.locals.errorMessage = req.flash('error');
    res.locals.successMessage = req.flash('success');
    // Also helpful: make the user session available everywhere
    res.locals.user = req.session.userId ? {
        id: req.session.userId,
        firstName: req.session.userFirstName,
        lastName: req.session.userLastName
    } : null;
    next();
});

console.log('Server started with MariaDB persistence!');

// ===== WEB ROUTES (Views, Forms) =====
app.use('/', loginRouter);
app.use('/register', registerRouter);
app.use('/chatroom', chatroomRouter);
app.use('/chatroom', messageActionRouter);

// ===== API ROUTES (REST - JSON Responses) =====
app.use('/register', authApiRouter);
app.use('/chatroom/api/messages', chatroomApiRouter);

// Catch 404 and forward to error handler
app.use(errorController.get404);

// General error handler
app.use(errorController.handleError);

module.exports = app;