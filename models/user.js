
/**
 * @fileoverview User model definition with authentication and validation.
 * Defines schema, validations, hooks for password hashing, and custom static methods.
 * @module models/user
 * @requires sequelize
 * @requires models/index
 * @requires bcrypt
 */

'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./index'); // Imports your MariaDB connection
const bcrypt = require('bcrypt');

/**
 * User model representing a registered user in the system.
 * Includes automatic password hashing and data sanitization.
 * @typedef {Object} User
 * @property {number} id - Auto-incrementing primary key
 * @property {string} email - User's email address (unique, validated, lowercased)
 * @property {string} password - Hashed password (bcrypt, max 72 chars)
 * @property {string} firstName - User's first name (3-32 chars, letters only, lowercased)
 * @property {string} lastName - User's last name (3-32 chars, letters only, lowercased)
 * @property {Date} createdAt - Timestamp when user was created (auto-generated)
 * @property {Date} updatedAt - Timestamp when user was last updated (auto-generated)
 */

/**
 * Sequelize User model with comprehensive validation and security features.
 * @type {import('sequelize').Model}
 * @property {Object} schema - Model schema definition
 */
const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: {
            msg: 'This email is already in use, please choose another one'
        },
        validate: {
            isEmail: {
                msg: 'Valid email is required'
            },
            notEmpty: {
                msg: 'Email cannot be empty'
            }
        }
    },
    password: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Password is required'
            },
            len: {
                args: [1, 72], // Bcrypt max input length is 72 bytes
                msg: 'Password must be between 1 and 72 characters'
            }
        }
    },
    firstName: {
        type: DataTypes.STRING(32),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'First name is required'
            },
            len: {
                args: [3, 32],
                msg: 'First name must be 3-32 characters'
            },
            isAlpha: {
                msg: 'First name must contain only letters'
            }
        }
    },
    lastName: {
        type: DataTypes.STRING(32),
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Last name is required'
            },
            len: {
                args: [3, 32],
                msg: 'Last name must be 3-32 characters'
            },
            isAlpha: {
                msg: 'Last name must contain only letters'
            }
        }
    }
}, {
    timestamps: true,
    hooks: {
        /**
         * beforeValidate hook - Sanitizes user input before validation.
         * Trims whitespace and converts to lowercase for consistency.
         * @function beforeValidate
         * @param {User} user - User instance being validated
         * @returns {void}
         */
        beforeValidate: (user) => {
            if (user.email) {
                user.email = user.email.trim().toLowerCase();
            }
            if (user.firstName) {
                user.firstName = user.firstName.trim().toLowerCase();
            }
            if (user.lastName) {
                user.lastName = user.lastName.trim().toLowerCase();
            }
            if (user.password) {
                user.password = user.password.trim();
            }
        },

        /**
         * beforeCreate hook - Hashes password before creating new user.
         * Uses bcrypt with salt rounds of 10 for secure password storage.
         * @async
         * @function beforeCreate
         * @param {User} user - User instance being created
         * @returns {Promise<void>}
         */
        beforeCreate: async (user) => {
            if (user.password) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        },

        /**
         * beforeUpdate hook - Hashes password before updating user (if password changed).
         * Only rehashes if password field was modified to avoid unnecessary hashing.
         * @async
         * @function beforeUpdate
         * @param {User} user - User instance being updated
         * @returns {Promise<void>}
         */
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        }
    }
});

/**
 * Checks if an email address already exists in the database.
 * Static method for email uniqueness validation.
 * @async
 * @function emailExists
 * @memberof User
 * @param {string} email - Email address to check
 * @returns {Promise<boolean>} True if email exists, false otherwise
 * @example
 * const exists = await User.emailExists('test@example.com');
 * if (exists) {
 *   console.log('Email already registered');
 * }
 */
User.emailExists = async function(email) {
    const user = await this.findOne({ where: { email } });
    return !!user;
};

/**
 * Creates a new user with automatic validation and password hashing.
 * Static method that wraps Sequelize's create with comprehensive error handling.
 * @async
 * @function createUser
 * @memberof User
 * @param {Object} userData - User data object
 * @param {string} userData.email - User's email address
 * @param {string} userData.password - User's plain text password (will be hashed)
 * @param {string} userData.firstName - User's first name
 * @param {string} userData.lastName - User's last name
 * @returns {Promise<User>} Created user instance
 * @throws {SequelizeValidationError} If validation fails
 * @throws {SequelizeUniqueConstraintError} If email already exists
 * @example
 * try {
 *   const user = await User.createUser({
 *     email: 'john@example.com',
 *     password: 'securePassword123',
 *     firstName: 'John',
 *     lastName: 'Doe'
 *   });
 *   console.log('User created:', user.id);
 * } catch (error) {
 *   console.error('Creation failed:', error.message);
 * }
 */
User.createUser = async function(userData) {
    // Note: Sequelize model automatically handles:
    // - Required field validation (allowNull: false)
    // - Email uniqueness (unique: true)
    // - Field validation (isEmail, len, isAlpha)
    // - Sanitization (beforeValidate hook)
    return await this.create(userData);
};

module.exports = User;