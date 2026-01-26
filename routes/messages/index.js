/**
 * @fileoverview Web routes for messages (form submissions only).
 * Handles HTML form submissions for creating and deleting messages.
 * All routes require authentication and use POST-Redirect-GET pattern.
 * @module routes/messages/web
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
 * Creates a new message in the chatroom.
 * Standard HTML form submission route (not AJAX).
 * Requires user to be authenticated via isAuth middleware.
 * On success, redirects to chatroom; on error, redirects with flash message.
 *
 * @name POST /chatroom/message
 * @function
 * @memberof module:routes/messages/web
 * @param {string} path - Express route path ('/message')
 * @param {Middleware} isAuth - Authentication middleware that checks req.session.userId
 * @param {Function} messageController.createMessage - Controller function to handle message creation
 *
 * @example
 * // Successful message creation
 * POST /chatroom/message
 * Body: { content: 'Hello everyone!' }
 * Headers: Cookie with valid session
 * Session: { userId: 5, userFirstName: 'john' }
 * // Result: Message created in database, redirects to /chatroom
 *
 * @example
 * // Unauthenticated user attempt
 * POST /chatroom/message
 * Body: { content: 'Hello' }
 * Session: {} (no userId)
 * // Result: isAuth middleware redirects to / (login page)
 *
 * @example
 * // Empty message validation
 * POST /chatroom/message
 * Body: { content: '   ' }
 * Session: { userId: 5 }
 * // Result: Flash error message, redirects to /chatroom
 */
router.post('/message', isAuth, messageController.createMessage);

/**
 * Deletes a message from the chatroom.
 * Standard HTML form submission route (not AJAX).
 * Performs soft delete using Sequelize paranoid mode (sets deletedAt timestamp).
 * Requires authentication and message ownership verification.
 * Supports multiple ID parameter locations (body.messageId, body.id, params.id).
 *
 * @name POST /chatroom/message/delete
 * @function
 * @memberof module:routes/messages/web
 * @param {string} path - Express route path ('/message/delete')
 * @param {Middleware} isAuth - Authentication middleware that checks req.session.userId
 * @param {Middleware} isMessageOwner - Ownership verification middleware that checks message.userId === session.userId
 * @param {Function} messageController.deleteMessage - Controller function to handle message deletion
 *
 * @example
 * // Successful deletion by message owner
 * POST /chatroom/message/delete
 * Body: { messageId: 10 }
 * Session: { userId: 5 }
 * Message in DB: { id: 10, userId: 5, content: 'My message', deletedAt: null }
 * // Result: Message soft-deleted (deletedAt set), flash success, redirects to /chatroom
 *
 * @example
 * // Unauthorized deletion attempt
 * POST /chatroom/message/delete
 * Body: { messageId: 10 }
 * Session: { userId: 3 }
 * Message in DB: { id: 10, userId: 5, content: 'Someone else message' }
 * // Result: isMessageOwner middleware catches ownership mismatch
 * //         Flash error "You can only modify your own messages.", redirects to /chatroom
 *
 * @example
 * // Message not found
 * POST /chatroom/message/delete
 * Body: { messageId: 999 }
 * Session: { userId: 5 }
 * // Result: isMessageOwner finds no message
 * //         Flash error "Message not found", redirects to /chatroom
 *
 * @example
 * // Missing message ID
 * POST /chatroom/message/delete
 * Body: {}
 * Session: { userId: 5 }
 * // Result: Flash error "No message ID provided", redirects to /chatroom
 */
router.post('/message/delete', isAuth, isMessageOwner, messageController.deleteMessage);

module.exports = router;