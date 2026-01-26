/**
 * @fileoverview Database connection configuration using Sequelize ORM.
 * Establishes connection to MariaDB database with environment-based configuration.
 * @module models/index
 * @requires sequelize
 */
'use strict';

// models/index.js
const { Sequelize } = require('sequelize');

/**
 * Database name from environment or default.
 * @constant {string}
 */
const DB_NAME = process.env.DB_NAME || 'mydb';

/**
 * Database username from environment or default.
 * @constant {string}
 */
const DB_USER = process.env.DB_USER || 'internet';

/**
 * Database password from environment or default.
 * @constant {string}
 */
const DB_PASS = process.env.DB_PASS || 'internet';

/**
 * Database host from environment or default.
 * @constant {string}
 */
const DB_HOST = process.env.DB_HOST || 'localhost';

/**
 * Database port from environment or default.
 * @constant {number}
 */
const DB_PORT = process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306;

/**
 * Sequelize instance configured for MariaDB connection.
 * Provides database connection and ORM functionality for all models.
 * @type {Sequelize}
 * @property {string} dialect - Database dialect (mariadb)
 * @property {string} host - Database host
 * @property {number} port - Database port
 * @property {boolean} logging - Whether to log SQL queries (disabled)
 */
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASS, {
    host: DB_HOST,
    dialect: 'mariadb',
    port: DB_PORT,
    logging: false,
});

module.exports = sequelize;