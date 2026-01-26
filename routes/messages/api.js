/**
 * @fileoverview API routes for messages (JSON responses only).
 * @module routes/messages/api
 */

'use strict';

const express = require('express');
const router = express.Router();
const messageController = require('../../controllers/messages');
const { isAuth, isMessageOwner } = require('../../middleware/auth');

/**
 * GET /chatroom/api/messages
 * Fetch messages with optional search query
 */
router.get('/', isAuth, messageController.getMessages);

/**
 * PUT /chatroom/api/messages/:id
 * Update a message (owner only)
 */
router.put('/:id', isAuth, isMessageOwner, messageController.updateMessage);

module.exports = router;