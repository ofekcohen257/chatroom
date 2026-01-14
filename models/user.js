const { DataTypes } = require('sequelize');
const sequelize = require('./index'); // Imports your MariaDB connection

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
        validate: { isEmail: true }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    firstName: { type: DataTypes.STRING, allowNull: false },
    lastName: { type: DataTypes.STRING, allowNull: false }
}, {
    timestamps: true
});

// Add helper methods that controllers depend on
User.emailExists = async function(email) {
    const user = await this.findOne({ where: { email } });
    return !!user;
};

User.createUser = async function(userData) {
    const { email, password, firstName, lastName } = userData;
    
    if (!email || !password || !firstName || !lastName) {
        throw new Error('Email, password, first name and last name are required');
    }
    
    const exists = await this.emailExists(email);
    if (exists) {
        throw new Error(`User with email ${email} already exists`);
    }
    
    return await this.create({ email, password, firstName, lastName });
};

module.exports = User;