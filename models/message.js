'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('./index');
const User = require('./user');

const Message = sequelize.define('Message', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true // prevents saving ""
        }
    },
    // link the message to a specific user
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    paranoid: true,
    timestamps: true
});

// Relationships: 1 User has Many Messages
// This part is perfect!
User.hasMany(Message, { foreignKey: 'userId' });
Message.belongsTo(User, { foreignKey: 'userId' });

module.exports = Message;