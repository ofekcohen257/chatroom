const express = require('express');
const router = express.Router();
const messageController = require('../../controllers/messages');
const { isAuth, isMessageOwner } = require('../../middleware/auth');

// POST /chatroom/message
// Handled by the standard HTML form for sending messages
router.post('/message', isAuth, messageController.createMessage);

// POST /chatroom/message/delete
// Handled by the standard HTML form inside the delete modal
router.post('/message/delete', isAuth, isMessageOwner, messageController.deleteMessage);

// GET /chatroom/api/messages
// Handled by the JavaScript polling/search in chatroom.js
router.get('/api/messages', isAuth, messageController.getMessages);

// PUT /chatroom/api/messages/:id
// Handled by the JavaScript 'Save Changes' fetch in chatroom.js
router.put('/api/messages/:id', isAuth, isMessageOwner, messageController.updateMessage);

module.exports = router;