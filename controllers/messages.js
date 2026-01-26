/**
 * @fileoverview Message controller handling CRUD operations for chat messages.
 * Provides REST API endpoints and form handlers for message management with real-time updates.
 * @module controllers/messages
 * @requires models/message
 * @requires models/user
 * @requires sequelize
 */

'use strict';

const Message = require('../models/message');
const User = require('../models/user');
const { Op } = require('sequelize');

/**
 * Creates a new message in the chatroom.
 * Handles HTML form submission (POST /chatroom/message).
 * @async
 * @function createMessage
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.content - Message content
 * @param {Object} req.session - Express session object
 * @param {number} req.session.userId - Current user's ID
 * @param {Function} req.flash - Flash message function
 * @param {Object} res - Express response object
 * @returns {Promise<void>} Redirects to chatroom page
 */
exports.createMessage = async (req, res) =>
{
    try
    {
        const { content } =req.body;
        if (!content || content.trim() === '') {
            req.flash('error', 'Message content cannot be empty');
            return res.redirect('/chatroom');
        }
        await Message.create({
            content: content.trim(),
            userId: req.session.userId
        });
        res.redirect('/chatroom');
    }
    catch (error) {
        console.error('Error creating message:', error);
        req.flash('error', 'Failed to send message. Please try again.');
        res.redirect('/chatroom');
    }
};

/**
 * Deletes a message from the chatroom (soft delete).
 * Handles HTML form submission (POST /chatroom/message/delete).
 * Supports multiple ID parameter locations for flexibility.
 * @async
 * @function deleteMessage
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {number} [req.body.messageId] - Message ID from body (primary)
 * @param {number} [req.body.id] - Message ID from body (alternative)
 * @param {Object} req.params - Route parameters
 * @param {number} [req.params.id] - Message ID from route params
 * @param {Function} req.flash - Flash message function
 * @param {Object} res - Express response object
 * @returns {Promise<void>} Redirects to chatroom page with flash message
 */
exports.deleteMessage = async (req, res) => {
    try {
        // Try to find the ID in all possible places Noam might have put it
        const id = req.body.messageId || req.body.id || req.params.id;

        if (!id) {
            req.flash('error', 'No message ID provided');
            return res.redirect('/chatroom');
        }

        const deleted = await Message.destroy({ where: { id: id } });

        if (deleted) {
            req.flash('success', 'Message deleted successfully');
        } else {
            req.flash('error', 'Message not found');
        }

        res.redirect('/chatroom');
    } catch (err) {
        console.error("Delete Error:", err);
        req.flash('error', 'Could not delete message');
        res.redirect('/chatroom');
    }
};

/**
 * Retrieves messages with optional search and incremental updates.
 * REST API endpoint (GET /chatroom/api/messages) used by polling mechanism.
 * Implements smart refresh: only returns data if changes detected since lastUpdate.
 * @async
 * @function getMessages
 * @param {Object} req - Express request object
 * @param {Object} req.query - Query parameters
 * @param {string} [req.query.q] - Search query for message content (case-insensitive)
 * @param {string} [req.query.lastUpdate] - ISO timestamp of last update for incremental refresh
 * @param {Object} res - Express response object
 * @returns {Promise<void>} JSON response with messages array and metadata
 * @returns {Object} response - Response object
 * @returns {Array<Object>} response.messages - Array of message objects with user info
 * @returns {string} response.timestamp - Current server timestamp (ISO format)
 * @returns {boolean} response.hasUpdates - Whether updates were found since lastUpdate
 * @example
 * // Initial load
 * GET /chatroom/api/messages
 * // Returns: { messages: [...], timestamp: "2026-01-26T10:00:00Z", hasUpdates: true }
 *
 * // Incremental update
 * GET /chatroom/api/messages?lastUpdate=2026-01-26T10:00:00Z
 * // Returns: { hasUpdates: false, timestamp: "2026-01-26T10:00:10Z" } (if no changes)
 *
 * // Search
 * GET /chatroom/api/messages?q=hello
 * // Returns: { messages: [...], timestamp: "2026-01-26T10:00:10Z", hasUpdates: true }
 */
exports.getMessages = async (req, res) => {
    try {
        const { q, lastUpdate } = req.query;

        const currentRequestTime = new Date().toISOString();

        let whereClause = {};
        if (q) {
            whereClause.content = { [Op.iLike]: `%${q}%` }; // iLike is better for search
        }

        let needsRefresh = true;


        if (lastUpdate && !q) {
            const changedCount = await Message.count({
                paranoid: false,
                where: {
                    [Op.or]: [
                        { updatedAt: { [Op.gt]: new Date(lastUpdate) } },
                        { deletedAt: { [Op.gt]: new Date(lastUpdate) } }
                    ]
                }
            });
            needsRefresh = changedCount > 0;
        }


        if (!needsRefresh && !q) {
            return res.json({
                hasUpdates: false,
                timestamp: currentRequestTime
            });
        }

        // 4. FETCH THE NEW STATE:
        const messages = await Message.findAll({
            where: whereClause,
            include: [{ model: User, attributes: ['firstName', 'lastName'] }],
            order: [['createdAt', 'DESC']]
        });

        res.json({
            messages,
            timestamp: currentRequestTime,
            hasUpdates: true
        });

    } catch (error) {
        console.error("Fetch Error:", error);
        res.status(500).json({ error: 'Failed to retrieve messages' });
    }
};

/**
 * Updates an existing message's content.
 * REST API endpoint (PUT /chatroom/api/messages/:id) used by edit functionality.
 * @async
 * @function updateMessage
 * @param {Object} req - Express request object
 * @param {Object} req.params - Route parameters
 * @param {string} req.params.id - Message ID to update
 * @param {Object} req.body - Request body
 * @param {string} req.body.content - New message content
 * @param {Object} res - Express response object
 * @returns {Promise<void>} JSON response indicating success or failure
 * @returns {Object} response - Response object
 * @returns {boolean} response.success - Whether update was successful
 * @returns {string} [response.error] - Error message if update failed
 * @example
 * // Success response
 * { success: true }
 *
 * // Error response
 * { success: false, error: "Message content cannot be empty" }
 */
exports.updateMessage = async (req, res) =>
{
    try {
        const { id } = req.params;
        const { content } = req.body;

        if (!content || content.trim() === '')
        {
            return res.status(400).json({
                success: false,
                error: 'Message content cannot be empty' });
        }
        await Message.update(
            { content: content.trim() },
            { where: { id: id } }
        );
        res.json({ success: true });
    }
    catch (error)
    {
        res.status(500).json({success: false, error: 'Failed to update message' });
    }
};
