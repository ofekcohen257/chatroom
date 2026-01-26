/**
 * @fileoverview API routes for messages (JSON responses only).
 * Provides REST endpoints for fetching and updating messages.
 * All routes require authentication and return JSON responses.
 * Used by client-side JavaScript for dynamic message management.
 * @module routes/messages/api
 * @requires express
 * @requires controllers/messages
 * @requires middleware/auth
 */

'use strict';

const express = require('express');
const router = express.Router();
const messageController = require('../../controllers/messages');
const { isAuth, isMessageOwner } = require('../../middleware/auth');

/**
 * Fetches messages with optional search and incremental updates.
 * REST API endpoint used by polling mechanism for real-time updates.
 * Supports search functionality and smart refresh (only returns data if changes detected).
 * Returns JSON response with messages array, timestamp, and update status.
 *
 * @name GET /chatroom/api/messages
 * @function
 * @memberof module:routes/messages/api
 * @param {string} path - Express route path ('/')
 * @param {Middleware} isAuth - Authentication middleware that checks req.session.userId
 * @param {Function} messageController.getMessages - Controller function to fetch messages
 *
 * @example
 * // Initial message load (no query parameters)
 * GET /chatroom/api/messages
 * Headers: Cookie with valid session
 * Session: { userId: 5 }
 * // Returns: 200 {
 * //   messages: [
 * //     { id: 3, content: 'Hello', userId: 2, User: { firstName: 'jane', lastName: 'doe' }, createdAt: '...' },
 * //     { id: 2, content: 'Hi', userId: 5, User: { firstName: 'john', lastName: 'smith' }, createdAt: '...' }
 * //   ],
 * //   timestamp: '2026-01-26T10:00:00.000Z',
 * //   hasUpdates: true
 * // }
 *
 * @example
 * // Incremental update check (no changes since last request)
 * GET /chatroom/api/messages?lastUpdate=2026-01-26T10:00:00.000Z
 * Session: { userId: 5 }
 * // No messages created/updated/deleted since lastUpdate
 * // Returns: 200 {
 * //   hasUpdates: false,
 * //   timestamp: '2026-01-26T10:00:10.000Z'
 * // }
 * // Note: No messages array returned to save bandwidth
 *
 * @example
 * // Incremental update check (changes detected)
 * GET /chatroom/api/messages?lastUpdate=2026-01-26T10:00:00.000Z
 * Session: { userId: 5 }
 * // New message was created or existing message was updated/deleted
 * // Returns: 200 {
 * //   messages: [...all current messages...],
 * //   timestamp: '2026-01-26T10:00:10.000Z',
 * //   hasUpdates: true
 * // }
 *
 * @example
 * // Search query (case-insensitive, partial match)
 * GET /chatroom/api/messages?q=hello
 * Session: { userId: 5 }
 * // Returns: 200 {
 * //   messages: [
 * //     { id: 3, content: 'Hello everyone!', ... },
 * //     { id: 7, content: 'Say hello to my friend', ... }
 * //   ],
 * //   timestamp: '2026-01-26T10:00:10.000Z',
 * //   hasUpdates: true
 * // }
 *
 * @example
 * // Unauthenticated request
 * GET /chatroom/api/messages
 * Session: {} (no userId)
 * // Result: isAuth middleware redirects to / (login page)
 *
 * @example
 * // Server error
 * GET /chatroom/api/messages
 * // Database connection fails
 * // Returns: 500 { error: 'Failed to retrieve messages' }
 */
router.get('/', isAuth, messageController.getMessages);

/**
 * Updates an existing message's content.
 * REST API endpoint used by edit functionality in the chatroom.
 * Requires authentication and message ownership verification.
 * Returns JSON response indicating success or failure.
 *
 * @name PUT /chatroom/api/messages/:id
 * @function
 * @memberof module:routes/messages/api
 * @param {string} path - Express route path ('/:id') where :id is the message ID
 * @param {Middleware} isAuth - Authentication middleware that checks req.session.userId
 * @param {Middleware} isMessageOwner - Ownership verification middleware that checks message.userId === session.userId
 * @param {Function} messageController.updateMessage - Controller function to update message
 *
 * @example
 * // Successful message update
 * PUT /chatroom/api/messages/10
 * Headers: Cookie with valid session, Content-Type: application/json
 * Body: { content: 'Updated message text' }
 * Session: { userId: 5 }
 * Message in DB: { id: 10, userId: 5, content: 'Original text', updatedAt: '...' }
 * // Result: Message updated in database with new content and updatedAt timestamp
 * // Returns: 200 { success: true }
 *
 * @example
 * // Empty content validation error
 * PUT /chatroom/api/messages/10
 * Body: { content: '   ' }
 * Session: { userId: 5 }
 * // Result: Validation fails before database update
 * // Returns: 400 { success: false, error: 'Message content cannot be empty' }
 *
 * @example
 * // Unauthorized update attempt (not message owner)
 * PUT /chatroom/api/messages/10
 * Body: { content: 'Trying to edit' }
 * Session: { userId: 3 }
 * Message in DB: { id: 10, userId: 5, content: 'Original' }
 * // Result: isMessageOwner middleware catches ownership mismatch
 * // Returns: 403 { error: 'Unauthorized' }
 *
 * @example
 * // Message not found
 * PUT /chatroom/api/messages/999
 * Body: { content: 'New content' }
 * Session: { userId: 5 }
 * // Result: isMessageOwner middleware finds no message
 * // Returns: 404 { error: 'Message not found' }
 *
 * @example
 * // Unauthenticated request
 * PUT /chatroom/api/messages/10
 * Body: { content: 'New content' }
 * Session: {} (no userId)
 * // Result: isAuth middleware redirects to / (login page)
 *
 * @example
 * // Database error during update
 * PUT /chatroom/api/messages/10
 * Body: { content: 'Valid content' }
 * Session: { userId: 5 }
 * // Database connection fails during update operation
 * // Returns: 500 { success: false, error: 'Failed to update message' }
 */
router.put('/:id', isAuth, isMessageOwner, messageController.updateMessage);

module.exports = router;