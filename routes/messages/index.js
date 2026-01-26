/**
 * @fileoverview Web routes for messages (form submissions only).
 * @module routes/messages/web
 */

'use strict';

const express = require('express');
const router = express.Router();
const messageController = require('../../controllers/messages');
const { isAuth, isMessageOwner } = require('../../middleware/auth');

/**
 * POST /chatroom/message
 * Create a new message (standard HTML form submission)
 */
router.post('/message', isAuth, messageController.createMessage);

/**
 * POST /chatroom/message/delete
 * Delete a message (standard HTML form submission)
 */
router.post('/message/delete', isAuth, isMessageOwner, messageController.deleteMessage);

module.exports = router;