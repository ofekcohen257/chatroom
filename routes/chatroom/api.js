/**
 * @fileoverview API routes for message CRUD operations (JSON responses).
 * @module routes/chatroom/api
 * @requires express
 * @requires controllers/messages
 * @requires middleware/auth
 */

'use strict';

const express = require('express');
const router = express.Router();
const { isAuth, isMessageAuthor } = require('../../middleware/auth');
//const messagesController = require('../../controllers/messages');

/**
 * GET /chatroom/api/messages
 * Retrieves all messages with optional filtering (lastUpdate, search query).
 * @function
 */
//router.get('/', isAuth, messagesController.getMessages);

/**
 * GET /chatroom/api/messages/search
 * Searches messages by content.
 * @function
 */
//router.get('/search', isAuth, messagesController.searchMessages);

/**
 * POST /chatroom/api/messages
 * Creates a new message.
 * @function
 */
//router.post('/', isAuth, messagesController.createMessage);

/**
 * PUT /chatroom/api/messages/:id
 * Updates an existing message. Only the message author can update.
 * @function
 */
//router.put('/:id', isAuth, isMessageAuthor, messagesController.updateMessage);

/**
 * DELETE /chatroom/api/messages/:id
 * Deletes a message (soft delete). Only the message author can delete.
 * @function
 */
//router.delete('/:id', isAuth, isMessageAuthor, messagesController.deleteMessage);

module.exports = router;
