// models/user.js
const { DataTypes } = require('sequelize');
const sequelize = require('./index');

/** User Model */
const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    timestamps: true
});

/**
 * Check if email already exists
 * @param {string} email
 * @returns {Promise<boolean>}
 */
User.emailExists = async function(email) {
    const user = await User.findOne({ where: { email } });
    return !!user;
};

/**
 * Create a new user
 * @param {Object} userData
 * @param {string} userData.email
 * @param {string} userData.password
 * @param {string} userData.username
 * @param {string} userData.firstName
 * @param {string} userData.lastName
 * @returns {Promise<User>}
 */
User.createUser = async function(userData) {
    const { email, password, username, firstName, lastName } = userData;

    if (!email || !password || !username || !firstName || !lastName) {
        throw new Error('Email, password, username, first name and last name are required');
    }

    const exists = await User.emailExists(email);
    if (exists) {
        throw new Error(`User with email ${email} already exists`);
    }

    return await User.create({ email, password, username, firstName, lastName });
};

module.exports = User;