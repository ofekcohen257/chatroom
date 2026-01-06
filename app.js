// app.js
const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const sequelize = require('./models/index');

// Load routes
const indexRouter = require('./routes/index');
const registerRouter = require('./routes/register');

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

// Database initialization
(async () => {
  try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');
    await sequelize.sync();
    console.log('All models were synchronized successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
})();

// Routes
app.use('/', indexRouter);
app.use('/register', registerRouter);

// Catch 404 and forward to error handler
app.use(errorController.get404);

// General error handler
app.use(errorController.handleError);

module.exports = app;