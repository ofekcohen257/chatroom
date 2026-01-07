// models/user.js

/* DATABASE CODE
const { DataTypes } = require('sequelize');
const sequelize = require('./index');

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
*/

// ARRAY-BASED STORAGE
let storageArray = [];
let nextId = 1;

// Mock User object to maintain same API
const User = {
    /**
     * Find one user by criteria
     * @param {Object} options - Query options
     * @param {Object} options.where - Where conditions
     * @returns {Promise<Object|null>}
     */
    findOne: async function(options) {
        const { where } = options;

        if (where && where.email) {
            const user = storageArray.find(u => u.email === where.email);
            return user || null;
        }

        return null;
    },

    /**
     * Create a new user
     * @param {Object} userData
     * @returns {Promise<Object>}
     */
    create: async function(userData) {
        const { email, password, firstName, lastName } = userData;

        // Simple email validation
        if (!email || !email.includes('@')) {
            throw new Error('Invalid email format');
        }

        // Check if email already exists
        const exists = storageArray.find(u => u.email === email);
        if (exists) {
            throw new Error('Email already exists');
        }

        const newUser = {
            id: nextId++,
            email,
            password,
            firstName,
            lastName,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        storageArray.push(newUser);
        return newUser;
    },

    /**
     * Check if email already exists
     * @param {string} email
     * @returns {Promise<boolean>}
     */
    emailExists: async function(email) {
        const user = storageArray.find(u => u.email === email);
        return !!user;
    },

    /**
     * Create a new user with validation
     * @param {Object} userData
     * @param {string} userData.email
     * @param {string} userData.password
     * @param {string} userData.firstName
     * @param {string} userData.lastName
     * @returns {Promise<Object>}
     */
    createUser: async function(userData) {
        const { email, password, firstName, lastName } = userData;

        if (!email || !password || !firstName || !lastName) {
            throw new Error('Email, password, first name and last name are required');
        }

        const exists = await this.emailExists(email);
        if (exists) {
            throw new Error(`User with email ${email} already exists`);
        }

        return await this.create({ email, password, firstName, lastName });
    }
};

module.exports = User;