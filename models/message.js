/**
 * @fileoverview Message model definition for chatroom messages.
 * Defines schema, validations, and relationships for chat messages with soft delete support.
 * @module models/message
 * @requires sequelize
 * @requires models/index
 * @requires models/user
 */

'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('./index');
const User = require('./user');

/**
 * Message model representing a chat message in the system.
 * Implements soft deletes (paranoid mode) and automatic timestamps.
 * @typedef {Object} Message
 * @property {number} id - Auto-incrementing primary key
 * @property {string} content - Message text content (required, non-empty)
 * @property {number} userId - Foreign key to User who created the message
 * @property {Date} createdAt - Timestamp when message was created (auto-generated)
 * @property {Date} updatedAt - Timestamp when message was last updated (auto-generated)
 * @property {Date|null} deletedAt - Timestamp when message was soft-deleted (null if active)
 */

/**
 * Sequelize Message model.
 * @type {import('sequelize').Model}
 * @property {Object} schema - Model schema definition
 * @property {Object} schema.id - Primary key field
 * @property {number} schema.id.type - INTEGER data type
 * @property {boolean} schema.id.primaryKey - Marks as primary key
 * @property {boolean} schema.id.autoIncrement - Auto-increment enabled
 * @property {Object} schema.content - Message content field
 * @property {string} schema.content.type - TEXT data type for long messages
 * @property {boolean} schema.content.allowNull - Cannot be null
 * @property {Object} schema.content.validate - Validation rules
 * @property {boolean} schema.content.validate.notEmpty - Prevents empty strings
 * @property {Object} schema.userId - User foreign key field
 * @property {number} schema.userId.type - INTEGER data type
 * @property {boolean} schema.userId.allowNull - Cannot be null
 * @property {Object} options - Model options
 * @property {boolean} options.paranoid - Enables soft deletes with deletedAt field
 * @property {boolean} options.timestamps - Auto-generates createdAt and updatedAt
 */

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
            notEmpty: true
        }
    },
    /**
     * Links the message to a specific user.
     * Foreign key referencing Users table.
     */
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    paranoid: true,
    timestamps: true
});

/**
 * Define model relationships.
 * Establishes one-to-many relationship: One User has many Messages.
 * @relation User.hasMany(Message)
 * @relation Message.belongsTo(User)
 */
User.hasMany(Message, { foreignKey: 'userId' });
Message.belongsTo(User, { foreignKey: 'userId' });

module.exports = Message;