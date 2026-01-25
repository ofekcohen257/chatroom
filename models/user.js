'use strict';

const { DataTypes } = require('sequelize');
const sequelize = require('./index'); // Imports your MariaDB connection
const bcrypt = require('bcrypt');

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
        // Sanitize data before validation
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
        // Hash password before creating new user
        beforeCreate: async (user) => {
            if (user.password) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        },
        // Hash password before updating user (if password changed)
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        }
    }
});


User.emailExists = async function(email) {
    const user = await this.findOne({ where: { email } });
    return !!user;
};

User.createUser = async function(userData) {
    // Note: Sequelize model automatically handles:
    // - Required field validation (allowNull: false)
    // - Email uniqueness (unique: true)
    // - Field validation (isEmail, len, isAlpha)
    // - Sanitization (beforeValidate hook)
    return await this.create(userData);
};

module.exports = User;